import React, { useState, useCallback } from 'react';
import { View, FlatList, StyleSheet, RefreshControl } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useStock } from '../context/StockContext';
import { StockItem } from '../components';
import { Stock } from '../types';
import { COLORS, SPACING } from '../constants/theme';

type RootStackParamList = {
  StockDetail: { stockCode: string };
};

export const MarketScreen: React.FC = () => {
  const { state, refreshPrices } = useStock();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    refreshPrices();
    setTimeout(() => setRefreshing(false), 500);
  }, [refreshPrices]);

  const handleStockPress = (stock: Stock) => {
    navigation.navigate('StockDetail', { stockCode: stock.code });
  };

  const renderItem = ({ item }: { item: Stock }) => (
    <StockItem stock={item} onPress={() => handleStockPress(item)} />
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={state.stocks}
        renderItem={renderItem}
        keyExtractor={item => item.code}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[COLORS.primary]}
            tintColor={COLORS.primary}
          />
        }
        contentContainerStyle={styles.list}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  list: {
    paddingBottom: SPACING.md,
  },
});
