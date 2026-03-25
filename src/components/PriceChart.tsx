import React, { useState } from 'react';
import { View, Text, StyleSheet, Dimensions, TouchableOpacity, ScrollView } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { Stock } from '../types';
import { COLORS, SPACING, FONT_SIZES } from '../constants/theme';
import { calculateMACD, calculateRSI, calculateBollingerBands } from '../services/technicalIndicators';

interface PriceChartProps {
  stock: Stock;
}

export const PriceChart: React.FC<PriceChartProps> = ({ stock }) => {
  const isUp = stock.change >= 0;
  const lineColor = isUp ? COLORS.up : COLORS.down;
  const screenWidth = Dimensions.get('window').width;
  
  const [chartType, setChartType] = useState<'kline' | 'timeshare'>('kline');
  const [period, setPeriod] = useState<'1m' | '1d' | '1w' | '1m'>('1d');
  const [indicator, setIndicator] = useState<'none' | 'MACD' | 'RSI' | 'BOLL'>('none');
  
  // 计算技术指标
  const macd = calculateMACD(stock.priceHistory);
  const rsi = calculateRSI(stock.priceHistory);
  const bollinger = calculateBollingerBands(stock.priceHistory);

  // 准备图表数据
  const chartData = {
    labels: ['9:30', '10:30', '11:30', '13:30', '14:30', '15:00'],
    datasets: [
      {
        data: chartType === 'timeshare' ? stock.timeShareData.slice(-60) : stock.priceHistory,
        color: (opacity = 1) => lineColor,
        strokeWidth: 2,
      },
      ...(indicator === 'BOLL' && chartType === 'kline' ? [
        {
          data: bollinger.upper,
          color: (opacity = 1) => '#1E90FF',
          strokeWidth: 1,
        },
        {
          data: bollinger.lower,
          color: (opacity = 1) => '#1E90FF',
          strokeWidth: 1,
        }
      ] : [])
    ],
  };

  // 计算图表的最大值和最小值
  const chartDataValues = chartType === 'timeshare' ? stock.timeShareData.slice(-60) : stock.priceHistory;
  const maxValue = Math.max(...chartDataValues);
  const minValue = Math.min(...chartDataValues);

  const chartConfig = {
    backgroundColor: COLORS.white,
    backgroundGradientFrom: COLORS.white,
    backgroundGradientTo: COLORS.white,
    decimalPlaces: 2,
    color: (opacity = 1) => lineColor,
    labelColor: (opacity = 1) => COLORS.textSecondary,
    style: {
      borderRadius: 16,
    },
    propsForDots: {
      r: '4',
      strokeWidth: '2',
      stroke: lineColor,
    },
  };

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

      {/* 图表类型选择 */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.chartTypeContainer}
      >
        <TouchableOpacity 
          style={[styles.chartTypeButton, chartType === 'kline' && styles.chartTypeButtonActive]}
          onPress={() => setChartType('kline')}
        >
          <Text style={[styles.chartTypeButtonText, chartType === 'kline' && styles.chartTypeButtonTextActive]}>
            K线
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.chartTypeButton, chartType === 'timeshare' && styles.chartTypeButtonActive]}
          onPress={() => setChartType('timeshare')}
        >
          <Text style={[styles.chartTypeButtonText, chartType === 'timeshare' && styles.chartTypeButtonTextActive]}>
            分时
          </Text>
        </TouchableOpacity>
      </ScrollView>

      {/* 周期选择 */}
      {chartType === 'kline' && (
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.periodContainer}
        >
          <TouchableOpacity 
            style={[styles.periodButton, period === '1m' && styles.periodButtonActive]}
            onPress={() => setPeriod('1m')}
          >
            <Text style={[styles.periodButtonText, period === '1m' && styles.periodButtonTextActive]}>
              1分钟
            </Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.periodButton, period === '1d' && styles.periodButtonActive]}
            onPress={() => setPeriod('1d')}
          >
            <Text style={[styles.periodButtonText, period === '1d' && styles.periodButtonTextActive]}>
              日K
            </Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.periodButton, period === '1w' && styles.periodButtonActive]}
            onPress={() => setPeriod('1w')}
          >
            <Text style={[styles.periodButtonText, period === '1w' && styles.periodButtonTextActive]}>
              周K
            </Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.periodButton, period === '1m' && styles.periodButtonActive]}
            onPress={() => setPeriod('1m')}
          >
            <Text style={[styles.periodButtonText, period === '1m' && styles.periodButtonTextActive]}>
              月K
            </Text>
          </TouchableOpacity>
        </ScrollView>
      )}

      {/* 技术指标选择 */}
      {chartType === 'kline' && (
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.indicatorContainer}
        >
          <TouchableOpacity 
            style={[styles.indicatorButton, indicator === 'none' && styles.indicatorButtonActive]}
            onPress={() => setIndicator('none')}
          >
            <Text style={[styles.indicatorButtonText, indicator === 'none' && styles.indicatorButtonTextActive]}>
              无
            </Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.indicatorButton, indicator === 'MACD' && styles.indicatorButtonActive]}
            onPress={() => setIndicator('MACD')}
          >
            <Text style={[styles.indicatorButtonText, indicator === 'MACD' && styles.indicatorButtonTextActive]}>
              MACD
            </Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.indicatorButton, indicator === 'RSI' && styles.indicatorButtonActive]}
            onPress={() => setIndicator('RSI')}
          >
            <Text style={[styles.indicatorButtonText, indicator === 'RSI' && styles.indicatorButtonTextActive]}>
              RSI
            </Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.indicatorButton, indicator === 'BOLL' && styles.indicatorButtonActive]}
            onPress={() => setIndicator('BOLL')}
          >
            <Text style={[styles.indicatorButtonText, indicator === 'BOLL' && styles.indicatorButtonTextActive]}>
              布林带
            </Text>
          </TouchableOpacity>
        </ScrollView>
      )}

      <View style={styles.chartContainer}>
        <LineChart
          data={chartData}
          width={screenWidth - SPACING.md * 2}
          height={220}
          chartConfig={chartConfig}
          bezier
          style={styles.chart}
          withDots={true}
          withShadow={false}
          withHorizontalLabels={true}
          withVerticalLabels={true}
          withInnerLines={true}
          withOuterLines={true}
        />
      </View>

      {/* 技术指标显示 */}
      {indicator === 'MACD' && (
        <View style={styles.indicatorInfo}>
          <Text style={styles.indicatorTitle}>MACD</Text>
          <View style={styles.indicatorValues}>
            <Text style={styles.indicatorValue}>MACD: {macd.macd[macd.macd.length - 1].toFixed(4)}</Text>
            <Text style={styles.indicatorValue}>Signal: {macd.signal[macd.signal.length - 1].toFixed(4)}</Text>
            <Text style={styles.indicatorValue}>Histogram: {macd.histogram[macd.histogram.length - 1].toFixed(4)}</Text>
          </View>
        </View>
      )}

      {indicator === 'RSI' && (
        <View style={styles.indicatorInfo}>
          <Text style={styles.indicatorTitle}>RSI (14)</Text>
          <View style={styles.indicatorValues}>
            <Text style={styles.indicatorValue}>Value: {rsi[rsi.length - 1].toFixed(2)}</Text>
            <Text style={[styles.indicatorValue, rsi[rsi.length - 1] > 70 ? styles.overbought : rsi[rsi.length - 1] < 30 ? styles.oversold : {}]}>
              {rsi[rsi.length - 1] > 70 ? '超买' : rsi[rsi.length - 1] < 30 ? '超卖' : '正常'}
            </Text>
          </View>
        </View>
      )}

      {indicator === 'BOLL' && (
        <View style={styles.indicatorInfo}>
          <Text style={styles.indicatorTitle}>布林带</Text>
          <View style={styles.indicatorValues}>
            <Text style={styles.indicatorValue}>上轨: {bollinger.upper[bollinger.upper.length - 1].toFixed(2)}</Text>
            <Text style={styles.indicatorValue}>中轨: {bollinger.middle[bollinger.middle.length - 1].toFixed(2)}</Text>
            <Text style={styles.indicatorValue}>下轨: {bollinger.lower[bollinger.lower.length - 1].toFixed(2)}</Text>
          </View>
        </View>
      )}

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
    marginVertical: SPACING.sm,
    borderRadius: 8,
  },
  chartTypeContainer: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  chartTypeButton: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    marginRight: SPACING.sm,
    borderRadius: 16,
    backgroundColor: COLORS.background,
  },
  chartTypeButtonActive: {
    backgroundColor: COLORS.primary,
  },
  chartTypeButtonText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  chartTypeButtonTextActive: {
    color: COLORS.white,
  },
  periodContainer: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  periodButton: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    marginRight: SPACING.sm,
    borderRadius: 16,
    backgroundColor: COLORS.background,
  },
  periodButtonActive: {
    backgroundColor: COLORS.primary,
  },
  periodButtonText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  periodButtonTextActive: {
    color: COLORS.white,
  },
  indicatorContainer: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  indicatorButton: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    marginRight: SPACING.sm,
    borderRadius: 8,
    backgroundColor: COLORS.background,
  },
  indicatorButtonActive: {
    backgroundColor: COLORS.primary,
  },
  indicatorButtonText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  indicatorButtonTextActive: {
    color: COLORS.white,
    fontWeight: '600',
  },
  indicatorInfo: {
    backgroundColor: COLORS.background,
    marginHorizontal: SPACING.md,
    borderRadius: 8,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  indicatorTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  indicatorValues: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  indicatorValue: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
  },
  overbought: {
    color: COLORS.down,
  },
  oversold: {
    color: COLORS.up,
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
