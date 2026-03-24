import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Stock } from '../types';
import { COLORS, SPACING, FONT_SIZES } from '../constants/theme';

interface PriceChartProps {
  stock: Stock;
}

export const PriceChart: React.FC<PriceChartProps> = ({ stock }) => {
  const isUp = stock.change >= 0;
  const lineColor = isUp ? COLORS.up : COLORS.down;

  const maxValue = Math.max(...stock.priceHistory);
  const minValue = Math.min(...stock.priceHistory);
  const range = maxValue - minValue || 1;

  // 生成简化的柱状图数据
  const barData = stock.priceHistory.map((price, index) => {
    const height = ((price - minValue) / range) * 100;
    const isLast = index === stock.priceHistory.length - 1;
    return { height: Math.max(height, 5), isLast };
  });

  const avgValue = (maxValue + minValue) / 2;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.price}>{stock.price.toFixed(2)}</Text>
        <View style={styles.changeContainer}>
          <Text style={[styles.change, { color: lineColor }]}>
            {isUp ? '+' : ''}{stock.change.toFixed(2)}
          </Text>
          <Text style={[styles.changePercent, { color: lineColor }]}>
            ({isUp ? '+' : ''}{stock.changePercent.toFixed(2)}%)
          </Text>
        </View>
      </View>

      <View style={styles.chartContainer}>
        <View style={styles.chart}>
          {barData.map((bar, index) => (
            <View
              key={index}
              style={[
                styles.bar,
                {
                  height: bar.height,
                  backgroundColor: bar.isLast ? lineColor : lineColor + '60',
                },
              ]}
            />
          ))}
        </View>
      </View>

      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <Text style={styles.legendLabel}>最高</Text>
          <Text style={styles.legendValue}>{maxValue.toFixed(2)}</Text>
        </View>
        <View style={styles.legendItem}>
          <Text style={styles.legendLabel}>最低</Text>
          <Text style={styles.legendValue}>{minValue.toFixed(2)}</Text>
        </View>
        <View style={styles.legendItem}>
          <Text style={styles.legendLabel}>均价</Text>
          <Text style={styles.legendValue}>{avgValue.toFixed(2)}</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: SPACING.md,
    margin: SPACING.md,
  },
  header: {
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  price: {
    fontSize: 36,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  changeContainer: {
    flexDirection: 'row',
    marginTop: SPACING.xs,
  },
  change: {
    fontSize: FONT_SIZES.md,
    fontWeight: '500',
  },
  changePercent: {
    fontSize: FONT_SIZES.md,
    fontWeight: '500',
    marginLeft: SPACING.sm,
  },
  chartContainer: {
    alignItems: 'center',
    marginVertical: SPACING.md,
  },
  chart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 100,
    width: '100%',
    gap: 2,
  },
  bar: {
    flex: 1,
    borderTopLeftRadius: 2,
    borderTopRightRadius: 2,
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  legendItem: {
    alignItems: 'center',
  },
  legendLabel: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textTertiary,
  },
  legendValue: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '500',
    color: COLORS.text,
    marginTop: 4,
  },
});
