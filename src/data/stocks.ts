import { Stock } from '../types';

const initialStocks = [
  { code: '600519', name: '贵州茅台', price: 1750.00, change: -12.50, changePercent: -0.71, priceHistory: [] },
  { code: '000858', name: '五粮液', price: 155.80, change: -3.20, changePercent: -2.01, priceHistory: [] },
  { code: '601318', name: '中国平安', price: 45.60, change: 0.85, changePercent: 1.90, priceHistory: [] },
  { code: '600036', name: '招商银行', price: 32.45, change: -0.35, changePercent: -1.07, priceHistory: [] },
  { code: '000333', name: '美的集团', price: 58.90, change: 1.45, changePercent: 2.52, priceHistory: [] },
  { code: '600900', name: '长江电力', price: 27.35, change: 0.42, changePercent: 1.56, priceHistory: [] },
  { code: '601888', name: '中国中免', price: 68.50, change: -2.80, changePercent: -3.93, priceHistory: [] },
  { code: '300750', name: '宁德时代', price: 178.20, change: 4.30, changePercent: 2.47, priceHistory: [] },
  { code: '002594', name: '比亚迪', price: 255.60, change: 7.20, changePercent: 2.90, priceHistory: [] },
  { code: '600276', name: '恒瑞医药', price: 48.90, change: -1.15, changePercent: -2.30, priceHistory: [] },
  { code: '000001', name: '平安银行', price: 11.85, change: 0.22, changePercent: 1.89, priceHistory: [] },
  { code: '601398', name: '工商银行', price: 5.28, change: 0.06, changePercent: 1.15, priceHistory: [] },
  { code: '601857', name: '中国石油', price: 8.12, change: -0.15, changePercent: -1.81, priceHistory: [] },
  { code: '600028', name: '中国石化', price: 6.85, change: 0.12, changePercent: 1.78, priceHistory: [] },
  { code: '000002', name: '万科A', price: 8.45, change: -0.32, changePercent: -3.65, priceHistory: [] },
  { code: '600031', name: '三一重工', price: 17.25, change: 0.55, changePercent: 3.29, priceHistory: [] },
  { code: '600016', name: '民生银行', price: 3.65, change: -0.08, changePercent: -2.14, priceHistory: [] },
  { code: '601166', name: '兴业银行', price: 16.80, change: 0.25, changePercent: 1.51, priceHistory: [] },
  { code: '600000', name: '浦发银行', price: 8.35, change: 0.08, changePercent: 0.97, priceHistory: [] },
  { code: '601012', name: '隆基绿能', price: 21.50, change: -0.85, changePercent: -3.80, priceHistory: [] },
  { code: '002475', name: '立讯精密', price: 32.80, change: 0.95, changePercent: 2.98, priceHistory: [] },
  { code: '600887', name: '伊利股份', price: 28.90, change: 0.45, changePercent: 1.58, priceHistory: [] },
  { code: '000651', name: '格力电器', price: 35.60, change: -0.72, changePercent: -1.98, priceHistory: [] },
  { code: '600690', name: '海尔智家', price: 24.85, change: 0.38, changePercent: 1.55, priceHistory: [] },
  { code: '601390', name: '中国中铁', price: 5.95, change: 0.12, changePercent: 2.06, priceHistory: [] },
  { code: '601988', name: '中国银行', price: 4.25, change: 0.05, changePercent: 1.19, priceHistory: [] },
  { code: '601288', name: '农业银行', price: 3.85, change: 0.04, changePercent: 1.05, priceHistory: [] },
  { code: '000725', name: '京东方A', price: 3.95, change: -0.08, changePercent: -1.99, priceHistory: [] },
  { code: '002415', name: '海康威视', price: 32.50, change: 0.65, changePercent: 2.04, priceHistory: [] },
];

// 预设自选股
export const defaultWatchlist: string[] = [
  '600519', // 贵州茅台
  '601318', // 中国平安
  '600036', // 招商银行
  '300750', // 宁德时代
  '002594', // 比亚迪
  '000001', // 平安银行
  '601398', // 工商银行
  '000858', // 五粮液
];

