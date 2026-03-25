import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Stock } from '../types';
import { COLORS, SPACING, FONT_SIZES } from '../constants/theme';

interface OrderBookProps {
  stock: Stock;
}

export const OrderBook: React.FC<OrderBookProps> = ({ stock }) => {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>盘口</Text>
      </View>
      
      <View style={styles.orderContainer}>
        {/* 卖出委托 */}
        <View style={styles.askOrders}>
          <View style={styles.orderHeader}>
            <Text style={styles.orderHeaderText}>卖</Text>
            <Text style={styles.orderHeaderText}>价格</Text>
            <Text style={styles.orderHeaderText}>数量</Text>
            <Text style={styles.orderHeaderText}>金额</Text>
          </View>
          {stock.askOrders.map((order, index) => (
            <View key={`ask-${index}`} style={styles.orderRow}>
              <Text style={styles.orderLevel}>{5 - index}</Text>
              <Text style={[styles.orderPrice, { color: COLORS.down }]}>{order.price.toFixed(2)}</Text>
              <Text style={styles.orderVolume}>{order.volume}</Text>
              <Text style={styles.orderAmount}>{order.amount.toFixed(2)}</Text>
            </View>
          ))}
        </View>
        
        {/* 最新价格 */}
        <View style={styles.currentPrice}>
          <Text style={styles.currentPriceLabel}>最新价</Text>
          <Text style={[styles.currentPriceValue, { color: stock.change >= 0 ? COLORS.up : COLORS.down }]}>
            {stock.price.toFixed(2)}
          </Text>
          <Text style={styles.currentPriceLabel}>涨跌</Text>
          <Text style={[styles.currentPriceValue, { color: stock.change >= 0 ? COLORS.up : COLORS.down }]}>
            {stock.change >= 0 ? '+' : ''}{stock.change.toFixed(2)}
          </Text>
        </View>
        
        {/* 买入委托 */}
        <View style={styles.bidOrders}>
          <View style={styles.orderHeader}>
            <Text style={styles.orderHeaderText}>买</Text>
            <Text style={styles.orderHeaderText}>价格</Text>
            <Text style={styles.orderHeaderText}>数量</Text>
            <Text style={styles.orderHeaderText}>金额</Text>
          </View>
          {stock.bidOrders.map((order, index) => (
            <View key={`bid-${index}`} style={styles.orderRow}>
              <Text style={styles.orderLevel}>{index + 1}</Text>
              <Text style={[styles.orderPrice, { color: COLORS.up }]}>{order.price.toFixed(2)}</Text>
              <Text style={styles.orderVolume}>{order.volume}</Text>
              <Text style={styles.orderAmount}>{order.amount.toFixed(2)}</Text>
            </View>
          ))}
        </View>
      </View>
      
      {/* 成交信息 */}
      <View style={styles.tradeInfo}>
        <View style={styles.tradeInfoItem}>
          <Text style={styles.tradeInfoLabel}>成交量</Text>
          <Text style={styles.tradeInfoValue}>{stock.volume}</Text>
        </View>
        <View style={styles.tradeInfoItem}>
          <Text style={styles.tradeInfoLabel}>成交额</Text>
          <Text style={styles.tradeInfoValue}>{stock.amount.toFixed(2)}</Text>
        </View>
        <View style={styles.tradeInfoItem}>
          <Text style={styles.tradeInfoLabel}>开盘</Text>
          <Text style={styles.tradeInfoValue}>{stock.open.toFixed(2)}</Text>
        </View>
        <View style={styles.tradeInfoItem}>
          <Text style={styles.tradeInfoLabel}>最高</Text>
          <Text style={styles.tradeInfoValue}>{stock.high.toFixed(2)}</Text>
        </View>
        <View style={styles.tradeInfoItem}>
          <Text style={styles.tradeInfoLabel}>最低</Text>
          <Text style={styles.tradeInfoValue}>{stock.low.toFixed(2)}</Text>
        </View>
        <View style={styles.tradeInfoItem}>
          <Text style={styles.tradeInfoLabel}>收盘</Text>
          <Text style={styles.tradeInfoValue}>{stock.close.toFixed(2)}</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.white,
    borderRadius: 8,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  header: {
    marginBottom: SPACING.sm,
  },
  title: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  orderContainer: {
    marginBottom: SPACING.md,
  },
  orderHeader: {
    flexDirection: 'row',
    paddingVertical: SPACING.xs,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  orderHeaderText: {
    flex: 1,
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  orderRow: {
    flexDirection: 'row',
    paddingVertical: SPACING.xs,
  },
  orderLevel: {
    flex: 1,
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  orderPrice: {
    flex: 1,
    fontSize: FONT_SIZES.sm,
    textAlign: 'center',
  },
  orderVolume: {
    flex: 1,
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
    textAlign: 'center',
  },
  orderAmount: {
    flex: 1,
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
    textAlign: 'center',
  },
  currentPrice: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.background,
    borderRadius: 4,
    marginVertical: SPACING.sm,
  },
  currentPriceLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    alignSelf: 'center',
  },
  currentPriceValue: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
  },
  askOrders: {
    marginBottom: SPACING.sm,
  },
  bidOrders: {
    marginTop: SPACING.sm,
  },
  tradeInfo: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  tradeInfoItem: {
    width: '33.33%',
    paddingVertical: SPACING.xs,
  },
  tradeInfoLabel: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    marginBottom: 2,
  },
  tradeInfoValue: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
  },
});
