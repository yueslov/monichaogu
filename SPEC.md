# 模拟炒股应用 - 项目规格文档

## 1. 项目概述

**项目名称**: 简炒模拟
**项目类型**: 移动端应用 (iOS/Android)
**核心功能**: 一个无广告、界面简洁的模拟股票交易应用，用户可以使用虚拟资金进行股票买卖模拟交易
**目标用户**: 想要学习炒股的新手用户

## 2. 技术栈

- **框架**: React Native + Expo
- **语言**: TypeScript
- **状态管理**: React Context + useReducer
- **数据存储**: AsyncStorage (本地持久化)
- **导航**: React Navigation
- **图表**: react-native-gifted-charts

## 3. 功能列表

### 3.1 账户系统
- 初始虚拟资金: 100,000 元
- 查看总资产、可用资金、持仓市值
- 收益统计: 今日收益、总收益、收益率

### 3.2 股票行情
- 股票列表展示 (预设 A 股常用股票)
- 实时价格显示 (模拟数据)
- 涨跌幅显示 (红涨绿跌)
- 分时图展示 (模拟)

### 3.3 股票交易
- 买入股票 (输入数量、价格)
- 卖出股票 (从持仓中选择)
- 交易记录查询
- 撤单功能 (未成交订单)

### 3.4 持仓管理
- 查看当前持仓列表
- 持仓详情 (成本价、现价、盈亏)
- 持仓盈亏可视化

### 3.5 自选股
- 添加/删除自选股
- 自选股列表快速访问

## 4. UI/UX 设计方向

- **整体风格**: 简洁、清新、无广告
- **配色方案**:
  - 主色: 深蓝色 (#1a73e8)
  - 背景: 浅灰白色 (#f5f5f5)
  - 上涨: 红色 (#ff4757)
  - 下跌: 绿色 (#2ed573)
  - 文字: 深灰 (#333333)
- **布局**: 底部 Tab 导航
  - 行情 (首页)
  - 交易
  - 持仓
  - 我的
- **交互**: 流畅的列表滑动、简洁的表单输入

## 5. 数据设计

### 5.1 股票数据 (模拟)
```typescript
interface Stock {
  code: string;      // 股票代码
  name: string;      // 股票名称
  price: number;     // 当前价格
  change: number;    // 涨跌额
  changePercent: number; // 涨跌幅%
}
```

### 5.2 持仓数据
```typescript
interface Position {
  stockCode: string;
  stockName: string;
  quantity: number;    // 持股数量
  avgCost: number;     // 平均成本
  currentPrice: number; // 当前价格
}
```

### 5.3 交易记录
```typescript
interface Transaction {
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
```

## 6. 预设股票列表

从 A 股市场中精选 20 只常用股票:
- 600519 贵州茅台
- 000858 五粮液
- 601318 中国平安
- 600036 招商银行
- 000333 美的集团
- 600900 长江电力
- 601888 中国中免
- 300750 宁德时代
- 002594 比亚迪
- 600276 恒瑞医药
- 000001 平安银行
- 601398 工商银行
- 601857 中国石油
- 600028 中国石化
- 000002 万科A
- 600031 三一重工
- 600016 民生银行
- 601166 兴业银行
- 600000 浦发银行
- 601012 隆基绿能
