import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ScrollView } from 'react-native';
import { useStock } from '../context/StockContext';
import { AccountFlow } from '../types';
import { COLORS, SPACING, FONT_SIZES } from '../constants/theme';

type FlowType = 'all' | 'buy' | 'sell' | 'deposit' | 'withdraw';

const flowTypeLabels: Record<string, string> = {
  all: '全部',
  buy: '买入',
  sell: '卖出',
  deposit: '银证转入',
  withdraw: '银证转出',
  dividend: '分红',
  fee: '手续费',
};

export const AccountFlowScreen: React.FC = () => {
  const { state } = useStock();
  const [selectedType, setSelectedType] = useState<FlowType>('all');

  const filteredFlows = selectedType === 'all' 
    ? state.accountFlows 
    : state.accountFlows.filter(flow => flow.type === selectedType);

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  };

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}:${String(date.getSeconds()).padStart(2, '0')}`;
  };

  const renderFlowItem = ({ item }: { item: AccountFlow }) => (
    <View style={styles.flowItem}>
      <View style={styles.flowLeft}>
        <Text style={styles.flowType}>{flowTypeLabels[item.type]}</Text>
        {item.stockCode && (
          <Text style={styles.stockInfo}>{item.stockName} ({item.stockCode})</Text>
        )}
        <Text style={styles.flowTime}>{formatDate(item.timestamp)} {formatTime(item.timestamp)}</Text>
        <Text style={styles.flowRemark}>{item.remark}</Text>
      </View>
      <View style={styles.flowRight}>
        <Text style={[
          styles.flowAmount,
          { color: item.amount > 0 ? COLORS.up : COLORS.down }
        ]}>
          {item.amount > 0 ? '+' : ''}{item.amount.toFixed(2)}
        </Text>
        <Text style={styles.flowBalance}>余额: {item.balance.toFixed(2)}</Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>资金流水</Text>
        <Text style={styles.accountNumber}>资金账号: {state.account.accountNumber}</Text>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterContainer}>
        {(Object.keys(flowTypeLabels) as FlowType[]).map((type) => (
          <TouchableOpacity
            key={type}
            style={[styles.filterButton, selectedType === type && styles.filterButtonActive]}
            onPress={() => setSelectedType(type)}
          >
            <Text style={[styles.filterText, selectedType === type && styles.filterTextActive]}>
              {flowTypeLabels[type]}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <FlatList
        data={filteredFlows}
        renderItem={renderFlowItem}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>暂无流水记录</Text>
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
  accountNumber: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textTertiary,
    marginTop: SPACING.xs,
  },
  filterContainer: {
    backgroundColor: COLORS.white,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  filterButton: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    marginRight: SPACING.sm,
    borderRadius: 16,
    backgroundColor: COLORS.background,
  },
  filterButtonActive: {
    backgroundColor: COLORS.primary,
  },
  filterText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
  },
  filterTextActive: {
    color: COLORS.white,
  },
  list: {
    padding: SPACING.md,
  },
  flowItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: COLORS.white,
    padding: SPACING.md,
    borderRadius: 8,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  flowLeft: {
    flex: 1,
  },
  flowType: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  stockInfo: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  flowTime: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textTertiary,
    marginTop: 4,
  },
  flowRemark: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textTertiary,
    marginTop: 2,
  },
  flowRight: {
    alignItems: 'flex-end',
  },
  flowAmount: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
  },
  flowBalance: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textTertiary,
    marginTop: 4,
  },
  emptyContainer: {
    padding: SPACING.xl,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textTertiary,
  },
});