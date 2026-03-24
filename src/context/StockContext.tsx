import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { Stock, Position, Transaction, UserAccount, WatchlistItem } from '../types';
import { getAllStocks, updateStockPrice } from '../data/stocks';
import * as storage from '../services/storage';
import { v4 as uuidv4 } from 'uuid';

interface StockState {
  stocks: Stock[];
  positions: Position[];
  transactions: Transaction[];
  watchlist: WatchlistItem[];
  account: UserAccount;
  isLoading: boolean;
}

type StockAction =
  | { type: 'SET_STOCKS'; payload: Stock[] }
  | { type: 'UPDATE_STOCK_PRICES' }
  | { type: 'SET_POSITIONS'; payload: Position[] }
  | { type: 'SET_TRANSACTIONS'; payload: Transaction[] }
  | { type: 'SET_WATCHLIST'; payload: WatchlistItem[] }
  | { type: 'SET_ACCOUNT'; payload: UserAccount }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'RESET_DATA' };

const initialAccount: UserAccount = {
  totalAssets: 100000,
  availableCash: 100000,
  positionValue: 0,
  todayProfit: 0,
  totalProfit: 0,
  profitRate: 0,
};

const initialState: StockState = {
  stocks: [],
  positions: [],
  transactions: [],
  watchlist: [],
  account: initialAccount,
  isLoading: true,
};

const stockReducer = (state: StockState, action: StockAction): StockState => {
  switch (action.type) {
    case 'SET_STOCKS':
      return { ...state, stocks: action.payload };
    case 'UPDATE_STOCK_PRICES': {
      const updatedStocks = state.stocks.map(updateStockPrice);
      return { ...state, stocks: updatedStocks };
    }
    case 'SET_POSITIONS':
      return { ...state, positions: action.payload };
    case 'SET_TRANSACTIONS':
      return { ...state, transactions: action.payload };
    case 'SET_WATCHLIST':
      return { ...state, watchlist: action.payload };
    case 'SET_ACCOUNT':
      return { ...state, account: action.payload };
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'RESET_DATA':
      return {
        ...state,
        positions: [],
        transactions: [],
        watchlist: [],
        account: initialAccount,
      };
    default:
      return state;
  }
};

interface StockContextType {
  state: StockState;
  buyStock: (stockCode: string, quantity: number, price: number) => Promise<boolean>;
  sellStock: (stockCode: string, quantity: number, price: number) => Promise<boolean>;
  addToWatchlist: (stockCode: string) => Promise<void>;
  removeFromWatchlist: (stockCode: string) => Promise<void>;
  cancelTransaction: (transactionId: string) => Promise<void>;
  resetData: () => Promise<void>;
  refreshPrices: () => void;
}

const StockContext = createContext<StockContextType | undefined>(undefined);

