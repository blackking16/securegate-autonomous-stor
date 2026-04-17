import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '../hooks/useAuth';
import { colors, radius, spacing } from '../theme';
import { subscribeOrdersByUser } from '../services/commerceService';

export default function OrdersScreen() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return undefined;

    const unsub = subscribeOrdersByUser(user.uid, (items) => {
      setOrders(items);
      setLoading(false);
    });

    return unsub;
  }, [user]);

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  return (
    <LinearGradient colors={['#0A0D14', '#111520']} style={styles.gradient}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Gecmis Siparisler</Text>
        <Text style={styles.subtitle}>Uygulama icinden tamamladigin tum test siparisleri burada listelenir.</Text>

        {!orders.length && (
          <View style={styles.emptyBox}>
            <Ionicons name="receipt-outline" size={38} color={colors.muted} />
            <Text style={styles.emptyTitle}>Henuz siparis yok</Text>
            <Text style={styles.emptyText}>Magaza sekmesinde urun ekleyip test odemesi yaptiginda burasi dolacak.</Text>
          </View>
        )}

        {orders.map((order) => (
          <View key={order.id} style={styles.card}>
            <View style={styles.cardTop}>
              <View>
                <Text style={styles.orderNo}>Siparis #{order.id.slice(0, 6).toUpperCase()}</Text>
                <Text style={styles.orderDate}>{formatDate(order.createdAt)}</Text>
              </View>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>Odendi</Text>
              </View>
            </View>

            {order.items?.map((item) => (
              <View key={`${order.id}-${item.productId}`} style={styles.line}>
                <Text style={styles.lineName}>{item.name}</Text>
                <Text style={styles.lineMeta}>{item.quantity} x {item.price} TL</Text>
              </View>
            ))}

            <View style={styles.footer}>
              <Text style={styles.payment}>{order.paymentLabel}</Text>
              <Text style={styles.total}>{order.totalAmount} TL</Text>
            </View>
          </View>
        ))}
      </ScrollView>
    </LinearGradient>
  );
}

function formatDate(ts) {
  if (!ts) return 'Az once';
  return ts.toDate().toLocaleString('tr-TR', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  loader: { flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' },
  scroll: { padding: spacing.xl, paddingTop: 56, paddingBottom: 110 },
  title: { color: colors.text, fontSize: 28, fontWeight: '800', marginBottom: 6 },
  subtitle: { color: colors.muted, fontSize: 13, lineHeight: 20, marginBottom: spacing.xl },
  emptyBox: {
    backgroundColor: colors.surface2,
    borderRadius: radius.xl,
    borderWidth: 0.5,
    borderColor: colors.border,
    padding: spacing.xl,
    alignItems: 'center',
  },
  emptyTitle: { color: colors.text, fontSize: 18, fontWeight: '700', marginTop: 12, marginBottom: 8 },
  emptyText: { color: colors.muted, textAlign: 'center', fontSize: 13, lineHeight: 20 },
  card: {
    backgroundColor: colors.surface2,
    borderRadius: radius.xl,
    borderWidth: 0.5,
    borderColor: colors.border,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md },
  orderNo: { color: colors.text, fontSize: 16, fontWeight: '700' },
  orderDate: { color: colors.muted, fontSize: 12, marginTop: 4 },
  badge: {
    backgroundColor: 'rgba(78,205,196,0.12)',
    borderRadius: radius.full,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  badgeText: { color: colors.accent, fontSize: 11, fontWeight: '700' },
  line: { paddingVertical: 8, borderBottomWidth: 0.5, borderColor: 'rgba(78,205,196,0.08)' },
  lineName: { color: colors.text, fontSize: 14, fontWeight: '600' },
  lineMeta: { color: colors.muted, fontSize: 12, marginTop: 4 },
  footer: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.lg, alignItems: 'center' },
  payment: { color: colors.muted, fontSize: 12 },
  total: { color: colors.text, fontSize: 20, fontWeight: '800' },
});
