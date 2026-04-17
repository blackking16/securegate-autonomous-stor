import React from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '../hooks/useAuth';
import { logoutUser } from '../services/authService';
import { colors, spacing, radius } from '../theme';

const ZONE_LABELS = {
  main_entrance: { label: 'Market Girisi', icon: 'business-outline' },
  server_room: { label: 'Sunucu Odasi', icon: 'hardware-chip-outline' },
  parking: { label: 'Otopark', icon: 'car-outline' },
  lab: { label: 'Laboratuvar', icon: 'flask-outline' },
};

export default function ProfileScreen() {
  const { user, profile } = useAuth();

  const initials = user?.displayName?.split(' ').map((w) => w[0]).join('').toUpperCase() || '??';

  const handleLogout = () => {
    Alert.alert('Cikis Yap', 'Hesabindan cikmak istedigine emin misin?', [
      { text: 'Iptal', style: 'cancel' },
      { text: 'Cikis Yap', style: 'destructive', onPress: logoutUser },
    ]);
  };

  return (
    <LinearGradient colors={['#0A0D14', '#111520']} style={styles.gradient}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.avatarWrap}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <Text style={styles.name}>{user?.displayName}</Text>
          <Text style={styles.email}>{user?.email}</Text>
          <View style={styles.verifiedBadge}>
            <Ionicons name="checkmark-circle" size={12} color={colors.accent} />
            <Text style={styles.verifiedText}>Telefon dogrulamasi testte onayli</Text>
          </View>
        </View>

        <View style={styles.card}>
          <InfoRow icon="call-outline" label="Telefon" value={profile?.phoneNumber || '-'} />
          <InfoRow icon="briefcase-outline" label="Departman" value={profile?.department || '-'} />
          <InfoRow icon="shield-outline" label="Rol" value={profile?.role === 'admin' ? 'Yonetici' : 'Kullanici'} />
          <InfoRow icon="basket-outline" label="Varsayilan Magaza" value="SecureGate Market" last />
        </View>

        <Text style={styles.sectionTitle}>Erisim Izinleri</Text>
        <View style={styles.card}>
          {(profile?.accessZones || []).map((zone, index) => {
            const info = ZONE_LABELS[zone] || { label: zone, icon: 'key-outline' };
            const isLast = index === (profile?.accessZones?.length ?? 1) - 1;

            return (
              <View key={zone} style={[styles.zoneRow, isLast && { borderBottomWidth: 0 }]}>
                <View style={styles.zoneIcon}>
                  <Ionicons name={info.icon} size={18} color={colors.accent} />
                </View>
                <Text style={styles.zoneName}>{info.label}</Text>
                <View style={styles.zoneBadge}>
                  <Text style={styles.zoneBadgeText}>Aktif</Text>
                </View>
              </View>
            );
          })}
        </View>

        <View style={styles.testCard}>
          <Text style={styles.testTitle}>Test modu notu</Text>
          <Text style={styles.testText}>Gercek urunde SMS kodu, odeme saglayicisi ve gercek barkod kataloglari devreye alinacak. Bu demoda tum akisi sahte onaylarla sonuna kadar gorebilirsin.</Text>
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={18} color={colors.danger} />
          <Text style={styles.logoutText}>Cikis Yap</Text>
        </TouchableOpacity>
      </ScrollView>
    </LinearGradient>
  );
}

function InfoRow({ icon, label, value, last }) {
  return (
    <View style={[styles.infoRow, last && { borderBottomWidth: 0 }]}>
      <Ionicons name={icon} size={16} color={colors.muted} style={{ marginRight: 10 }} />
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  scroll: { padding: spacing.xl, paddingTop: 60, paddingBottom: 100 },
  avatarWrap: { alignItems: 'center', marginBottom: spacing.xl },
  avatar: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center', marginBottom: 12,
  },
  avatarText: { color: colors.bg, fontWeight: '800', fontSize: 26 },
  name: { color: colors.text, fontSize: 22, fontWeight: '800' },
  email: { color: colors.muted, fontSize: 13, marginTop: 4 },
  verifiedBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: 'rgba(78,205,196,0.1)', borderWidth: 0.5, borderColor: colors.accent,
    borderRadius: radius.full, paddingHorizontal: 10, paddingVertical: 4, marginTop: 8,
  },
  verifiedText: { color: colors.accent, fontSize: 11 },
  card: {
    backgroundColor: colors.surface2, borderRadius: radius.lg,
    borderWidth: 0.5, borderColor: colors.border, marginBottom: spacing.xl, overflow: 'hidden',
  },
  infoRow: {
    flexDirection: 'row', alignItems: 'center',
    padding: spacing.md, borderBottomWidth: 0.5, borderColor: 'rgba(78,205,196,0.08)',
  },
  infoLabel: { color: colors.muted, fontSize: 13, flex: 1 },
  infoValue: { color: colors.text, fontSize: 13, fontWeight: '500' },
  sectionTitle: { color: colors.text, fontSize: 15, fontWeight: '700', marginBottom: spacing.md },
  zoneRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    padding: spacing.md, borderBottomWidth: 0.5, borderColor: 'rgba(78,205,196,0.08)',
  },
  zoneIcon: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: 'rgba(78,205,196,0.1)', alignItems: 'center', justifyContent: 'center',
  },
  zoneName: { flex: 1, color: colors.text, fontSize: 13, fontWeight: '500' },
  zoneBadge: {
    backgroundColor: 'rgba(78,205,196,0.15)', borderWidth: 0.5, borderColor: colors.accent,
    borderRadius: radius.full, paddingHorizontal: 10, paddingVertical: 3,
  },
  zoneBadgeText: { color: colors.accent, fontSize: 10 },
  testCard: {
    backgroundColor: 'rgba(255,230,109,0.08)',
    borderColor: 'rgba(255,230,109,0.3)',
    borderWidth: 0.5,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.xl,
  },
  testTitle: { color: colors.accent3, fontSize: 13, fontWeight: '700', marginBottom: 8 },
  testText: { color: colors.text, fontSize: 12, lineHeight: 19 },
  logoutBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, padding: spacing.lg,
    borderWidth: 0.5, borderColor: 'rgba(255,107,107,0.3)',
    borderRadius: radius.md, backgroundColor: 'rgba(255,107,107,0.08)',
  },
  logoutText: { color: colors.danger, fontSize: 15, fontWeight: '600' },
});