// 生成更真实的价格波动
const generatePriceHistory = (basePrice: number): number[] => {
  const history: number[] = [];
  let price = basePrice * 0.95;
  
  for (let i = 0; i < 60; i++) {
    const volatility = basePrice > 100 ? 0.015 : 0.025;
    const trend = Math.sin(i / 10) * 0.005;
    const randomChange = (Math.random() - 0.5) * volatility;
    price = price * (1 + trend + randomChange);
    history.push(Number(Math.max(price, basePrice * 0.8).toFixed(2)));
  }
  
  return history;
};

// 生成分时图数据
const generateTimeShareData = (basePrice: number): number[] => {
  const data: number[] = [];
  let price = basePrice;
  
  for (let i = 0; i < 240; i++) { // 4小时交易时间，每分钟一个数据点
    const volatility = basePrice > 100 ? 0.003 : 0.005;
    const randomChange = (Math.random() - 0.5) * volatility;
    price = price * (1 + randomChange);
    data.push(Number(Math.max(price, basePrice * 0.9).toFixed(2)));
  }
  
  return data;
};

// 生成盘口数据
const generateOrderBook = (price: number, isBid: boolean): Array<{ price: number; volume: number; amount: number }> => {
  const orders: Array<{ price: number; volume: number; amount: number }> = [];
  const priceStep = price > 100 ? 0.5 : price > 10 ? 0.1 : 0.01;
  
  for (let i = 0; i < 5; i++) {
    const orderPrice = isBid 
      ? Number((price - i * priceStep).toFixed(2)) 
      : Number((price + i * priceStep).toFixed(2));
    const volume = Math.floor(Math.random() * 10000) + 1000;
    const amount = Number((orderPrice * volume).toFixed(2));
    orders.push({ price: orderPrice, volume, amount });
  }
  
  return isBid ? orders.reverse() : orders; // 买入委托按价格从高到低排序
};

// 初始化价格历史
export const initializeStocks = (): Stock[] => {
  return initialStocks.map(stock => {
    const priceHistory = generatePriceHistory(stock.price);
    const timeShareData = generateTimeShareData(stock.price);
    const bidOrders = generateOrderBook(stock.price, true);
    const askOrders = generateOrderBook(stock.price, false);
    
    return {
      ...stock,
      priceHistory,
      timeShareData,
      bidOrders,
      askOrders,
      volume: Math.floor(Math.random() * 1000000) + 100000,
      amount: Number(((Math.floor(Math.random() * 1000000) + 100000) * stock.price).toFixed(2)),
      open: Number((stock.price * (1 + (Math.random() - 0.5) * 0.02)).toFixed(2)),
      high: Number((stock.price * (1 + Math.random() * 0.03)).toFixed(2)),
      low: Number((stock.price * (1 - Math.random() * 0.03)).toFixed(2)),
      close: stock.price,
    };
  });
};

// 获取所有股票
export const getAllStocks = (): Stock[] => {
  return initializeStocks();
};

// 根据代码获取股票
export const getStockByCode = (code: string): Stock | undefined => {
  const stocks = getAllStocks();
  return stocks.find(s => s.code === code);
};

// 价格更新 - 真实波动
export const updateStockPrice = (stock: Stock): Stock => {
  const baseVolatility = stock.price > 100 ? 0.008 : 0.012;
  const momentum = stock.changePercent > 0 ? 0.001 : -0.001;
  const randomChange = (Math.random() - 0.5) * baseVolatility;
  const changePercent = momentum + randomChange;
  
  const newPrice = Number((stock.price * (1 + changePercent)).toFixed(2));
  const newChange = Number((newPrice - (stock.price - stock.change)).toFixed(2));
  const newChangePercent = Number(((newChange / (stock.price - stock.change)) * 100).toFixed(2));

  const newHistory = [...stock.priceHistory.slice(1), newPrice];
  const newTimeShareData = [...stock.timeShareData.slice(1), newPrice];
  const newBidOrders = generateOrderBook(newPrice, true);
  const newAskOrders = generateOrderBook(newPrice, false);

  return {
    ...stock,
    price: newPrice,
    change: newChange,
    changePercent: newChangePercent,
    priceHistory: newHistory,
    timeShareData: newTimeShareData,
    bidOrders: newBidOrders,
    askOrders: newAskOrders,
    volume: stock.volume + Math.floor(Math.random() * 10000),
    amount: stock.amount + Number((newPrice * Math.floor(Math.random() * 10000)).toFixed(2)),
    high: Math.max(stock.high, newPrice),
    low: Math.min(stock.low, newPrice),
    close: newPrice,
  };
};
