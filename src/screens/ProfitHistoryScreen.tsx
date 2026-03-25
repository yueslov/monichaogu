import React from 'react';
import { View, Text, StyleSheet, FlatList, ScrollView } from 'react-native';
import { useStock } from '../context/StockContext';
import { DailyProfit } from '../types';
import { COLORS, SPACING, FONT_SIZES } from '../constants/theme';

export const ProfitHistoryScreen: React.FC = () => {
  const { state } = useStock();

  const totalProfit = state.dailyProfits.reduce((sum, day) => sum + day.profit, 0);
  const profitDays = state.dailyProfits.filter(day => day.profit > 0).length;
  const lossDays = state.dailyProfits.filter(day => day.profit < 0).length;

  const renderProfitItem = ({ item }: { item: DailyProfit }) => (
    <View style={styles.profitItem}>
      <View style={styles.dateColumn}>
        <Text style={styles.dateText}>{item.date}</Text>
      </View>
      <View style={styles.profitColumn}>
        <Text style={[
          styles.profitText,
          { color: item.profit >= 0 ? COLORS.up : COLORS.down }
        ]}>
          {item.profit >= 0 ? '+' : ''}{item.profit.toFixed(2)}
        </Text>
      </View>
      <View style={styles.rateColumn}>
        <Text style={[
          styles.rateText,
          { color: item.profitRate >= 0 ? COLORS.up : COLORS.down }
        ]}>
          {item.profitRate >= 0 ? '+' : ''}{item.profitRate.toFixed(2)}%
        </Text>
      </View>
      <View style={styles.assetsColumn}>
        <Text style={styles.assetsText}>{item.totalAssets.toFixed(2)}</Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>历史盈亏</Text>
      </View>

      <View style={styles.summaryCard}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>累计盈亏</Text>
          <Text style={[
            styles.summaryValue,
            { color: totalProfit >= 0 ? COLORS.up : COLORS.down }
          ]}>
            {totalProfit >= 0 ? '+' : ''}{totalProfit.toFixed(2)}
          </Text>
        </View>
        <View style={styles.summaryRow}>
          <View style={styles.summarySubItem}>
            <Text style={styles.summarySubLabel}>盈利天数</Text>
            <Text style={[styles.summarySubValue, { color: COLORS.up }]}>{profitDays}天</Text>
          </View>
          <View style={styles.summarySubItem}>
            <Text style={styles.summarySubLabel}>亏损天数</Text>
            <Text style={[styles.summarySubValue, { color: COLORS.down }]}>{lossDays}天</Text>
          </View>
          <View style={styles.summarySubItem}>
            <Text style={styles.summarySubLabel}>总天数</Text>
            <Text style={styles.summarySubValue}>{state.dailyProfits.length}天</Text>
          </View>
        </View>
      </View>

      <View style={styles.tableHeader}>
        <Text style={[styles.tableHeaderText, styles.dateColumn]}>日期</Text>
        <Text style={[styles.tableHeaderText, styles.profitColumn]}>盈亏金额</Text>
        <Text style={[styles.tableHeaderText, styles.rateColumn]}>盈亏比例</Text>
        <Text style={[styles.tableHeaderText, styles.assetsColumn]}>总资产</Text>
      </View>

      <FlatList
        data={state.dailyProfits}
        renderItem={renderProfitItem}
        keyExtractor={item => item.date}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>暂无历史盈亏数据</Text>
            <Text style={styles.emptySubtext}>交易后将自动记录每日盈亏</Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    backgroundColor: COLORS.white,
    padding: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
  },
  summaryCard: {
    backgroundColor: COLORS.white,
    margin: SPACING.md,
    padding: SPACING.lg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  summaryItem: {
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  summaryLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textTertiary,
    marginBottom: SPACING.xs,
  },
  summaryValue: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: '700',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: SPACING.md,
  },
  summarySubItem: {
    alignItems: 'center',
  },
  summarySubLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textTertiary,
    marginBottom: SPACING.xs,
  },
  summarySubValue: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  tableHeaderText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.text,
  },
  dateColumn: {
    width: 90,
  },
  profitColumn: {
    flex: 1,
    textAlign: 'center',
  },
  rateColumn: {
    flex: 1,
    textAlign: 'center',
  },
  assetsColumn: {
    flex: 1,
    textAlign: 'right',
  },
  list: {
    paddingHorizontal: SPACING.md,
  },
  profitItem: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  dateText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
    width: 90,
  },
  profitText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    flex: 1,
    textAlign: 'center',
  },
  rateText: {
    fontSize: FONT_SIZES.sm,
    flex: 1,
    textAlign: 'center',
  },
  assetsText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
    flex: 1,
    textAlign: 'right',
  },
  emptyContainer: {
    padding: SPACING.xl,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textTertiary,
    marginBottom: SPACING.sm,
  },
  emptySubtext: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textTertiary,
  },
});
