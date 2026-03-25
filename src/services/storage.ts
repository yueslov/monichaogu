import AsyncStorage from '@react-native-async-storage/async-storage';
import { Position, Transaction, WatchlistItem, UserAccount, BankTransfer, AccountFlow, DailyProfit } from '../types';

const STORAGE_KEYS = {
  POSITIONS: '@stocks_positions',
  TRANSACTIONS: '@stocks_transactions',
  WATCHLIST: '@stocks_watchlist',
  ACCOUNT: '@stocks_account',
  BANK_TRANSFERS: '@stocks_bank_transfers',
  ACCOUNT_FLOWS: '@stocks_account_flows',
  DAILY_PROFITS: '@stocks_daily_profits',
};

const INITIAL_ACCOUNT: UserAccount = {
  totalAssets: 0,
  availableCash: 0,
  positionValue: 0,
  todayProfit: 0,
  totalProfit: 0,
  profitRate: 0,
  accountNumber: '880000000000',
  frozenCash: 0,
  todayProfitRate: 0,
  totalDeposit: 0,
  totalWithdraw: 0,
  createdAt: Date.now(),
};

// 持仓管理
export const getPositions = async (): Promise<Position[]> => {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.POSITIONS);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error getting positions:', error);
    return [];
  }
};

export const savePositions = async (positions: Position[]): Promise<void> => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.POSITIONS, JSON.stringify(positions));
  } catch (error) {
    console.error('Error saving positions:', error);
  }
};

// 交易记录
export const getTransactions = async (): Promise<Transaction[]> => {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error getting transactions:', error);
    return [];
  }
};

export const saveTransactions = async (transactions: Transaction[]): Promise<void> => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
  } catch (error) {
    console.error('Error saving transactions:', error);
  }
};

// 自选股
export const getWatchlist = async (): Promise<WatchlistItem[]> => {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.WATCHLIST);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error getting watchlist:', error);
    return [];
  }
};

export const saveWatchlist = async (watchlist: WatchlistItem[]): Promise<void> => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.WATCHLIST, JSON.stringify(watchlist));
  } catch (error) {
    console.error('Error saving watchlist:', error);
  }
};

// 账户信息
export const getAccount = async (): Promise<UserAccount> => {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.ACCOUNT);
    return data ? JSON.parse(data) : INITIAL_ACCOUNT;
  } catch (error) {
    console.error('Error getting account:', error);
    return INITIAL_ACCOUNT;
  }
};

export const saveAccount = async (account: UserAccount): Promise<void> => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.ACCOUNT, JSON.stringify(account));
  } catch (error) {
    console.error('Error saving account:', error);
  }
};

// 重置所有数据
export const resetAllData = async (): Promise<void> => {
  try {
    await AsyncStorage.multiRemove([
      STORAGE_KEYS.POSITIONS,
      STORAGE_KEYS.TRANSACTIONS,
      STORAGE_KEYS.WATCHLIST,
      STORAGE_KEYS.ACCOUNT,
      STORAGE_KEYS.BANK_TRANSFERS,
      STORAGE_KEYS.ACCOUNT_FLOWS,
      STORAGE_KEYS.DAILY_PROFITS,
    ]);
  } catch (error) {
    console.error('Error resetting data:', error);
  }
};

// 银证转账记录
export const getBankTransfers = async (): Promise<BankTransfer[]> => {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.BANK_TRANSFERS);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error getting bank transfers:', error);
    return [];
  }
};

export const saveBankTransfers = async (bankTransfers: BankTransfer[]): Promise<void> => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.BANK_TRANSFERS, JSON.stringify(bankTransfers));
  } catch (error) {
    console.error('Error saving bank transfers:', error);
  }
};

// 资金流水
export const getAccountFlows = async (): Promise<AccountFlow[]> => {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.ACCOUNT_FLOWS);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error getting account flows:', error);
    return [];
  }
};

export const saveAccountFlows = async (accountFlows: AccountFlow[]): Promise<void> => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.ACCOUNT_FLOWS, JSON.stringify(accountFlows));
  } catch (error) {
    console.error('Error saving account flows:', error);
  }
};

// 每日盈亏
export const getDailyProfits = async (): Promise<DailyProfit[]> => {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.DAILY_PROFITS);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error getting daily profits:', error);
    return [];
  }
};

export const saveDailyProfits = async (dailyProfits: DailyProfit[]): Promise<void> => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.DAILY_PROFITS, JSON.stringify(dailyProfits));
  } catch (error) {
    console.error('Error saving daily profits:', error);
  }
};
