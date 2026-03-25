import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { Stock, Position, Transaction, UserAccount, WatchlistItem, BankTransfer, AccountFlow, DailyProfit } from '../types';
import { getAllStocks, updateStockPrice, defaultWatchlist } from '../data/stocks';
import { updateStocksWithRealData } from '../services/stockApi';
import { calculateFees } from '../services/feeCalculator';
import * as storage from '../services/storage';
import { v4 as uuidv4 } from 'uuid';

interface StockState {
  stocks: Stock[];
  positions: Position[];
  transactions: Transaction[];
  watchlist: WatchlistItem[];
  bankTransfers: BankTransfer[];
  accountFlows: AccountFlow[];
  dailyProfits: DailyProfit[];
  account: UserAccount;
  isLoading: boolean;
}

type StockAction =
  | { type: 'SET_STOCKS'; payload: Stock[] }
  | { type: 'UPDATE_STOCK_PRICES' }
  | { type: 'SET_POSITIONS'; payload: Position[] }
  | { type: 'SET_TRANSACTIONS'; payload: Transaction[] }
  | { type: 'SET_WATCHLIST'; payload: WatchlistItem[] }
  | { type: 'SET_BANK_TRANSFERS'; payload: BankTransfer[] }
  | { type: 'SET_ACCOUNT_FLOWS'; payload: AccountFlow[] }
  | { type: 'SET_DAILY_PROFITS'; payload: DailyProfit[] }
  | { type: 'SET_ACCOUNT'; payload: UserAccount }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'RESET_DATA' };

// 生成资金账号
const generateAccountNumber = (): string => {
  const prefix = '8800';
  const suffix = Math.floor(Math.random() * 100000000).toString().padStart(8, '0');
  return prefix + suffix;
};

const initialAccount: UserAccount = {
  accountNumber: generateAccountNumber(),
  totalAssets: 0,
  availableCash: 0,
  positionValue: 0,
  frozenCash: 0,
  todayProfit: 0,
  todayProfitRate: 0,
  totalProfit: 0,
  profitRate: 0,
  totalDeposit: 0,
  totalWithdraw: 0,
  createdAt: Date.now(),
};

const initialState: StockState = {
  stocks: [],
  positions: [],
  transactions: [],
  watchlist: [],
  bankTransfers: [],
  accountFlows: [],
  dailyProfits: [],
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
    case 'SET_BANK_TRANSFERS':
      return { ...state, bankTransfers: action.payload };
    case 'SET_ACCOUNT_FLOWS':
      return { ...state, accountFlows: action.payload };
    case 'SET_DAILY_PROFITS':
      return { ...state, dailyProfits: action.payload };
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
        bankTransfers: [],
        accountFlows: [],
        dailyProfits: [],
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
  bankTransfer: (amount: number, password: string, bankCardLast4: string, type?: 'deposit' | 'withdraw') => Promise<boolean>;
}

const StockContext = createContext<StockContextType | undefined>(undefined);

