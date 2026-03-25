import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert } from 'react-native';
import { COLORS, SPACING, FONT_SIZES } from '../constants/theme';

interface LoginScreenProps {
  onLoginSuccess: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLoginSuccess }) => {
  const [idCard, setIdCard] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const CORRECT_ID_CARD = '51343319880608541X';
  const CORRECT_PASSWORD = '229237';

  const handleLogin = () => {
    if (!idCard || !password) {
      Alert.alert('提示', '请输入身份证号和密码');
      return;
    }

    if (idCard.length !== 18) {
      Alert.alert('提示', '身份证号格式不正确');
      return;
    }

    if (password.length !== 6) {
      Alert.alert('提示', '密码必须为6位数字');
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);

      if (idCard === CORRECT_ID_CARD && password === CORRECT_PASSWORD) {
        Alert.alert('登录成功', '欢迎回到华通证券', [
          { text: '确定', onPress: onLoginSuccess }
        ]);
      } else {
        Alert.alert('登录失败', '身份证号或密码错误，请重试');
      }
    }, 1000);
  };

  return (
    <View style={styles.container}>
      <View style={styles.loginCard}>
        <View style={styles.logoContainer}>
          <Text style={styles.logoText}>华通</Text>
          <Text style={styles.logoSubtext}>证券</Text>
        </View>

        <Text style={styles.welcomeText}>欢迎登录</Text>
        <Text style={styles.subtext}>请输入您的身份证号和交易密码</Text>

        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>身份证号</Text>
            <TextInput
              style={styles.input}
              placeholder="请输入18位身份证号"
              value={idCard}
              onChangeText={setIdCard}
              maxLength={18}
              keyboardType="default"
              autoCapitalize="none"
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
              maxLength={6}
              keyboardType="number-pad"
              secureTextEntry
              placeholderTextColor={COLORS.textTertiary}
            />
          </View>

          <TouchableOpacity
            style={[styles.loginButton, isLoading && styles.loginButtonDisabled]}
            onPress={handleLogin}
            disabled={isLoading}
          >
            <Text style={styles.loginButtonText}>
              {isLoading ? '登录中...' : '登录'}
            </Text>
          </TouchableOpacity>

          <Text style={styles.hintText}>
            首次登录请使用身份证号和初始密码
          </Text>
        </View>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>华通证券</Text>
        <Text style={styles.footerSubtext}>客户服务热线: 95521</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  loginCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: SPACING.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  logoText: {
    fontSize: 48,
    fontWeight: '700',
    color: COLORS.primary,
  },
  logoSubtext: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '600',
    color: COLORS.primary,
    marginTop: -8,
  },
  welcomeText: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '600',
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: SPACING.xs,
  },
  subtext: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textTertiary,
    textAlign: 'center',
    marginBottom: SPACING.xl,
  },
  form: {
    marginTop: SPACING.lg,
  },
  inputGroup: {
    marginBottom: SPACING.lg,
  },
  label: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '500',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    padding: SPACING.md,
    fontSize: FONT_SIZES.md,
    backgroundColor: COLORS.background,
    color: COLORS.text,
  },
  loginButton: {
    backgroundColor: COLORS.primary,
    padding: SPACING.md,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: SPACING.lg,
  },
  loginButtonDisabled: {
    backgroundColor: COLORS.textTertiary,
  },
  loginButtonText: {
    color: COLORS.white,
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
  },
  hintText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textTertiary,
    textAlign: 'center',
    marginTop: SPACING.md,
  },
  footer: {
    marginTop: SPACING.xl,
    alignItems: 'center',
  },
  footerText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  footerSubtext: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textTertiary,
    marginTop: SPACING.xs,
  },
});