export const StockProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(stockReducer, initialState);

  // 初始化数据
  useEffect(() => {
    const initData = async () => {
      const stocks = getAllStocks();
      dispatch({ type: 'SET_STOCKS', payload: stocks });

      const [positions, transactions, watchlist, account] = await Promise.all([
        storage.getPositions(),
        storage.getTransactions(),
        storage.getWatchlist(),
        storage.getAccount(),
      ]);

      dispatch({ type: 'SET_POSITIONS', payload: positions });
      dispatch({ type: 'SET_TRANSACTIONS', payload: transactions });
      dispatch({ type: 'SET_WATCHLIST', payload: watchlist });
      dispatch({ type: 'SET_ACCOUNT', payload: account });
      dispatch({ type: 'SET_LOADING', payload: false });
    };

    initData();
  }, []);

  // 定时更新价格
  useEffect(() => {
    const interval = setInterval(() => {
      dispatch({ type: 'UPDATE_STOCK_PRICES' });
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  // 更新持仓市值和账户信息
  useEffect(() => {
    if (state.stocks.length === 0) return;

    const positionValue = state.positions.reduce((sum, pos) => {
      const stock = state.stocks.find(s => s.code === pos.stockCode);
      const currentPrice = stock ? stock.price : pos.currentPrice;
      return sum + currentPrice * pos.quantity;
    }, 0);

    const totalAssets = state.account.availableCash + positionValue;
    const totalProfit = totalAssets - 100000;
    const profitRate = (totalProfit / 100000) * 100;

    const updatedAccount: UserAccount = {
      ...state.account,
      positionValue,
      totalAssets,
      totalProfit,
      profitRate,
    };

    dispatch({ type: 'SET_ACCOUNT', payload: updatedAccount });
    storage.saveAccount(updatedAccount);
  }, [state.positions, state.stocks]);

  // 买入股票
  const buyStock = async (stockCode: string, quantity: number, price: number): Promise<boolean> => {
    const total = quantity * price;

    if (total > state.account.availableCash) {
      return false;
    }

    const stock = state.stocks.find(s => s.code === stockCode);
    if (!stock) return false;

    // 创建交易记录
    const transaction: Transaction = {
      id: uuidv4(),
      type: 'buy',
      stockCode,
      stockName: stock.name,
      price,
      quantity,
      total,
      timestamp: Date.now(),
      status: 'completed',
    };

    // 更新持仓
    const existingPosition = state.positions.find(p => p.stockCode === stockCode);
    let newPositions: Position[];

    if (existingPosition) {
      const totalQuantity = existingPosition.quantity + quantity;
      const totalCost = existingPosition.avgCost * existingPosition.quantity + total;
      const newAvgCost = totalCost / totalQuantity;

      newPositions = state.positions.map(p =>
        p.stockCode === stockCode
          ? { ...p, quantity: totalQuantity, avgCost: newAvgCost, currentPrice: price }
          : p
      );
    } else {
      newPositions = [
        ...state.positions,
        {
          stockCode,
          stockName: stock.name,
          quantity,
          avgCost: price,
          currentPrice: price,
        },
      ];
    }

    // 更新账户
    const updatedAccount: UserAccount = {
      ...state.account,
      availableCash: state.account.availableCash - total,
    };

    const newTransactions = [transaction, ...state.transactions];

    dispatch({ type: 'SET_POSITIONS', payload: newPositions });
    dispatch({ type: 'SET_TRANSACTIONS', payload: newTransactions });
    dispatch({ type: 'SET_ACCOUNT', payload: updatedAccount });

    await Promise.all([
      storage.savePositions(newPositions),
      storage.saveTransactions(newTransactions),
      storage.saveAccount(updatedAccount),
    ]);

    return true;
  };

  // 卖出股票
  const sellStock = async (stockCode: string, quantity: number, price: number): Promise<boolean> => {
    const position = state.positions.find(p => p.stockCode === stockCode);
    if (!position || position.quantity < quantity) {
      return false;
    }

    const stock = state.stocks.find(s => s.code === stockCode);
    const total = quantity * price;

    // 创建交易记录
    const transaction: Transaction = {
      id: uuidv4(),
      type: 'sell',
      stockCode,
      stockName: stock?.name || position.stockName,
      price,
      quantity,
      total,
      timestamp: Date.now(),
      status: 'completed',
    };

    // 更新持仓
    let newPositions: Position[];
    if (position.quantity === quantity) {
      newPositions = state.positions.filter(p => p.stockCode !== stockCode);
    } else {
      newPositions = state.positions.map(p =>
        p.stockCode === stockCode
          ? { ...p, quantity: p.quantity - quantity, currentPrice: price }
          : p
      );
    }

    // 更新账户
    const updatedAccount: UserAccount = {
      ...state.account,
      availableCash: state.account.availableCash + total,
    };

    const newTransactions = [transaction, ...state.transactions];

    dispatch({ type: 'SET_POSITIONS', payload: newPositions });
    dispatch({ type: 'SET_TRANSACTIONS', payload: newTransactions });
    dispatch({ type: 'SET_ACCOUNT', payload: updatedAccount });

    await Promise.all([
      storage.savePositions(newPositions),
      storage.saveTransactions(newTransactions),
      storage.saveAccount(updatedAccount),
    ]);

    return true;
  };

  // 添加自选股
  const addToWatchlist = async (stockCode: string): Promise<void> => {
    if (state.watchlist.find(w => w.stockCode === stockCode)) return;

    const newWatchlist: WatchlistItem[] = [
      ...state.watchlist,
      { stockCode, addedAt: Date.now() },
    ];

    dispatch({ type: 'SET_WATCHLIST', payload: newWatchlist });
    await storage.saveWatchlist(newWatchlist);
  };

  // 移除自选股
  const removeFromWatchlist = async (stockCode: string): Promise<void> => {
    const newWatchlist = state.watchlist.filter(w => w.stockCode !== stockCode);
    dispatch({ type: 'SET_WATCHLIST', payload: newWatchlist });
    await storage.saveWatchlist(newWatchlist);
  };

  // 撤单
  const cancelTransaction = async (transactionId: string): Promise<void> => {
    const transaction = state.transactions.find(t => t.id === transactionId);
    if (!transaction || transaction.status !== 'pending') return;

    // 更新交易状态
    const newTransactions = state.transactions.map(t =>
      t.id === transactionId ? { ...t, status: 'cancelled' as const } : t
    );

    // 如果是买入单，退还资金
    if (transaction.type === 'buy') {
      const updatedAccount: UserAccount = {
        ...state.account,
        availableCash: state.account.availableCash + transaction.total,
      };
      dispatch({ type: 'SET_ACCOUNT', payload: updatedAccount });
      await storage.saveAccount(updatedAccount);
    }

    dispatch({ type: 'SET_TRANSACTIONS', payload: newTransactions });
    await storage.saveTransactions(newTransactions);
  };

  // 重置数据
  const resetData = async (): Promise<void> => {
    await storage.resetAllData();
    dispatch({ type: 'RESET_DATA' });
  };

  // 手动刷新价格
  const refreshPrices = (): void => {
    dispatch({ type: 'UPDATE_STOCK_PRICES' });
  };

  return (
    <StockContext.Provider
      value={{
        state,
        buyStock,
        sellStock,
        addToWatchlist,
        removeFromWatchlist,
        cancelTransaction,
        resetData,
        refreshPrices,
      }}
    >
      {children}
    </StockContext.Provider>
  );
};

export const useStock = (): StockContextType => {
  const context = useContext(StockContext);
  if (!context) {
    throw new Error('useStock must be used within a StockProvider');
  }
  return context;
};
