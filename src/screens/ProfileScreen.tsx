import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useStock } from '../context/StockContext';
import { AccountCard } from '../components';
import { COLORS, SPACING, FONT_SIZES } from '../constants/theme';

export const ProfileScreen: React.FC = () => {
  const { state, resetData } = useStock();
  const [showTransactions, setShowTransactions] = useState(false);

  const handleReset = () => {
    Alert.alert(
      '重置数据',
      '确定要重置所有数据吗？将会清空所有持仓、交易记录，自选股，并恢复初始资金10万元。',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '确定',
          style: 'destructive',
          onPress: async () => {
            await resetData();
            Alert.alert('提示', '数据已重置');
          },
        },
      ]
    );
  };

  const completedTransactions = state.transactions.filter(t => t.status === 'completed');

  return (
    <ScrollView style={styles.container}>
      <AccountCard account={state.account} />

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>交易记录</Text>
        {completedTransactions.length > 0 ? (
          completedTransactions.slice(0, showTransactions ? undefined : 5).map(t => (
            <View key={t.id} style={styles.transactionItem}>
              <View style={styles.transactionLeft}>
                <Text
                  style={[
                    styles.transactionType,
                    { color: t.type === 'buy' ? COLORS.up : COLORS.down },
                  ]}
                >
                  {t.type === 'buy' ? '买入' : '卖出'}
                </Text>
                <Text style={styles.transactionName}>{t.stockName}</Text>
              </View>
              <View style={styles.transactionRight}>
                <Text style={styles.transactionDetail}>
                  {t.quantity}股 @ {t.price.toFixed(2)}
                </Text>
                <Text style={styles.transactionTotal}>
                  ¥{t.total.toFixed(2)}
                </Text>
                <Text style={styles.transactionTime}>
                  {new Date(t.timestamp).toLocaleDateString()}
                </Text>
              </View>
            </View>
          ))
        ) : (
          <Text style={styles.emptyText}>暂无交易记录</Text>
        )}
        {completedTransactions.length > 5 && (
          <TouchableOpacity
            style={styles.showMoreButton}
            onPress={() => setShowTransactions(!showTransactions)}
          >
            <Text style={styles.showMoreText}>
              {showTransactions ? '收起' : `显示更多 (${completedTransactions.length - 5})`}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>自选股</Text>
        {state.watchlist.length > 0 ? (
          state.watchlist.map(w => {
            const stock = state.stocks.find(s => s.code === w.stockCode);
            return (
              <View key={w.stockCode} style={styles.watchlistItem}>
                <Text style={styles.watchlistName}>{stock?.name || w.stockCode}</Text>
                <Text style={styles.watchlistCode}>{w.stockCode}</Text>
              </View>
            );
          })
        ) : (
          <Text style={styles.emptyText}>暂无自选股</Text>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>功能</Text>
        <TouchableOpacity style={styles.menuItem} onPress={handleReset}>
          <Text style={styles.menuItemText}>重置所有数据</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>简炒模拟 v1.0.0</Text>
        <Text style={styles.footerText}>仅供模拟学习，不构成投资建议</Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  section: {
    backgroundColor: COLORS.white,
    marginHorizontal: SPACING.md,
    marginBottom: SPACING.md,
    borderRadius: 8,
    padding: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  transactionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  transactionLeft: {
    flex: 1,
  },
  transactionType: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
  },
  transactionName: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  transactionRight: {
    alignItems: 'flex-end',
  },
  transactionDetail: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
  },
  transactionTotal: {
    fontSize: FONT_SIZES.md,
    fontWeight: '500',
    color: COLORS.text,
    marginTop: 2,
  },
  transactionTime: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textTertiary,
    marginTop: 2,
  },
  emptyText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textTertiary,
    textAlign: 'center',
    paddingVertical: SPACING.md,
  },
  showMoreButton: {
    alignItems: 'center',
    paddingVertical: SPACING.md,
  },
  showMoreText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.primary,
  },
  watchlistItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  watchlistName: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
  },
  watchlistCode: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textTertiary,
  },
  menuItem: {
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  menuItemText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.warning,
  },
  footer: {
    alignItems: 'center',
    padding: SPACING.xl,
    paddingBottom: SPACING.xl * 2,
  },
  footerText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textTertiary,
    marginBottom: SPACING.xs,
  },
});
