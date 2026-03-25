// 交易费用计算工具

interface FeeResult {
  commission: number; // 佣金
  stampTax: number;  // 印花税
  transferFee: number; // 过户费
  totalFee: number;    // 总费用
}

// 交易费用配置
const FEE_CONFIG = {
  // 佣金费率（万分之3）
  COMMISSION_RATE: 0.0003,
  // 最低佣金
  MIN_COMMISSION: 5,
  // 印花税费率（千分之1，仅卖出时收取）
  STAMP_TAX_RATE: 0.001,
  // 过户费费率（万分之0.2）
  TRANSFER_FEE_RATE: 0.00002,
  // 最低过户费
  MIN_TRANSFER_FEE: 0.01,
};

/**
 * 计算交易费用
 * @param amount 交易金额
 * @param isBuy 是否为买入
 * @returns 费用计算结果
 */
export function calculateFees(amount: number, isBuy: boolean): FeeResult {
  // 计算佣金
  let commission = amount * FEE_CONFIG.COMMISSION_RATE;
  commission = Math.max(commission, FEE_CONFIG.MIN_COMMISSION);
  
  // 计算印花税（仅卖出时收取）
  const stampTax = isBuy ? 0 : amount * FEE_CONFIG.STAMP_TAX_RATE;
  
  // 计算过户费
  let transferFee = amount * FEE_CONFIG.TRANSFER_FEE_RATE;
  transferFee = Math.max(transferFee, FEE_CONFIG.MIN_TRANSFER_FEE);
  
  // 计算总费用
  const totalFee = commission + stampTax + transferFee;
  
  return {
    commission: parseFloat(commission.toFixed(2)),
    stampTax: parseFloat(stampTax.toFixed(2)),
    transferFee: parseFloat(transferFee.toFixed(2)),
    totalFee: parseFloat(totalFee.toFixed(2)),
  };
}

/**
 * 计算实际交易成本
 * @param price 交易价格
 * @param quantity 交易数量
 * @param isBuy 是否为买入
 * @returns 实际成本（包含费用）
 */
export function calculateActualCost(price: number, quantity: number, isBuy: boolean): number {
  const amount = price * quantity;
  const fees = calculateFees(amount, isBuy);
  return isBuy ? amount + fees.totalFee : amount - fees.totalFee;
}
