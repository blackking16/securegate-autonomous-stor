import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, Alert, ActivityIndicator, KeyboardAvoidingView, Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

import { loginUser } from '../services/authService';
import { colors, spacing, radius } from '../theme';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) return Alert.alert('Hata', 'E-posta ve sifreyi gir.');

    try {
      setLoading(true);
      await loginUser({ email, password });
    } catch (e) {
      Alert.alert('Giris Basarisiz', 'E-posta veya sifre hatali.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient colors={['#0A0D14', '#111520']} style={styles.gradient}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.kav}>
        <View style={styles.container}>
          <View style={styles.logoWrap}>
            <View style={styles.logoBox}>
              <Ionicons name="shield-checkmark" size={28} color={colors.bg} />
            </View>
            <Text style={styles.logoText}>SecureGate</Text>
            <Text style={styles.logoSub}>OTONOM MAGAZA TEST MODU</Text>
          </View>

          <Text style={styles.title}>Hos Geldin</Text>
          <Text style={styles.subtitle}>Telefon dogrulamasi testte otomatik onayli kabul edilir.</Text>

          <View style={styles.infoBox}>
            <Ionicons name="information-circle-outline" size={18} color={colors.accent} />
            <Text style={styles.infoText}>Giris yaptiktan sonra urunleri gorebilir, barkod okutabilir ve test odemesi yapabilirsin.</Text>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>E-posta</Text>
            <View style={styles.inputRow}>
              <Ionicons name="mail-outline" size={16} color={colors.muted} style={{ marginRight: 8 }} />
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="demo@securegate.com"
                placeholderTextColor={colors.muted}
                keyboardType="email-address"
                autoCapitalize="none"
                selectionColor={colors.accent}
              />
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Sifre</Text>
            <View style={styles.inputRow}>
              <Ionicons name="lock-closed-outline" size={16} color={colors.muted} style={{ marginRight: 8 }} />
              <TextInput
                style={styles.input}
                value={password}
                onChangeText={setPassword}
                placeholder="••••••••"
                placeholderTextColor={colors.muted}
                secureTextEntry={!showPass}
                selectionColor={colors.accent}
              />
              <TouchableOpacity onPress={() => setShowPass(!showPass)}>
                <Ionicons name={showPass ? 'eye-off-outline' : 'eye-outline'} size={18} color={colors.muted} />
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity style={styles.btn} onPress={handleLogin} disabled={loading}>
            {loading ? <ActivityIndicator color={colors.bg} /> : <Text style={styles.btnText}>Giris Yap</Text>}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate('Register')} style={styles.link}>
            <Text style={styles.linkText}>
              Hesabin yok mu? <Text style={{ color: colors.accent }}>Kayit Ol</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  kav: { flex: 1 },
  container: { flex: 1, padding: spacing.xl, justifyContent: 'center' },
  logoWrap: { alignItems: 'center', marginBottom: 36 },
  logoBox: {
    width: 56, height: 56, borderRadius: 16,
    backgroundColor: colors.accent,
    alignItems: 'center', justifyContent: 'center', marginBottom: 10,
  },
  logoText: { color: colors.text, fontSize: 22, fontWeight: '800', letterSpacing: -0.5 },
  logoSub: { color: colors.muted, fontSize: 10, letterSpacing: 2.5, marginTop: 2 },
  title: { color: colors.text, fontSize: 28, fontWeight: '800', marginBottom: 6 },
  subtitle: { color: colors.muted, fontSize: 13, marginBottom: spacing.lg },
  infoBox: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: 'rgba(78,205,196,0.08)',
    borderWidth: 0.5,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.xl,
  },
  infoText: { flex: 1, color: colors.text, fontSize: 12, lineHeight: 18 },
  field: { marginBottom: spacing.md },
  label: { color: colors.muted, fontSize: 10, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 6 },
  inputRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: colors.surface2,
    borderWidth: 0.5, borderColor: colors.border,
    borderRadius: radius.md, paddingHorizontal: 14, height: 48,
  },
  input: { flex: 1, color: colors.text, fontSize: 14 },
  btn: {
    backgroundColor: colors.accent, borderRadius: radius.md,
    height: 52, alignItems: 'center', justifyContent: 'center', marginTop: spacing.lg,
  },
  btnText: { color: colors.bg, fontSize: 15, fontWeight: '700', letterSpacing: 0.5 },
  link: { alignItems: 'center', marginTop: spacing.lg },
  linkText: { color: colors.muted, fontSize: 13 },
});