export const StockProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(stockReducer, initialState);

  // 初始化数据
  useEffect(() => {
    const initData = async () => {
      const stocks = getAllStocks();
      dispatch({ type: 'SET_STOCKS', payload: stocks });

      const [positions, transactions, watchlist, bankTransfers, account, accountFlows, dailyProfits] = await Promise.all([
        storage.getPositions(),
        storage.getTransactions(),
        storage.getWatchlist(),
        storage.getBankTransfers(),
        storage.getAccount(),
        storage.getAccountFlows(),
        storage.getDailyProfits(),
      ]);

      dispatch({ type: 'SET_POSITIONS', payload: positions });
      dispatch({ type: 'SET_TRANSACTIONS', payload: transactions });
      
      // 如果自选股为空，添加预设的自选股
      const finalWatchlist = watchlist.length === 0 
        ? defaultWatchlist.map(code => ({ stockCode: code, addedAt: Date.now() }))
        : watchlist;
      
      dispatch({ type: 'SET_WATCHLIST', payload: finalWatchlist });
      
      // 如果是新添加的预设自选股，保存到存储
      if (watchlist.length === 0) {
        await storage.saveWatchlist(finalWatchlist);
      }
      
      dispatch({ type: 'SET_BANK_TRANSFERS', payload: bankTransfers });
      dispatch({ type: 'SET_ACCOUNT_FLOWS', payload: accountFlows });
      dispatch({ type: 'SET_DAILY_PROFITS', payload: dailyProfits });
      dispatch({ type: 'SET_ACCOUNT', payload: account });
      dispatch({ type: 'SET_LOADING', payload: false });
    };

    initData();
  }, []);

  // 检查是否为交易时间
  const isTradingTime = () => {
    const now = new Date();
    const day = now.getDay();
    const hour = now.getHours();
    const minute = now.getMinutes();
    
    // 周一到周五
    if (day < 1 || day > 5) return false;
    
    // 上午 9:30 - 11:30
    if (hour === 9 && minute >= 30 || hour === 10 || (hour === 11 && minute <= 30)) {
      return true;
    }
    
    // 下午 13:00 - 15:00
    if (hour === 13 || hour === 14 || (hour === 15 && minute === 0)) {
      return true;
    }
    
    return false;
  };

  // 定时更新价格（使用真实API，只在交易时间更新）
  useEffect(() => {
    const updatePrices = async () => {
      try {
        if (isTradingTime()) {
          const updatedStocks = await updateStocksWithRealData(state.stocks);
          dispatch({ type: 'SET_STOCKS', payload: updatedStocks });
        }
      } catch (error) {
        console.error('Error updating prices:', error);
      }
    };

    updatePrices();
    const interval = setInterval(updatePrices, 5000);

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
    
    // 计算总盈亏：总资产 - 总入金 + 总出金
    const totalProfit = totalAssets - state.account.totalDeposit + state.account.totalWithdraw;
    
    // 计算盈亏率：基于总入金计算（如果总入金为0，则盈亏率为0）
    const profitRate = state.account.totalDeposit > 0 
      ? (totalProfit / state.account.totalDeposit) * 100 
      : 0;

    // 计算今日盈亏（基于持仓成本与当前市值的差额）
    const todayProfit = state.positions.reduce((sum, pos) => {
      const stock = state.stocks.find(s => s.code === pos.stockCode);
      if (!stock) return sum;
      return sum + (stock.price - stock.open) * pos.quantity;
    }, 0);
    
    const todayProfitRate = positionValue > 0 ? (todayProfit / positionValue) * 100 : 0;

    const updatedAccount: UserAccount = {
      ...state.account,
      positionValue,
      totalAssets,
      totalProfit,
      profitRate,
      todayProfit,
      todayProfitRate,
    };

    dispatch({ type: 'SET_ACCOUNT', payload: updatedAccount });
    storage.saveAccount(updatedAccount);
  }, [state.positions, state.stocks, state.account.availableCash, state.account.totalDeposit, state.account.totalWithdraw]);

  // 记录每日盈亏（在收盘时调用）
  const recordDailyProfit = async () => {
    const now = new Date();
    const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    
    // 检查今天是否已记录
    const existingRecord = state.dailyProfits.find(p => p.date === dateStr);
    if (existingRecord) {
      return; // 今天已记录
    }

    const dailyProfit: DailyProfit = {
      date: dateStr,
      profit: state.account.todayProfit,
      profitRate: state.account.todayProfitRate,
      totalAssets: state.account.totalAssets,
    };

    const newDailyProfits = [dailyProfit, ...state.dailyProfits];
    dispatch({ type: 'SET_DAILY_PROFITS', payload: newDailyProfits });
    await storage.saveDailyProfits(newDailyProfits);
  };

  // 收盘时记录每日盈亏
  useEffect(() => {
    const checkMarketClose = () => {
      const now = new Date();
      const hour = now.getHours();
      const minute = now.getMinutes();
      
      // 下午15:00收盘时记录
      if (hour === 15 && minute === 0) {
        recordDailyProfit();
      }
    };

    const interval = setInterval(checkMarketClose, 60000); // 每分钟检查一次
    return () => clearInterval(interval);
  }, [state.account.todayProfit, state.account.todayProfitRate, state.account.totalAssets, state.dailyProfits]);

  // 买入股票
  const buyStock = async (stockCode: string, quantity: number, price: number): Promise<boolean> => {
    const total = quantity * price;
    const fees = calculateFees(total, true);
    const totalWithFees = total + fees.totalFee;

    if (totalWithFees > state.account.availableCash) {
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
      total: totalWithFees,
      fee: fees.totalFee,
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

    // 计算新的持仓市值
    const newPositionValue = newPositions.reduce((sum, pos) => {
      const stock = state.stocks.find(s => s.code === pos.stockCode);
      const currentPrice = stock ? stock.price : pos.currentPrice;
      return sum + currentPrice * pos.quantity;
    }, 0);

    // 更新账户
    const newAvailableCash = state.account.availableCash - totalWithFees;
    const updatedAccount: UserAccount = {
      ...state.account,
      availableCash: newAvailableCash,
      positionValue: newPositionValue,
      totalAssets: newAvailableCash + newPositionValue,
    };

    // 创建资金流水记录 - 买入
    const buyFlow: AccountFlow = {
      id: uuidv4(),
      type: 'buy',
      stockCode,
      stockName: stock.name,
      amount: -totalWithFees,
      balance: newAvailableCash,
      timestamp: Date.now(),
      remark: `买入 ${stock.name} ${quantity}股 成交价${price.toFixed(2)}`,
    };

    const newTransactions = [transaction, ...state.transactions];
    const newAccountFlows = [buyFlow, ...state.accountFlows];

    dispatch({ type: 'SET_POSITIONS', payload: newPositions });
    dispatch({ type: 'SET_TRANSACTIONS', payload: newTransactions });
    dispatch({ type: 'SET_ACCOUNT_FLOWS', payload: newAccountFlows });
    dispatch({ type: 'SET_ACCOUNT', payload: updatedAccount });

    await Promise.all([
      storage.savePositions(newPositions),
      storage.saveTransactions(newTransactions),
      storage.saveAccountFlows(newAccountFlows),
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
    const fees = calculateFees(total, false);
    const totalWithFees = total - fees.totalFee;

    // 计算卖出盈亏
    const cost = position.avgCost * quantity;
    const profit = totalWithFees - cost;

    // 创建交易记录
    const transaction: Transaction = {
      id: uuidv4(),
      type: 'sell',
      stockCode,
      stockName: stock?.name || position.stockName,
      price,
      quantity,
      total: totalWithFees,
      fee: fees.totalFee,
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

    // 计算新的持仓市值
    const newPositionValue = newPositions.reduce((sum, pos) => {
      const stock = state.stocks.find(s => s.code === pos.stockCode);
      const currentPrice = stock ? stock.price : pos.currentPrice;
      return sum + currentPrice * pos.quantity;
    }, 0);

    // 更新账户
    const newAvailableCash = state.account.availableCash + totalWithFees;
    const updatedAccount: UserAccount = {
      ...state.account,
      availableCash: newAvailableCash,
      positionValue: newPositionValue,
      totalAssets: newAvailableCash + newPositionValue,
      totalProfit: state.account.totalProfit + profit,
    };

    // 创建资金流水记录 - 卖出
    const sellFlow: AccountFlow = {
      id: uuidv4(),
      type: 'sell',
      stockCode,
      stockName: stock?.name || position.stockName,
      amount: totalWithFees,
      balance: newAvailableCash,
      timestamp: Date.now(),
      remark: `卖出 ${stock?.name || position.stockName} ${quantity}股 成交价${price.toFixed(2)} ${profit >= 0 ? '盈利' : '亏损'}${Math.abs(profit).toFixed(2)}`,
    };

    const newTransactions = [transaction, ...state.transactions];
    const newAccountFlows = [sellFlow, ...state.accountFlows];

    dispatch({ type: 'SET_POSITIONS', payload: newPositions });
    dispatch({ type: 'SET_TRANSACTIONS', payload: newTransactions });
    dispatch({ type: 'SET_ACCOUNT_FLOWS', payload: newAccountFlows });
    dispatch({ type: 'SET_ACCOUNT', payload: updatedAccount });

    await Promise.all([
      storage.savePositions(newPositions),
      storage.saveTransactions(newTransactions),
      storage.saveAccountFlows(newAccountFlows),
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

  // 银证转账
  const bankTransfer = async (amount: number, password: string, bankCardLast4: string, type: 'deposit' | 'withdraw' = 'deposit'): Promise<boolean> => {
    const CORRECT_PASSWORD = '229237';
    const CORRECT_BANK_CARD = '6475';
    const MAX_DEPOSIT = 1000000; // 100万限制

    if (password !== CORRECT_PASSWORD) {
      return false;
    }

    if (bankCardLast4 !== CORRECT_BANK_CARD) {
      return false;
    }

    if (amount <= 0) {
      return false;
    }

    // 转出时检查余额
    if (type === 'withdraw' && state.account.availableCash < amount) {
      return false;
    }

    // 转入时检查总转入金额是否超过100万
    if (type === 'deposit' && state.account.totalDeposit + amount > MAX_DEPOSIT) {
      return false;
    }

    // 创建转账记录
    const transfer: BankTransfer = {
      id: uuidv4(),
      type,
      amount,
      bankCardLast4,
      timestamp: Date.now(),
      status: 'completed',
    };

    // 更新账户资金
    const newAvailableCash = type === 'deposit' 
      ? state.account.availableCash + amount 
      : state.account.availableCash - amount;
    
    const newTotalDeposit = type === 'deposit' 
      ? state.account.totalDeposit + amount 
      : state.account.totalDeposit;
    
    const newTotalWithdraw = type === 'withdraw' 
      ? state.account.totalWithdraw + amount 
      : state.account.totalWithdraw;

    const updatedAccount: UserAccount = {
      ...state.account,
      availableCash: newAvailableCash,
      totalDeposit: newTotalDeposit,
      totalWithdraw: newTotalWithdraw,
      totalAssets: newAvailableCash + state.account.positionValue,
    };

    // 创建资金流水记录
    const accountFlow: AccountFlow = {
      id: uuidv4(),
      type: type === 'deposit' ? 'deposit' : 'withdraw',
      amount: type === 'deposit' ? amount : -amount,
      balance: newAvailableCash,
      timestamp: Date.now(),
      remark: type === 'deposit' ? '银行转入' : '银行转出',
    };

    const newBankTransfers = [transfer, ...state.bankTransfers];
    const newAccountFlows = [accountFlow, ...state.accountFlows];

    dispatch({ type: 'SET_BANK_TRANSFERS', payload: newBankTransfers });
    dispatch({ type: 'SET_ACCOUNT_FLOWS', payload: newAccountFlows });
    dispatch({ type: 'SET_ACCOUNT', payload: updatedAccount });

    await Promise.all([
      storage.saveBankTransfers(newBankTransfers),
      storage.saveAccountFlows(newAccountFlows),
      storage.saveAccount(updatedAccount),
    ]);

    return true;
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
        bankTransfer,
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