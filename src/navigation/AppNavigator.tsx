import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text, StyleSheet } from 'react-native';
import {
  MarketScreen,
  StockDetailScreen,
  TradeScreen,
  PositionScreen,
  ProfileScreen,
  BankTransferScreen,
  AccountFlowScreen,
  ProfitHistoryScreen,
} from '../screens';
import { COLORS, FONT_SIZES } from '../constants/theme';

export type RootStackParamList = {
  Main: undefined;
  StockDetail: { stockCode: string };
  AccountFlow: undefined;
  ProfitHistory: undefined;
};

export type TabParamList = {
  Market: undefined;
  Trade: undefined;
  Position: undefined;
  BankTransfer: undefined;
  Profile: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

const TabIcon: React.FC<{ name: string; focused: boolean }> = ({ name, focused }) => (
  <View style={styles.tabIcon}>
    <Text style={[styles.tabIconText, focused && styles.tabIconTextActive]}>{name}</Text>
  </View>
);

const MainTabs: React.FC = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textTertiary,
        tabBarLabelStyle: styles.tabLabel,
        headerStyle: styles.header,
        headerTitleStyle: styles.headerTitle,
        headerTintColor: COLORS.white,
      }}
    >
      <Tab.Screen
        name="Market"
        component={MarketScreen}
        options={{
          title: '行情',
          tabBarIcon: ({ focused }) => <TabIcon name="📈" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="Trade"
        component={TradeScreen}
        options={{
          title: '交易',
          tabBarIcon: ({ focused }) => <TabIcon name="💰" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="BankTransfer"
        component={BankTransferScreen}
        options={{
          title: '转账',
          tabBarIcon: ({ focused }) => <TabIcon name="🏦" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="Position"
        component={PositionScreen}
        options={{
          title: '持仓',
          tabBarIcon: ({ focused }) => <TabIcon name="📊" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          title: '我的',
          tabBarIcon: ({ focused }) => <TabIcon name="👤" focused={focused} />,
        }}
      />
    </Tab.Navigator>
  );
};

export const AppNavigator: React.FC = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: styles.header,
          headerTitleStyle: styles.headerTitle,
          headerTintColor: COLORS.white,
          headerBackTitleVisible: false,
        }}
      >
        <Stack.Screen
          name="Main"
          component={MainTabs}
          options={{ headerShown: false }}
        />
        <Stack.Screen
        name="StockDetail"
        component={StockDetailScreen}
        options={({ route }) => ({
          title: '股票详情',
        })}
      />
      <Stack.Screen
        name="AccountFlow"
        component={AccountFlowScreen}
        options={{ title: '资金流水' }}
      />
      <Stack.Screen
        name="ProfitHistory"
        component={ProfitHistoryScreen}
        options={{ title: '历史盈亏' }}
      />
    </Stack.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 8,
    paddingBottom: 8,
    height: 60,
  },
  tabLabel: {
    fontSize: FONT_SIZES.xs,
  },
  tabIcon: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabIconText: {
    fontSize: 20,
    opacity: 0.5,
  },
  tabIconTextActive: {
    opacity: 1,
  },
  header: {
    backgroundColor: COLORS.primary,
  },
  headerTitle: {
    color: COLORS.white,
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
  },
});
