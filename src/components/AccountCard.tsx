import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { UserAccount } from '../types';
import { COLORS, SPACING, FONT_SIZES } from '../constants/theme';

interface AccountCardProps {
  account: UserAccount;
}

export const AccountCard: React.FC<AccountCardProps> = ({ account }) => {
  const isProfit = account.totalProfit >= 0;

  return (
    <View style={styles.container}>
      <Text style={styles.label}>总资产</Text>
      <Text style={styles.totalAssets}>{account.totalAssets.toFixed(2)}</Text>

      <View style={styles.row}>
        <View style={styles.item}>
          <Text style={styles.itemLabel}>可用资金</Text>
          <Text style={styles.itemValue}>{account.availableCash.toFixed(2)}</Text>
        </View>
        <View style={styles.item}>
          <Text style={styles.itemLabel}>持仓市值</Text>
          <Text style={styles.itemValue}>{account.positionValue.toFixed(2)}</Text>
        </View>
      </View>

      <View style={styles.divider} />

      <View style={styles.row}>
        <View style={styles.item}>
          <Text style={styles.itemLabel}>总收益</Text>
          <Text style={[styles.itemValue, { color: isProfit ? COLORS.up : COLORS.down }]}>
            {isProfit ? '+' : ''}{account.totalProfit.toFixed(2)}
          </Text>
        </View>
        <View style={styles.item}>
          <Text style={styles.itemLabel}>收益率</Text>
          <Text style={[styles.itemValue, { color: isProfit ? COLORS.up : COLORS.down }]}>
            {isProfit ? '+' : ''}{account.profitRate.toFixed(2)}%
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    padding: SPACING.lg,
    margin: SPACING.md,
  },
  label: {
    fontSize: FONT_SIZES.sm,
    color: 'rgba(255,255,255,0.8)',
  },
  totalAssets: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: 'bold',
    color: COLORS.white,
    marginTop: SPACING.xs,
  },
  row: {
    flexDirection: 'row',
    marginTop: SPACING.lg,
  },
  item: {
    flex: 1,
  },
  itemLabel: {
    fontSize: FONT_SIZES.xs,
    color: 'rgba(255,255,255,0.7)',
  },
  itemValue: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.white,
    marginTop: 4,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginTop: SPACING.lg,
  },
});
