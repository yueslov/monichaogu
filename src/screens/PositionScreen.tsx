import React from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useStock } from '../context/StockContext';
import { PositionItem } from '../components';
import { Position } from '../types';
import { COLORS, SPACING, FONT_SIZES } from '../constants/theme';

type RootStackParamList = {
  StockDetail: { stockCode: string };
};

export const PositionScreen: React.FC = () => {
  const { state } = useStock();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const handlePositionPress = (position: Position) => {
    navigation.navigate('StockDetail', { stockCode: position.stockCode });
  };

  const renderItem = ({ item }: { item: Position }) => (
    <PositionItem
      position={item}
    />
  );

  const totalProfit = state.positions.reduce((sum, pos) => {
    const stock = state.stocks.find(s => s.code === pos.stockCode);
    const currentPrice = stock ? stock.price : pos.currentPrice;
    return sum + (currentPrice - pos.avgCost) * pos.quantity;
  }, 0);

  const totalProfitPercent = state.account.positionValue > 0
    ? (totalProfit / (state.account.positionValue + totalProfit)) * 100
    : 0;

  return (
    <View style={styles.container}>
      <View style={styles.summary}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>持仓总数</Text>
          <Text style={styles.summaryValue}>{state.positions.length}</Text>
        </View>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>持仓市值</Text>
          <Text style={styles.summaryValue}>{state.account.positionValue.toFixed(2)}</Text>
        </View>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>持仓盈亏</Text>
          <Text
            style={[
              styles.summaryValue,
              { color: totalProfit >= 0 ? COLORS.up : COLORS.down },
            ]}
          >
            {totalProfit >= 0 ? '+' : ''}{totalProfit.toFixed(2)}
          </Text>
        </View>
      </View>

      {state.positions.length > 0 ? (
        <FlatList
          data={state.positions}
          renderItem={renderItem}
          keyExtractor={item => item.stockCode}
          contentContainerStyle={styles.list}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>暂无持仓</Text>
          <Text style={styles.emptySubtext}>在行情页面选择股票买入后，会显示在此处</Text>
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
  summary: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    padding: SPACING.md,
    margin: SPACING.md,
    borderRadius: 8,
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textTertiary,
  },
  summaryValue: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: SPACING.xs,
  },
  list: {
    paddingBottom: SPACING.md,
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
