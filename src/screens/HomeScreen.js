import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { collection, onSnapshot, query, where } from 'firebase/firestore';

import { db } from '../services/firebase';
import { useAuth } from '../hooks/useAuth';
import { colors, spacing, radius } from '../theme';
import { DEMO_QR_PAYLOAD, getDemoStoreInfo } from '../services/commerceService';

export default function HomeScreen({ navigation }) {
  const { user, profile } = useAuth();
  const [logs, setLogs] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (!user) return undefined;

    const q = query(
      collection(db, 'accessLogs'),
      where('userId', '==', user.uid)
    );

    const unsub = onSnapshot(
      q,
      (snap) => {
        const nextLogs = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => {
            const aTime = a.timestamp?.seconds ?? 0;
            const bTime = b.timestamp?.seconds ?? 0;
            return bTime - aTime;
          })
          .slice(0, 10);

        setLogs(nextLogs);
      },
      () => setLogs([])
    );

    return unsub;
  }, [user]);

  const store = getDemoStoreInfo();

  const formatTime = (ts) => {
    if (!ts) return '--:--';
    return ts.toDate().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (ts) => {
    if (!ts) return '';
    return ts.toDate().toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' });
  };

  const initials = user?.displayName?.split(' ').map((w) => w[0]).join('').toUpperCase() || '??';

  return (
    <LinearGradient colors={['#0A0D14', '#111520']} style={styles.gradient}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} tintColor={colors.accent} />}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Merhaba,</Text>
            <Text style={styles.name}>{user?.displayName}</Text>
          </View>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
        </View>

        <View style={styles.hero}>
          <Text style={styles.heroEyebrow}>TEST AKISI HAZIR</Text>
          <Text style={styles.heroTitle}>Telefon dogrulama, magaza gezme, barkod okutma ve test odemesi tek akista.</Text>
          <Text style={styles.heroSub}>Profilindeki telefon numarasi dogrulanmis kabul edilir. QR demo kapisi icin ornek yuk hazirlandi.</Text>
          <View style={styles.heroActions}>
            <QuickAction label="Magazayi Ac" icon="basket-outline" onPress={() => navigation.navigate('Store')} />
            <QuickAction label="Siparisler" icon="receipt-outline" onPress={() => navigation.navigate('Orders')} />
          </View>
        </View>

        <View style={styles.statRow}>
          <StatCard icon="call-outline" label="Telefon" value={profile?.phoneVerified ? 'Onayli' : 'Bekliyor'} color={colors.accent} />
          <StatCard icon="business-outline" label="Magaza" value={store.status === 'open' ? 'Acik' : 'Kapali'} color={colors.accent3} />
        </View>

        <TouchableOpacity
          style={styles.qrBtn}
          onPress={() => navigation.navigate('QRScanner')}
          activeOpacity={0.85}
        >
          <LinearGradient colors={[colors.accent, '#2FA8A0']} style={styles.qrBtnInner} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
            <Ionicons name="qr-code-outline" size={24} color={colors.bg} />
            <Text style={styles.qrBtnText}>QR ile demo kapi ac</Text>
            <Ionicons name="chevron-forward" size={20} color={colors.bg} />
          </LinearGradient>
        </TouchableOpacity>

        <View style={styles.storeCard}>
          <Text style={styles.sectionTitle}>Demo Magaza</Text>
          <Text style={styles.storeName}>{store.name}</Text>
          <Text style={styles.storeMeta}>{store.address}</Text>
          <Text style={styles.storeMeta}>Saatler: {store.openHours}</Text>
          <Text style={styles.storeMeta}>QR test payload: {DEMO_QR_PAYLOAD}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Son Erisimler</Text>
          {logs.length === 0 && (
            <View style={styles.emptyBox}>
              <Ionicons name="time-outline" size={32} color={colors.muted} />
              <Text style={styles.emptyText}>Henuz giris kaydi yok</Text>
            </View>
          )}
          {logs.map((log) => (
            <View key={log.id} style={styles.logItem}>
              <View style={[styles.logDot, { backgroundColor: log.action === 'unlocked' ? colors.accent : colors.danger }]} />
              <View style={{ flex: 1 }}>
                <Text style={styles.logDoor}>{log.doorName || 'Bilinmeyen Kapi'}</Text>
                <Text style={styles.logDetail}>
                  {log.action === 'unlocked' ? 'Giris saglandi' : (log.reason || 'Reddedildi')}
                </Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={styles.logTime}>{formatTime(log.timestamp)}</Text>
                <Text style={styles.logDate}>{formatDate(log.timestamp)}</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

function QuickAction({ label, icon, onPress }) {
  return (
    <TouchableOpacity style={styles.actionChip} onPress={onPress}>
      <Ionicons name={icon} size={16} color={colors.bg} />
      <Text style={styles.actionText}>{label}</Text>
    </TouchableOpacity>
  );
}

function StatCard({ icon, label, value, color }) {
  return (
    <View style={styles.statCard}>
      <Ionicons name={icon} size={20} color={color} />
      <Text style={[styles.statNum, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  scroll: { padding: spacing.xl, paddingTop: 60, paddingBottom: 100 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.xl },
  greeting: { color: colors.muted, fontSize: 14 },
  name: { color: colors.text, fontSize: 22, fontWeight: '800', marginTop: 2 },
  avatar: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { color: colors.bg, fontWeight: '800', fontSize: 15 },
  hero: {
    backgroundColor: colors.surface2,
    borderRadius: radius.xl,
    padding: spacing.xl,
    borderWidth: 0.5,
    borderColor: colors.border,
    marginBottom: spacing.lg,
  },
  heroEyebrow: { color: colors.accent3, fontSize: 11, letterSpacing: 2, marginBottom: 10 },
  heroTitle: { color: colors.text, fontSize: 24, fontWeight: '800', lineHeight: 30, marginBottom: 10 },
  heroSub: { color: colors.muted, fontSize: 13, lineHeight: 20, marginBottom: spacing.lg },
  heroActions: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
  actionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.accent,
    borderRadius: radius.full,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  actionText: { color: colors.bg, fontSize: 12, fontWeight: '700' },
  statRow: { flexDirection: 'row', gap: 12, marginBottom: spacing.lg },
  statCard: {
    flex: 1, backgroundColor: colors.surface2,
    borderRadius: radius.lg, padding: spacing.lg,
    borderWidth: 0.5, borderColor: colors.border, alignItems: 'center', gap: 4,
  },
  statNum: { fontSize: 22, fontWeight: '800', textAlign: 'center' },
  statLabel: { color: colors.muted, fontSize: 10, textTransform: 'uppercase', letterSpacing: 1, textAlign: 'center' },
  qrBtn: { borderRadius: radius.lg, overflow: 'hidden', marginBottom: spacing.lg },
  qrBtnInner: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: spacing.xl, paddingVertical: spacing.lg, gap: 12,
  },
  qrBtnText: { flex: 1, color: colors.bg, fontSize: 16, fontWeight: '700' },
  storeCard: {
    backgroundColor: 'rgba(255,230,109,0.08)',
    borderColor: 'rgba(255,230,109,0.3)',
    borderWidth: 0.5,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.xl,
  },
  storeName: { color: colors.text, fontSize: 18, fontWeight: '700', marginBottom: 6 },
  storeMeta: { color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: 2 },
  section: {},
  sectionTitle: { color: colors.text, fontSize: 16, fontWeight: '700', marginBottom: spacing.md },
  emptyBox: { alignItems: 'center', padding: 40, gap: 10 },
  emptyText: { color: colors.muted, fontSize: 13 },
  logItem: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingVertical: 12, borderBottomWidth: 0.5, borderColor: 'rgba(78,205,196,0.08)',
  },
  logDot: { width: 8, height: 8, borderRadius: 4 },
  logDoor: { color: colors.text, fontSize: 14, fontWeight: '500' },
  logDetail: { color: colors.muted, fontSize: 11, marginTop: 2 },
  logTime: { color: colors.text, fontSize: 13, fontWeight: '500' },
  logDate: { color: colors.muted, fontSize: 10, marginTop: 2 },
});
