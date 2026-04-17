import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '../hooks/useAuth';
import { colors, radius, spacing } from '../theme';
import {
  createTestOrder,
  ensureDemoCommerceData,
  getDemoBarcodes,
  getDemoStoreInfo,
  subscribeStoreProducts,
} from '../services/commerceService';

export default function StoreScreen({ navigation, route }) {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState('');
  const [checkingOut, setCheckingOut] = useState(false);
  const [lastScannedAt, setLastScannedAt] = useState(null);

  useEffect(() => {
    let unsub;

    async function start() {
      await ensureDemoCommerceData();
      unsub = subscribeStoreProducts((items) => {
        setProducts(items);
        setLoading(false);
      });
    }

    start();

    return () => {
      if (unsub) unsub();
    };
  }, []);

  useEffect(() => {
    const scannedBarcode = route.params?.scannedBarcode;
    const scannedAt = route.params?.scannedAt;

    if (!scannedBarcode || !scannedAt || scannedAt === lastScannedAt || !products.length) {
      return;
    }

    const matched = products.find((item) => item.barcode === scannedBarcode);
    setLastScannedAt(scannedAt);

    if (!matched) {
      Alert.alert('Barkod Bulunamadi', 'Bu barkoda ait bir urun tanimli degil.');
      return;
    }

    addToCart(matched);
    Alert.alert('Sepete Eklendi', `${matched.name} sepete eklendi.`);
  }, [route.params?.scannedBarcode, route.params?.scannedAt, products, lastScannedAt]);

  const store = getDemoStoreInfo();
  const demoBarcodes = getDemoBarcodes();

  const filteredProducts = useMemo(() => {
    const needle = search.trim().toLowerCase();
    if (!needle) return products;

    return products.filter((product) => (
      product.name.toLowerCase().includes(needle)
      || product.category?.toLowerCase().includes(needle)
      || product.barcode?.includes(needle)
    ));
  }, [products, search]);

  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const addToCart = (product) => {
    if ((product.stockQuantity ?? 0) < 1) {
      Alert.alert('Stok Yok', 'Bu urun gecici olarak stokta yok.');
      return;
    }

    setCart((current) => {
      const found = current.find((item) => item.id === product.id);
      if (!found) {
        return [...current, { ...product, quantity: 1 }];
      }

      if (found.quantity >= (product.stockQuantity ?? 0)) {
        Alert.alert('Stok Limiti', 'Sepetteki adet mevcut stogu asti.');
        return current;
      }

      return current.map((item) => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
    });
  };

  const updateQuantity = (productId, delta) => {
    setCart((current) => current
      .map((item) => item.id === productId ? { ...item, quantity: item.quantity + delta } : item)
      .filter((item) => item.quantity > 0));
  };

  const handleCheckout = async () => {
    if (!cart.length) {
      return Alert.alert('Sepet Bos', 'Odeme yapmak icin once urun ekleyin.');
    }

    try {
      setCheckingOut(true);
      const result = await createTestOrder({ user, items: cart });
      setCart([]);
      Alert.alert('Odeme Basarili', `Test siparisi olusturuldu. Siparis No: ${result.orderId}`);
    } catch (error) {
      Alert.alert('Odeme Basarisiz', error.message);
    } finally {
      setCheckingOut(false);
    }
  };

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
        <Text style={styles.title}>Magaza</Text>
        <Text style={styles.subtitle}>{store.name} icindeki urunleri dukkana gelmeden gorebilirsin.</Text>

        <View style={styles.storeCard}>
          <Text style={styles.storeName}>{store.name}</Text>
          <Text style={styles.storeMeta}>{store.address}</Text>
          <Text style={styles.storeMeta}>Calisma Saatleri: {store.openHours}</Text>
          <Text style={styles.storeMeta}>Durum: {store.status === 'open' ? 'Acik' : 'Kapali'}</Text>
        </View>

        <View style={styles.searchRow}>
          <Ionicons name="search-outline" size={18} color={colors.muted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Urun, kategori veya barkod ara"
            placeholderTextColor={colors.muted}
            value={search}
            onChangeText={setSearch}
          />
        </View>

        <View style={styles.toolbar}>
          <TouchableOpacity style={styles.toolbarBtn} onPress={() => navigation.getParent()?.navigate('ProductScanner')}>
            <Ionicons name="barcode-outline" size={18} color={colors.bg} />
            <Text style={styles.toolbarText}>Barkod Oku</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.toolbarBtn, styles.toolbarGhost]}
            onPress={() => {
              const sample = demoBarcodes[0];
              const product = products.find((item) => item.barcode === sample.barcode);
              if (product) addToCart(product);
            }}
          >
            <Ionicons name="flash-outline" size={18} color={colors.accent} />
            <Text style={[styles.toolbarText, { color: colors.accent }]}>Demo Barkod Ekle</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Urunler</Text>
          <Text style={styles.sectionMeta}>{filteredProducts.length} urun</Text>
        </View>

        {filteredProducts.map((product) => (
          <View key={product.id} style={styles.productCard}>
            <View style={styles.productTop}>
              <View style={styles.productBadge}>
                <Text style={styles.productBadgeText}>{product.category}</Text>
              </View>
              <Text style={styles.stockText}>{product.stockQuantity} adet kaldi</Text>
            </View>
            <Text style={styles.productName}>{product.name}</Text>
            <Text style={styles.productMeta}>Barkod: {product.barcode}</Text>
            <View style={styles.productBottom}>
              <Text style={styles.price}>{product.price} TL</Text>
              <TouchableOpacity style={styles.addBtn} onPress={() => addToCart(product)}>
                <Ionicons name="add" size={18} color={colors.bg} />
                <Text style={styles.addBtnText}>Sepete Ekle</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}

        <View style={styles.cartCard}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Sepet</Text>
            <Text style={styles.sectionMeta}>{cart.reduce((sum, item) => sum + item.quantity, 0)} urun</Text>
          </View>
          {!cart.length && <Text style={styles.empty}>Sepet bos. Barkod okut ya da urun ekle.</Text>}
          {cart.map((item) => (
            <View key={item.id} style={styles.cartRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.cartName}>{item.name}</Text>
                <Text style={styles.cartMeta}>{item.price} TL x {item.quantity}</Text>
              </View>
              <View style={styles.qtyWrap}>
                <TouchableOpacity style={styles.qtyBtn} onPress={() => updateQuantity(item.id, -1)}>
                  <Ionicons name="remove" size={16} color={colors.text} />
                </TouchableOpacity>
                <Text style={styles.qtyText}>{item.quantity}</Text>
                <TouchableOpacity style={styles.qtyBtn} onPress={() => updateQuantity(item.id, 1)}>
                  <Ionicons name="add" size={16} color={colors.text} />
                </TouchableOpacity>
              </View>
            </View>
          ))}
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Toplam</Text>
            <Text style={styles.totalValue}>{cartTotal} TL</Text>
          </View>
          <TouchableOpacity style={styles.checkoutBtn} onPress={handleCheckout} disabled={checkingOut}>
            {checkingOut
              ? <ActivityIndicator color={colors.bg} />
              : <Text style={styles.checkoutText}>Test Kartiyla Ode</Text>}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  loader: { flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' },
  scroll: { padding: spacing.xl, paddingTop: 56, paddingBottom: 120 },
  title: { color: colors.text, fontSize: 28, fontWeight: '800', marginBottom: 6 },
  subtitle: { color: colors.muted, fontSize: 13, lineHeight: 20, marginBottom: spacing.lg },
  storeCard: {
    backgroundColor: colors.surface2,
    borderWidth: 0.5,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  storeName: { color: colors.text, fontSize: 18, fontWeight: '700', marginBottom: 6 },
  storeMeta: { color: colors.muted, fontSize: 12, marginTop: 2 },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.surface2,
    borderWidth: 0.5,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    height: 48,
    marginBottom: spacing.md,
  },
  searchInput: { flex: 1, color: colors.text },
  toolbar: { flexDirection: 'row', gap: 10, marginBottom: spacing.lg },
  toolbarBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.accent,
    borderRadius: radius.md,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  toolbarGhost: {
    backgroundColor: 'rgba(78,205,196,0.08)',
    borderWidth: 0.5,
    borderColor: colors.border,
  },
  toolbarText: { color: colors.bg, fontWeight: '700', fontSize: 13 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md },
  sectionTitle: { color: colors.text, fontSize: 16, fontWeight: '700' },
  sectionMeta: { color: colors.muted, fontSize: 12 },
  productCard: {
    backgroundColor: colors.surface2,
    borderWidth: 0.5,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  productTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  productBadge: {
    backgroundColor: 'rgba(255,230,109,0.12)',
    borderRadius: radius.full,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  productBadgeText: { color: colors.accent3, fontSize: 11, fontWeight: '700' },
  stockText: { color: colors.muted, fontSize: 11 },
  productName: { color: colors.text, fontSize: 17, fontWeight: '700', marginBottom: 6 },
  productMeta: { color: colors.muted, fontSize: 12, marginBottom: 14 },
  productBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  price: { color: colors.text, fontSize: 20, fontWeight: '800' },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.accent,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  addBtnText: { color: colors.bg, fontWeight: '700', fontSize: 12 },
  cartCard: {
    backgroundColor: '#151A27',
    borderRadius: radius.xl,
    borderWidth: 0.5,
    borderColor: colors.border,
    padding: spacing.lg,
    marginTop: spacing.lg,
  },
  empty: { color: colors.muted, fontSize: 13, lineHeight: 20 },
  cartRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 0.5,
    borderColor: 'rgba(78,205,196,0.08)',
  },
  cartName: { color: colors.text, fontSize: 14, fontWeight: '600' },
  cartMeta: { color: colors.muted, fontSize: 12, marginTop: 4 },
  qtyWrap: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  qtyBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.surface2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyText: { color: colors.text, fontWeight: '700', minWidth: 18, textAlign: 'center' },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.lg, marginBottom: spacing.md },
  totalLabel: { color: colors.muted, fontSize: 14 },
  totalValue: { color: colors.text, fontSize: 22, fontWeight: '800' },
  checkoutBtn: {
    backgroundColor: colors.accent3,
    borderRadius: radius.md,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkoutText: { color: colors.bg, fontSize: 15, fontWeight: '800' },
});
