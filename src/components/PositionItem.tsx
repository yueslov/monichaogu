import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Position } from '../types';
import { COLORS, SPACING, FONT_SIZES } from '../constants/theme';

interface PositionItemProps {
  position: Position;
}

export const PositionItem: React.FC<PositionItemProps> = ({ position }) => {
  const profit = (position.currentPrice - position.avgCost) * position.quantity;
  const profitPercent = ((position.currentPrice - position.avgCost) / position.avgCost) * 100;
  const isProfit = profit >= 0;
  const marketValue = position.currentPrice * position.quantity;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.leftInfo}>
          <Text style={styles.name}>{position.stockName}</Text>
          <Text style={styles.code}>{position.stockCode}</Text>
        </View>
        <View style={styles.rightInfo}>
          <Text style={styles.marketValue}>{marketValue.toFixed(2)}</Text>
          <Text style={styles.marketValueLabel}>市值</Text>
        </View>
      </View>

      <View style={styles.details}>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>持股数量</Text>
          <Text style={styles.detailValue}>{position.quantity}</Text>
        </View>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>成本价</Text>
          <Text style={styles.detailValue}>{position.avgCost.toFixed(2)}</Text>
        </View>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>现价</Text>
          <Text style={styles.detailValue}>{position.currentPrice.toFixed(2)}</Text>
        </View>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>盈亏</Text>
          <Text style={[styles.detailValue, { color: isProfit ? COLORS.up : COLORS.down }]}>
            {isProfit ? '+' : ''}{profit.toFixed(2)} ({isProfit ? '+' : ''}{profitPercent.toFixed(2)}%)
          </Text>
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
    marginHorizontal: SPACING.md,
    marginVertical: SPACING.sm,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  leftInfo: {
    flex: 1,
  },
  name: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  code: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textTertiary,
    marginTop: 2,
  },
  rightInfo: {
    alignItems: 'flex-end',
  },
  marketValue: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
  },
  marketValueLabel: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textTertiary,
  },
  details: {
    flexDirection: 'row',
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  detailItem: {
    flex: 1,
  },
  detailLabel: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textTertiary,
  },
  detailValue: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '500',
    color: COLORS.text,
    marginTop: 4,
  },
});
