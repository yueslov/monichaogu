import { Stock } from '../types';

const initialStocks: Stock[] = [
  { code: '600519', name: '贵州茅台', price: 1850.00, change: 25.50, changePercent: 1.40, priceHistory: [] },
  { code: '000858', name: '五粮液', price: 168.50, change: -2.30, changePercent: -1.35, priceHistory: [] },
  { code: '601318', name: '中国平安', price: 48.80, change: 0.80, changePercent: 1.67, priceHistory: [] },
  { code: '600036', name: '招商银行', price: 35.20, change: -0.50, changePercent: -1.40, priceHistory: [] },
  { code: '000333', name: '美的集团', price: 62.50, change: 1.20, changePercent: 1.96, priceHistory: [] },
  { code: '600900', name: '长江电力', price: 28.90, change: 0.30, changePercent: 1.05, priceHistory: [] },
  { code: '601888', name: '中国中免', price: 72.30, change: -1.50, changePercent: -2.03, priceHistory: [] },
  { code: '300750', name: '宁德时代', price: 185.60, change: 5.80, changePercent: 3.23, priceHistory: [] },
  { code: '002594', name: '比亚迪', price: 268.00, change: 8.50, changePercent: 3.28, priceHistory: [] },
  { code: '600276', name: '恒瑞医药', price: 52.40, change: -0.90, changePercent: -1.69, priceHistory: [] },
  { code: '000001', name: '平安银行', price: 12.35, change: 0.15, changePercent: 1.23, priceHistory: [] },
  { code: '601398', name: '工商银行', price: 5.12, change: 0.02, changePercent: 0.39, priceHistory: [] },
  { code: '601857', name: '中国石油', price: 7.85, change: -0.08, changePercent: -1.01, priceHistory: [] },
  { code: '600028', name: '中国石化', price: 6.42, change: 0.05, changePercent: 0.78, priceHistory: [] },
  { code: '000002', name: '万科A', price: 8.95, change: -0.25, changePercent: -2.72, priceHistory: [] },
  { code: '600031', name: '三一重工', price: 18.60, change: 0.40, changePercent: 2.20, priceHistory: [] },
  { code: '600016', name: '民生银行', price: 3.78, change: -0.02, changePercent: -0.53, priceHistory: [] },
  { code: '601166', name: '兴业银行', price: 17.25, change: 0.18, changePercent: 1.05, priceHistory: [] },
  { code: '600000', name: '浦发银行', price: 8.65, change: 0.05, changePercent: 0.58, priceHistory: [] },
  { code: '601012', name: '隆基绿能', price: 22.80, change: -0.60, changePercent: -2.56, priceHistory: [] },
];

// 生成随机价格波动
const generatePriceHistory = (basePrice: number): number[] => {
  const history: number[] = [];
  let price = basePrice * 0.98;
  for (let i = 0; i < 60; i++) {
    price = price * (1 + (Math.random() - 0.5) * 0.02);
    history.push(Number(price.toFixed(2)));
  }
  return history;
};

// 初始化价格历史
export const initializeStocks = (): Stock[] => {
  return initialStocks.map(stock => ({
    ...stock,
    priceHistory: generatePriceHistory(stock.price),
  }));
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

// 模拟价格更新
export const updateStockPrice = (stock: Stock): Stock => {
  const changePercent = (Math.random() - 0.5) * 0.04;
  const newPrice = Number((stock.price * (1 + changePercent)).toFixed(2));
  const newChange = Number((newPrice - (stock.price - stock.change)).toFixed(2));
  const newChangePercent = Number(((newChange / (stock.price - stock.change)) * 100).toFixed(2));

  const newHistory = [...stock.priceHistory.slice(1), newPrice];

  return {
    ...stock,
    price: newPrice,
    change: newChange,
    changePercent: newChangePercent,
    priceHistory: newHistory,
  };
};
