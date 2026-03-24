import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Stock } from '../types';
import { COLORS, SPACING, FONT_SIZES } from '../constants/theme';

interface StockItemProps {
  stock: Stock;
  onPress: () => void;
}

export const StockItem: React.FC<StockItemProps> = ({ stock, onPress }) => {
  const isUp = stock.change >= 0;

  return (
    <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.leftInfo}>
        <Text style={styles.name}>{stock.name}</Text>
        <Text style={styles.code}>{stock.code}</Text>
      </View>
      <View style={styles.rightInfo}>
        <Text style={styles.price}>{stock.price.toFixed(2)}</Text>
        <Text style={[styles.change, { color: isUp ? COLORS.up : COLORS.down }]}>
          {isUp ? '+' : ''}{stock.change.toFixed(2)} ({isUp ? '+' : ''}{stock.changePercent.toFixed(2)}%)
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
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
  price: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  change: {
    fontSize: FONT_SIZES.sm,
    marginTop: 2,
  },
});
