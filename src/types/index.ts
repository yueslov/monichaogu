export interface OrderBook {
  price: number;
  volume: number;
  amount: number;
}

export interface Stock {
  code: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  priceHistory: number[];
  bidOrders: OrderBook[]; // 买入委托
  askOrders: OrderBook[]; // 卖出委托
  timeShareData: number[]; // 分时图数据
  volume: number; // 成交量
  amount: number; // 成交额
  open: number; // 开盘价
  high: number; // 最高价
  low: number; // 最低价
  close: number; // 收盘价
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
  fee: number;
  timestamp: number;
  status: 'pending' | 'completed' | 'cancelled';
}

export interface UserAccount {
  accountNumber: string;
  totalAssets: number;
  availableCash: number;
  positionValue: number;
  frozenCash: number;
  todayProfit: number;
  todayProfitRate: number;
  totalProfit: number;
  profitRate: number;
  totalDeposit: number;
  totalWithdraw: number;
  createdAt: number;
}

export interface WatchlistItem {
  stockCode: string;
  addedAt: number;
}

export interface BankTransfer {
  id: string;
  type: 'deposit' | 'withdraw';
  amount: number;
  bankCardLast4: string;
  timestamp: number;
  status: 'completed' | 'failed';
  remark?: string;
}

export interface AccountFlow {
  id: string;
  type: 'buy' | 'sell' | 'deposit' | 'withdraw' | 'dividend' | 'fee';
  stockCode?: string;
  stockName?: string;
  amount: number;
  balance: number;
  timestamp: number;
  remark: string;
}

export interface DailyProfit {
  date: string;
  profit: number;
  profitRate: number;
  totalAssets: number;
}
