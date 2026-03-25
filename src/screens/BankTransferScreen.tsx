import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { useStock } from '../context/StockContext';
import { COLORS, SPACING, FONT_SIZES } from '../constants/theme';

export const BankTransferScreen: React.FC = () => {
  const { state, bankTransfer } = useStock();
  const [amount, setAmount] = useState('');
  const [password, setPassword] = useState('');
  const [bankCardLast4, setBankCardLast4] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleTransfer = async () => {
    if (!amount || !password || !bankCardLast4) {
      Alert.alert('提示', '请填写完整信息');
      return;
    }

    const amountNum = parseFloat(amount);
    if (isNaN(amountNum) || amountNum <= 0) {
      Alert.alert('提示', '请输入有效的金额');
      return;
    }

    if (password.length !== 6) {
      Alert.alert('提示', '密码必须为6位数字');
      return;
    }

    if (bankCardLast4.length !== 4) {
      Alert.alert('提示', '银行卡尾号必须为4位数字');
      return;
    }

    setIsProcessing(true);

    const success = await bankTransfer(amountNum, password, bankCardLast4);

    setIsProcessing(false);

    if (success) {
      Alert.alert('成功', `转账成功！已转入 ${amountNum.toFixed(2)} 元`, [
        { text: '确定', onPress: () => {
          setAmount('');
          setPassword('');
          setBankCardLast4('');
        }}
      ]);
    } else {
      Alert.alert('失败', '转账失败，请检查密码和银行卡尾号是否正确');
    }
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>银证转账</Text>
        <Text style={styles.headerSubtitle}>从银行卡转入资金到证券账户</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>当前可用资金</Text>
          <Text style={styles.balanceAmount}>
            ¥{state.account.availableCash.toFixed(2)}
          </Text>
        </View>

        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>转账金额</Text>
            <TextInput
              style={styles.input}
              placeholder="请输入转账金额"
              value={amount}
              onChangeText={setAmount}
              keyboardType="decimal-pad"
              placeholderTextColor={COLORS.textTertiary}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>交易密码</Text>
            <TextInput
              style={styles.input}
              placeholder="请输入6位交易密码"
              value={password}
              onChangeText={setPassword}
              keyboardType="number-pad"
              secureTextEntry
              maxLength={6}
              placeholderTextColor={COLORS.textTertiary}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>银行卡尾号</Text>
            <TextInput
              style={styles.input}
              placeholder="请输入银行卡尾号（4位）"
              value={bankCardLast4}
              onChangeText={setBankCardLast4}
              keyboardType="number-pad"
              maxLength={4}
              placeholderTextColor={COLORS.textTertiary}
            />
          </View>

          <TouchableOpacity
            style={[styles.submitButton, isProcessing && styles.submitButtonDisabled]}
            onPress={handleTransfer}
            disabled={isProcessing}
          >
            <Text style={styles.submitButtonText}>
              {isProcessing ? '处理中...' : '确认转账'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.historySection}>
          <Text style={styles.historyTitle}>转账记录</Text>
          {state.bankTransfers.length > 0 ? (
            state.bankTransfers.map((transfer) => (
              <View key={transfer.id} style={styles.historyItem}>
                <View style={styles.historyLeft}>
                  <Text style={styles.historyType}>
                    {transfer.type === 'deposit' ? '银转证' : '证转银'}
                  </Text>
                  <Text style={styles.historyCard}>
                    尾号 {transfer.bankCardLast4}
                  </Text>
                  <Text style={styles.historyTime}>
                    {formatDate(transfer.timestamp)}
                  </Text>
                </View>
                <Text style={[
                  styles.historyAmount,
                  { color: transfer.type === 'deposit' ? COLORS.up : COLORS.down }
                ]}>
                  {transfer.type === 'deposit' ? '+' : '-'}{transfer.amount.toFixed(2)}
                </Text>
              </View>
            ))
          ) : (
            <Text style={styles.emptyHistory}>暂无转账记录</Text>
          )}
        </View>
      </View>
    </ScrollView>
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
  content: {
    padding: SPACING.md,
  },
  balanceCard: {
    backgroundColor: COLORS.white,
    padding: SPACING.lg,
    borderRadius: 12,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  balanceLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textTertiary,
    marginBottom: SPACING.xs,
  },
  balanceAmount: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: '700',
    color: COLORS.up,
  },
  form: {
    backgroundColor: COLORS.white,
    padding: SPACING.lg,
    borderRadius: 12,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  inputGroup: {
    marginBottom: SPACING.md,
  },
  label: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
    marginBottom: SPACING.xs,
    fontWeight: '500',
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    padding: SPACING.md,
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    backgroundColor: COLORS.background,
  },
  submitButton: {
    backgroundColor: COLORS.up,
    padding: SPACING.md,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: SPACING.sm,
  },
  submitButtonDisabled: {
    backgroundColor: COLORS.textTertiary,
  },
  submitButtonText: {
    color: COLORS.white,
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
  },
  historySection: {
    backgroundColor: COLORS.white,
    padding: SPACING.lg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  historyTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  historyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  historyLeft: {
    flex: 1,
  },
  historyType: {
    fontSize: FONT_SIZES.md,
    fontWeight: '500',
    color: COLORS.text,
  },
  historyCard: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textTertiary,
    marginTop: 2,
  },
  historyTime: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textTertiary,
    marginTop: 2,
  },
  historyAmount: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
  },
  emptyHistory: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textTertiary,
    textAlign: 'center',
    paddingVertical: SPACING.lg,
  },
});