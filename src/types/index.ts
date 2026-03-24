export interface Stock {
  code: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  priceHistory: number[];
}

export interface Position {
  stockCode: string;
  stockName: string;
  quantity: number;
  avgCost: number;
  currentPrice: number;
}

export interface Transaction {
  id: string;
  type: 'buy' | 'sell';
  stockCode: string;
  stockName: string;
  price: number;
  quantity: number;
  total: number;
  timestamp: number;
  status: 'completed' | 'pending' | 'cancelled';
}

export interface UserAccount {
  totalAssets: number;
  availableCash: number;
  positionValue: number;
  todayProfit: number;
  totalProfit: number;
  profitRate: number;
}

export interface WatchlistItem {
  stockCode: string;
  addedAt: number;
}
