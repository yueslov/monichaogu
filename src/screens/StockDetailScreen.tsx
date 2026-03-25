import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRoute, RouteProp, useNavigation } from '@react-navigation/native';
import { useStock } from '../context/StockContext';
import { PriceChart, OrderBook } from '../components';
import { COLORS, SPACING, FONT_SIZES } from '../constants/theme';

type RouteParams = {
  StockDetail: { stockCode: string };
};

export const StockDetailScreen: React.FC = () => {
  const route = useRoute<RouteProp<RouteParams, 'StockDetail'>>();
  const navigation = useNavigation();
  const { state, buyStock, sellStock, addToWatchlist, removeFromWatchlist } = useStock();

  const stock = state.stocks.find(s => s.code === route.params.stockCode);
  const position = state.positions.find(p => p.stockCode === route.params.stockCode);
  const isInWatchlist = state.watchlist.some(w => w.stockCode === route.params.stockCode);

  const [tradeType, setTradeType] = useState<'buy' | 'sell'>('buy');
  const [orderType, setOrderType] = useState<'limit' | 'market'>('limit');
  const [quantity, setQuantity] = useState('');
  const [price, setPrice] = useState(stock?.price.toString() || '');

  if (!stock) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>股票不存在</Text>
      </View>
    );
  }

  const handleTrade = async () => {
    const qty = parseInt(quantity, 10);
    if (isNaN(qty) || qty <= 0) {
      Alert.alert('提示', '请输入有效的数量');
      return;
    }

    let tradePrice = stock.price;
    if (orderType === 'limit') {
      const limitPrice = parseFloat(price);
      if (isNaN(limitPrice) || limitPrice <= 0) {
        Alert.alert('提示', '请输入有效的限价');
        return;
      }
      tradePrice = limitPrice;
    }

    const total = qty * tradePrice;

    if (tradeType === 'buy') {
      if (total > state.account.availableCash) {
        Alert.alert('提示', '可用资金不足');
        return;
      }
      const success = await buyStock(stock.code, qty, tradePrice);
      if (success) {
        Alert.alert('提示', '买入成功', [
          { text: '确定', onPress: () => navigation.goBack() },
        ]);
      }
    } else {
      if (!position || position.quantity < qty) {
        Alert.alert('提示', '持仓数量不足');
        return;
      }
      const success = await sellStock(stock.code, qty, tradePrice);
      if (success) {
        Alert.alert('提示', '卖出成功', [
          { text: '确定', onPress: () => navigation.goBack() },
        ]);
      }
    }
  };

  const handleWatchlistToggle = () => {
    if (isInWatchlist) {
      removeFromWatchlist(stock.code);
    } else {
      addToWatchlist(stock.code);
    }
  };

  const maxBuyQty = Math.floor(state.account.availableCash / stock.price);
  const maxSellQty = position ? position.quantity : 0;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView style={styles.scrollView}>
        <PriceChart stock={stock} />
        <OrderBook stock={stock} />

        <View style={styles.infoSection}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>股票代码</Text>
            <Text style={styles.infoValue}>{stock.code}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>涨跌</Text>
            <Text style={[styles.infoValue, { color: stock.change >= 0 ? COLORS.up : COLORS.down }]}>
              {stock.change >= 0 ? '+' : ''}{stock.change.toFixed(2)}
            </Text>
          </View>
        </View>

        {position && (
          <View style={styles.positionSection}>
            <Text style={styles.sectionTitle}>持仓信息</Text>
            <View style={styles.positionInfo}>
              <View style={styles.positionItem}>
                <Text style={styles.positionLabel}>持股数量</Text>
                <Text style={styles.positionValue}>{position.quantity}</Text>
              </View>
              <View style={styles.positionItem}>
                <Text style={styles.positionLabel}>成本价</Text>
                <Text style={styles.positionValue}>{position.avgCost.toFixed(2)}</Text>
              </View>
              <View style={styles.positionItem}>
                <Text style={styles.positionLabel}>盈亏</Text>
                <Text
                  style={[
                    styles.positionValue,
                    {
                      color:
                        (stock.price - position.avgCost) * position.quantity >= 0
                          ? COLORS.up
                          : COLORS.down,
                    },
                  ]}
                >
                  {((stock.price - position.avgCost) * position.quantity).toFixed(2)}
                </Text>
              </View>
            </View>
          </View>
        )}

        <View style={styles.tradeSection}>
          <View style={styles.tradeTabs}>
            <TouchableOpacity
              style={[styles.tradeTab, tradeType === 'buy' && styles.tradeTabActiveBuy]}
              onPress={() => setTradeType('buy')}
            >
              <Text
                style={[
                  styles.tradeTabText,
                  tradeType === 'buy' && styles.tradeTabTextActive,
                ]}
              >
                买入
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tradeTab, tradeType === 'sell' && styles.tradeTabActiveSell]}
              onPress={() => setTradeType('sell')}
            >
              <Text
                style={[
                  styles.tradeTabText,
                  tradeType === 'sell' && styles.tradeTabTextActive,
                ]}
              >
                卖出
              </Text>
            </TouchableOpacity>
          </View>

          {/* 委托类型选择 */}
          <View style={styles.orderTypeContainer}>
            <TouchableOpacity
              style={[styles.orderTypeButton, orderType === 'limit' && styles.orderTypeButtonActive]}
              onPress={() => setOrderType('limit')}
            >
              <Text style={[styles.orderTypeText, orderType === 'limit' && styles.orderTypeTextActive]}>
                限价单
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.orderTypeButton, orderType === 'market' && styles.orderTypeButtonActive]}
              onPress={() => setOrderType('market')}
            >
              <Text style={[styles.orderTypeText, orderType === 'market' && styles.orderTypeTextActive]}>
                市价单
              </Text>
            </TouchableOpacity>
          </View>

          {/* 价格输入（限价单） */}
          {orderType === 'limit' && (
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>价格</Text>
              <TextInput
                style={styles.input}
                value={price}
                onChangeText={setPrice}
                placeholder={`当前价格: ${stock.price.toFixed(2)}`}
                keyboardType="decimal-pad"
                placeholderTextColor={COLORS.textTertiary}
              />
            </View>
          )}

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>数量 (手)</Text>
            <TextInput
              style={styles.input}
              value={quantity}
              onChangeText={setQuantity}
              placeholder={`最大${tradeType === 'buy' ? maxBuyQty : maxSellQty}`}
              keyboardType="numeric"
              placeholderTextColor={COLORS.textTertiary}
            />
            <Text style={styles.maxText}>
              可交易: {tradeType === 'buy' ? maxBuyQty : maxSellQty} 股
            </Text>
          </View>

          <View style={styles.totalContainer}>
            <Text style={styles.totalLabel}>预计交易金额</Text>
            <Text style={styles.totalValue}>
              ¥{(parseInt(quantity || '0', 10) * (orderType === 'limit' ? parseFloat(price) || stock.price : stock.price)).toFixed(2)}
            </Text>
          </View>

          <TouchableOpacity
            style={[
              styles.tradeButton,
              tradeType === 'buy' ? styles.buyButton : styles.sellButton,
            ]}
            onPress={handleTrade}
          >
            <Text style={styles.tradeButtonText}>
              {tradeType === 'buy' ? '买入' : '卖出'} {stock.name}
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.watchlistButton}
          onPress={handleWatchlistToggle}
        >
          <Text style={styles.watchlistButtonText}>
            {isInWatchlist ? '取消自选' : '添加自选'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollView: {
    flex: 1,
  },
  errorText: {
    fontSize: FONT_SIZES.lg,
    color: COLORS.text,
    textAlign: 'center',
    marginTop: SPACING.xl,
  },
  infoSection: {
    backgroundColor: COLORS.white,
    marginHorizontal: SPACING.md,
    borderRadius: 8,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: SPACING.sm,
  },
  infoLabel: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
  },
  infoValue: {
    fontSize: FONT_SIZES.md,
    fontWeight: '500',
    color: COLORS.text,
  },
  positionSection: {
    backgroundColor: COLORS.white,
    marginHorizontal: SPACING.md,
    borderRadius: 8,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  positionInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  positionItem: {
    alignItems: 'center',
  },
  positionLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textTertiary,
  },
  positionValue: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: 4,
  },
  tradeSection: {
    backgroundColor: COLORS.white,
    marginHorizontal: SPACING.md,
    borderRadius: 8,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  tradeTabs: {
    flexDirection: 'row',
    marginBottom: SPACING.lg,
  },
  tradeTab: {
    flex: 1,
    paddingVertical: SPACING.sm,
    alignItems: 'center',
    borderRadius: 8,
    backgroundColor: COLORS.background,
    marginHorizontal: SPACING.xs,
  },
  tradeTabActiveBuy: {
    backgroundColor: COLORS.up,
  },
  tradeTabActiveSell: {
    backgroundColor: COLORS.down,
  },
  tradeTabText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  tradeTabTextActive: {
    color: COLORS.white,
  },
  orderTypeContainer: {
    flexDirection: 'row',
    marginBottom: SPACING.md,
  },
  orderTypeButton: {
    flex: 1,
    paddingVertical: SPACING.sm,
    alignItems: 'center',
    borderRadius: 8,
    backgroundColor: COLORS.background,
    marginHorizontal: SPACING.xs,
  },
  orderTypeButtonActive: {
    backgroundColor: COLORS.primary,
  },
  orderTypeText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '500',
    color: COLORS.textSecondary,
  },
  orderTypeTextActive: {
    color: COLORS.white,
  },
  inputContainer: {
    marginBottom: SPACING.md,
  },
  inputLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    padding: SPACING.md,
    fontSize: FONT_SIZES.lg,
    color: COLORS.text,
  },
  maxText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textTertiary,
    marginTop: SPACING.sm,
    textAlign: 'right',
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  totalLabel: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
  },
  totalValue: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
  },
  tradeButton: {
    paddingVertical: SPACING.md,
    borderRadius: 8,
    alignItems: 'center',
  },
  buyButton: {
    backgroundColor: COLORS.up,
  },
  sellButton: {
    backgroundColor: COLORS.down,
  },
  tradeButtonText: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.white,
  },
  watchlistButton: {
    backgroundColor: COLORS.white,
    marginHorizontal: SPACING.md,
    borderRadius: 8,
    padding: SPACING.md,
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  watchlistButtonText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.primary,
  },
});
