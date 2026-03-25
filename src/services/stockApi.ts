import { Stock } from '../types';

// 真实股票价格API（使用新浪财经免费API）
const STOCK_API_BASE = 'https://hq.sinajs.cn/list=';

// 获取股票实时价格
export const fetchRealTimePrices = async (stockCodes: string[]): Promise<Record<string, Stock>> => {
  try {
    const codes = stockCodes.join(',');
    const response = await fetch(`${STOCK_API_BASE}${codes}`);
    const text = await response.text();

    const stockData: Record<string, Stock> = {};

    const lines = text.split('\n').filter(line => line.trim());
    
    lines.forEach(line => {
      try {
        const data = JSON.parse(line);
        const code = Object.keys(data)[0];
        const info = data[code];

        if (info) {
          const price = parseFloat(info[3]);
          const prevClose = parseFloat(info[2]);
          const change = price - prevClose;
          const changePercent = prevClose > 0 ? (change / prevClose) * 100 : 0;

          stockData[code] = {
            code,
            name: info[0],
            price,
            change,
            changePercent,
            priceHistory: [],
            bidOrders: [],
            askOrders: [],
            timeShareData: [],
            volume: 0,
            amount: 0,
            open: price,
            high: price,
            low: price,
            close: price,
          };
        }
      } catch (error) {
        console.error('Error parsing stock data:', error);
      }
    });

    return stockData;
  } catch (error) {
    console.error('Error fetching stock prices:', error);
    return {};
  }
};

// 更新股票价格（使用真实数据）
export const updateStocksWithRealData = async (stocks: Stock[]): Promise<Stock[]> => {
  const stockCodes = stocks.map(s => s.code);
  const realPrices = await fetchRealTimePrices(stockCodes);

  return stocks.map(stock => {
    const realStock = realPrices[stock.code];
    
    if (realStock) {
      const newHistory = [...stock.priceHistory.slice(1), realStock.price];
      return {
        ...stock,
        price: realStock.price,
        change: realStock.change,
        changePercent: realStock.changePercent,
        priceHistory: newHistory,
      };
    }

    return stock;
  });
};

// 获取单只股票价格
export const fetchSingleStockPrice = async (stockCode: string): Promise<Stock | null> => {
  const prices = await fetchRealTimePrices([stockCode]);
  return prices[stockCode] || null;
};