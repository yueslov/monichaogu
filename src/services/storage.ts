import AsyncStorage from '@react-native-async-storage/async-storage';
import { Position, Transaction, WatchlistItem, UserAccount } from '../types';

const STORAGE_KEYS = {
  POSITIONS: '@stocks_positions',
  TRANSACTIONS: '@stocks_transactions',
  WATCHLIST: '@stocks_watchlist',
  ACCOUNT: '@stocks_account',
};

const INITIAL_ACCOUNT: UserAccount = {
  totalAssets: 100000,
  availableCash: 100000,
  positionValue: 0,
  todayProfit: 0,
  totalProfit: 0,
  profitRate: 0,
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
    ]);
  } catch (error) {
    console.error('Error resetting data:', error);
  }
};
