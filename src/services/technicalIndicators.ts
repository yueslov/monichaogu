// 技术分析指标计算工具

interface PriceData {
  close: number;
  high: number;
  low: number;
  open: number;
  volume: number;
}

// 移动平均线
function calculateMA(data: number[], period: number): number[] {
  const result: number[] = [];
  for (let i = 0; i < data.length; i++) {
    if (i < period - 1) {
      result.push(0);
    } else {
      let sum = 0;
      for (let j = 0; j < period; j++) {
        sum += data[i - j];
      }
      result.push(sum / period);
    }
  }
  return result;
}

// MACD指标
export function calculateMACD(prices: number[], fastPeriod = 12, slowPeriod = 26, signalPeriod = 9): {
  macd: number[];
  signal: number[];
  histogram: number[];
} {
  const fastMA = calculateMA(prices, fastPeriod);
  const slowMA = calculateMA(prices, slowPeriod);
  const macd: number[] = [];
  
  for (let i = 0; i < prices.length; i++) {
    macd.push(fastMA[i] - slowMA[i]);
  }
  
  const signal = calculateMA(macd, signalPeriod);
  const histogram: number[] = [];
  
  for (let i = 0; i < prices.length; i++) {
    histogram.push(macd[i] - signal[i]);
  }
  
  return { macd, signal, histogram };
}

// RSI指标
export function calculateRSI(prices: number[], period = 14): number[] {
  const rsi: number[] = [];
  let gains = 0;
  let losses = 0;
  
  for (let i = 1; i < prices.length; i++) {
    const change = prices[i] - prices[i - 1];
    if (change > 0) {
      gains += change;
    } else {
      losses += Math.abs(change);
    }
    
    if (i >= period) {
      const avgGain = gains / period;
      const avgLoss = losses / period;
      const rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
      const rsiValue = 100 - (100 / (1 + rs));
      rsi.push(rsiValue);
      
      // 更新 gains 和 losses
      const prevChange = prices[i - period + 1] - prices[i - period];
      if (prevChange > 0) {
        gains -= prevChange;
      } else {
        losses -= Math.abs(prevChange);
      }
    } else {
      rsi.push(0);
    }
  }
  
  // 补全第一个值
  return [0, ...rsi];
}

// KDJ指标
export function calculateKDJ(data: PriceData[], period = 9, kPeriod = 3, dPeriod = 3): {
  k: number[];
  d: number[];
  j: number[];
} {
  const k: number[] = [];
  const d: number[] = [];
  const j: number[] = [];
  
  for (let i = 0; i < data.length; i++) {
    if (i < period - 1) {
      k.push(0);
      d.push(0);
      j.push(0);
    } else {
      // 计算最近period天的最高价和最低价
      let highest = data[i].high;
      let lowest = data[i].low;
      
      for (let j = 1; j < period; j++) {
        const index = i - j;
        highest = Math.max(highest, data[index].high);
        lowest = Math.min(lowest, data[index].low);
      }
      
      // 计算RSV
      const close = data[i].close;
      const rsv = (close - lowest) / (highest - lowest) * 100;
      
      // 计算K值
      const prevK = i > period - 1 ? k[i - 1] : 50;
      const currentK = (2/3) * prevK + (1/3) * rsv;
      k.push(currentK);
      
      // 计算D值
      const prevD = i > period - 1 ? d[i - 1] : 50;
      const currentD = (2/3) * prevD + (1/3) * currentK;
      d.push(currentD);
      
      // 计算J值
      const currentJ = 3 * currentK - 2 * currentD;
      j.push(currentJ);
    }
  }
  
  return { k, d, j };
}

// 布林带
export function calculateBollingerBands(prices: number[], period = 20, multiplier = 2): {
  upper: number[];
  middle: number[];
  lower: number[];
} {
  const middle = calculateMA(prices, period);
  const upper: number[] = [];
  const lower: number[] = [];
  
  for (let i = 0; i < prices.length; i++) {
    if (i < period - 1) {
      upper.push(0);
      lower.push(0);
    } else {
      // 计算标准差
      let sum = 0;
      for (let j = 0; j < period; j++) {
        sum += Math.pow(prices[i - j] - middle[i], 2);
      }
      const stdDev = Math.sqrt(sum / period);
      
      upper.push(middle[i] + multiplier * stdDev);
      lower.push(middle[i] - multiplier * stdDev);
    }
  }
  
  return { upper, middle, lower };
}
