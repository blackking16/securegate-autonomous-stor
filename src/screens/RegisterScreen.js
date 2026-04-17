import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, Alert, ActivityIndicator, KeyboardAvoidingView, Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

import { registerUser } from '../services/authService';
import { colors, spacing, radius } from '../theme';

export default function RegisterScreen({ navigation }) {
  const [form, setForm] = useState({
    fullName: '',
    phoneNumber: '',
    email: '',
    password: '',
    department: '',
  });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const set = (key) => (value) => setForm((current) => ({ ...current, [key]: value }));

  const handleRegister = async () => {
    const {
      fullName,
      phoneNumber,
      email,
      password,
      department,
    } = form;

    if (!fullName || !phoneNumber || !email || !password || !department) {
      return Alert.alert('Hata', 'Tum alanlari doldurun.');
    }

    if (password.length < 6) {
      return Alert.alert('Hata', 'Sifre en az 6 karakter olmali.');
    }

    try {
      setLoading(true);
      await registerUser(form);
    } catch (e) {
      Alert.alert('Kayit Basarisiz', e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient colors={['#0A0D14', '#111520']} style={styles.gradient}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.logoWrap}>
            <View style={styles.logoBox}>
              <Ionicons name="shield-checkmark" size={28} color={colors.bg} />
            </View>
            <Text style={styles.logoText}>SecureGate</Text>
            <Text style={styles.logoSub}>TELEFON DOGRULAMA TEST MODU</Text>
          </View>

          <Text style={styles.title}>Hesap Olustur</Text>
          <Text style={styles.subtitle}>Bu demoda SMS kodu gondermiyoruz; telefon numarasi dogrulanmis kabul edilir.</Text>

          <View style={styles.notice}>
            <Ionicons name="flash-outline" size={18} color={colors.warning} />
            <Text style={styles.noticeText}>Kayit tamamlandiginda telefon numarasi profilinde onayli olarak islenir.</Text>
          </View>

          <Field label="Ad Soyad" icon="person-outline"
            value={form.fullName} onChangeText={set('fullName')}
            placeholder="Ahmet Yilmaz" />

          <Field label="Telefon" icon="call-outline"
            value={form.phoneNumber} onChangeText={set('phoneNumber')}
            placeholder="+90 555 555 55 55" keyboardType="phone-pad" />

          <Field label="E-posta" icon="mail-outline"
            value={form.email} onChangeText={set('email')}
            placeholder="ahmet@securegate.com" keyboardType="email-address"
            autoCapitalize="none" />

          <Field label="Sifre" icon="lock-closed-outline"
            value={form.password} onChangeText={set('password')}
            placeholder="En az 6 karakter"
            secureTextEntry={!showPass}
            right={(
              <TouchableOpacity onPress={() => setShowPass(!showPass)}>
                <Ionicons name={showPass ? 'eye-off-outline' : 'eye-outline'} size={18} color={colors.muted} />
              </TouchableOpacity>
            )} />

          <Field label="Departman" icon="briefcase-outline"
            value={form.department} onChangeText={set('department')}
            placeholder="Saha Operasyonlari" />

          <TouchableOpacity style={styles.btn} onPress={handleRegister} disabled={loading}>
            {loading ? <ActivityIndicator color={colors.bg} /> : <Text style={styles.btnText}>Kayit Ol</Text>}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate('Login')} style={styles.link}>
            <Text style={styles.linkText}>
              Zaten hesabin var mi? <Text style={{ color: colors.accent }}>Giris Yap</Text>
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

function Field({ label, icon, right, ...props }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.inputRow}>
        <Ionicons name={icon} size={16} color={colors.muted} style={{ marginRight: 8 }} />
        <TextInput
          style={styles.input}
          placeholderTextColor={colors.muted}
          selectionColor={colors.accent}
          {...props}
        />
        {right}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  scroll: { padding: spacing.xl, paddingTop: 56, paddingBottom: 40 },
  logoWrap: { alignItems: 'center', marginBottom: spacing.xl },
  logoBox: {
    width: 56, height: 56, borderRadius: 16,
    backgroundColor: colors.accent,
    alignItems: 'center', justifyContent: 'center', marginBottom: 10,
  },
  logoText: { color: colors.text, fontSize: 22, fontWeight: '800', letterSpacing: -0.5 },
  logoSub: { color: colors.muted, fontSize: 10, letterSpacing: 2.5, marginTop: 2 },
  title: { color: colors.text, fontSize: 26, fontWeight: '800', marginBottom: 6 },
  subtitle: { color: colors.muted, fontSize: 13, marginBottom: spacing.lg, lineHeight: 20 },
  notice: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: 'rgba(255,230,109,0.08)',
    borderWidth: 0.5,
    borderColor: 'rgba(255,230,109,0.3)',
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.xl,
  },
  noticeText: { flex: 1, color: colors.text, fontSize: 12, lineHeight: 18 },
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
