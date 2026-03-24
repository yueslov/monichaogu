import React from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useStock } from '../context/StockContext';
import { COLORS, SPACING, FONT_SIZES } from '../constants/theme';

type RootStackParamList = {
  StockDetail: { stockCode: string };
};

export const TradeScreen: React.FC = () => {
  const { state } = useStock();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  // 可交易的股票列表（自选股 + 有持仓的股票）
  const tradableStocks = [
    ...state.watchlist.map(w => {
      const stock = state.stocks.find(s => s.code === w.stockCode);
      return stock;
    }).filter(Boolean),
    ...state.positions.map(p => {
      const stock = state.stocks.find(s => s.code === p.stockCode);
      return stock;
    }).filter(Boolean),
  ];

  // 去重
  const uniqueStocks = Array.from(new Map(tradableStocks.map(s => [s!.code, s])).values());

  const renderItem = ({ item }: { item: typeof state.stocks[0] }) => (
    <TouchableOpacity
      style={styles.stockItem}
      onPress={() => navigation.navigate('StockDetail', { stockCode: item.code })}
    >
      <View style={styles.stockInfo}>
        <Text style={styles.stockName}>{item.name}</Text>
        <Text style={styles.stockCode}>{item.code}</Text>
      </View>
      <View style={styles.stockPrice}>
        <Text style={styles.price}>{item.price.toFixed(2)}</Text>
        <Text style={[styles.change, { color: item.change >= 0 ? COLORS.up : COLORS.down }]}>
          {item.change >= 0 ? '+' : ''}{item.changePercent.toFixed(2)}%
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>快速交易</Text>
        <Text style={styles.headerSubtitle}>选择股票进行买卖</Text>
      </View>

      {uniqueStocks.length > 0 ? (
        <FlatList
          data={uniqueStocks as typeof state.stocks}
          renderItem={renderItem}
          keyExtractor={item => item.code}
          contentContainerStyle={styles.list}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>暂无自选股或持仓</Text>
          <Text style={styles.emptySubtext}>在行情页面添加自选股或买入股票后，可在此快速交易</Text>
        </View>
      )}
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
  headerSubtitle: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textTertiary,
    marginTop: SPACING.xs,
  },
  list: {
    paddingVertical: SPACING.sm,
  },
  stockItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    marginHorizontal: SPACING.md,
    marginVertical: SPACING.xs,
    borderRadius: 8,
  },
  stockInfo: {
    flex: 1,
  },
  stockName: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  stockCode: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textTertiary,
    marginTop: 2,
  },
  stockPrice: {
    alignItems: 'flex-end',
  },
  price: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  change: {
    fontSize: FONT_SIZES.sm,
    marginTop: 2,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
  },
  emptyText: {
    fontSize: FONT_SIZES.lg,
    color: COLORS.text,
    fontWeight: '500',
  },
  emptySubtext: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textTertiary,
    textAlign: 'center',
    marginTop: SPACING.sm,
  },
});
