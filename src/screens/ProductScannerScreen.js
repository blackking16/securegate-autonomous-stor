import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Camera, CameraView } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';

import { colors, radius, spacing } from '../theme';
import { getDemoBarcodes } from '../services/commerceService';

export default function ProductScannerScreen({ navigation }) {
  const [permission, requestPermission] = Camera.useCameraPermissions();
  const [loading, setLoading] = useState(false);
  const demoBarcodes = getDemoBarcodes();

  const completeScan = (barcode) => {
    navigation.navigate('Main', {
      screen: 'Store',
      params: {
        scannedBarcode: barcode,
        scannedAt: Date.now(),
      },
    });
    navigation.goBack();
  };

  const handleBarCodeScanned = ({ data }) => {
    if (loading) return;
    setLoading(true);
    completeScan(data);
  };

  if (!permission) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.screen}>
        <View style={styles.center}>
          <Ionicons name="camera-outline" size={64} color={colors.muted} />
          <Text style={styles.title}>Kamera izni gerekli</Text>
          <Text style={styles.subtitle}>Barkod okumak icin kamera erisimine izin ver.</Text>
          <TouchableOpacity style={styles.primaryBtn} onPress={requestPermission}>
            <Text style={styles.primaryText}>Izin Ver</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <CameraView
        style={StyleSheet.absoluteFillObject}
        facing="back"
        barcodeScannerSettings={{ barcodeTypes: ['ean13', 'ean8', 'code128', 'code39', 'upc_a', 'upc_e'] }}
        onBarcodeScanned={handleBarCodeScanned}
      />

      <View style={styles.overlay}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color={colors.text} />
        </TouchableOpacity>

        <View style={styles.frameWrap}>
          <View style={styles.frame} />
          <Text style={styles.frameText}>Urun barkodunu cerceveye getir</Text>
        </View>

        <View style={styles.panel}>
          <Text style={styles.panelTitle}>Demo Barkodlar</Text>
          <Text style={styles.panelSub}>Kamera kullanmak istemezsen asagidaki demo urunlerden birini ekleyebilirsin.</Text>
          {demoBarcodes.map((item) => (
            <TouchableOpacity key={item.barcode} style={styles.demoBtn} onPress={() => completeScan(item.barcode)}>
              <Text style={styles.demoName}>{item.name}</Text>
              <Text style={styles.demoCode}>{item.barcode}</Text>
            </TouchableOpacity>
          ))}
          <TouchableOpacity
            style={[styles.demoBtn, styles.cancelBtn]}
            onPress={() => Alert.alert('Bilgi', 'Magaza ekranina donmek icin geri butonunu kullanabilirsin.')}
          >
            <Text style={styles.demoName}>Tarama yardimi</Text>
            <Text style={styles.demoCode}>Demo modunda urunler otomatik eslestirilir.</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#000' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl, backgroundColor: colors.bg },
  title: { color: colors.text, fontSize: 22, fontWeight: '800', marginTop: 18, marginBottom: 8 },
  subtitle: { color: colors.muted, fontSize: 13, textAlign: 'center', marginBottom: spacing.lg },
  primaryBtn: { backgroundColor: colors.accent, borderRadius: radius.md, paddingHorizontal: 24, paddingVertical: 14 },
  primaryText: { color: colors.bg, fontWeight: '700' },
  overlay: { flex: 1, justifyContent: 'space-between', padding: spacing.xl, backgroundColor: 'rgba(0,0,0,0.35)' },
  backBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: 'rgba(10,13,20,0.75)', alignItems: 'center', justifyContent: 'center',
  },
  frameWrap: { alignItems: 'center' },
  frame: {
    width: 220,
    height: 220,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: colors.accent,
    backgroundColor: 'transparent',
  },
  frameText: { color: colors.text, marginTop: 16, fontSize: 14, fontWeight: '600' },
  panel: {
    backgroundColor: 'rgba(10,13,20,0.92)',
    borderRadius: radius.xl,
    padding: spacing.lg,
    borderWidth: 0.5,
    borderColor: colors.border,
  },
  panelTitle: { color: colors.text, fontSize: 18, fontWeight: '800', marginBottom: 6 },
  panelSub: { color: colors.muted, fontSize: 12, lineHeight: 18, marginBottom: spacing.md },
  demoBtn: {
    backgroundColor: colors.surface2,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: 10,
  },
  cancelBtn: { marginBottom: 0 },
  demoName: { color: colors.text, fontSize: 14, fontWeight: '700' },
  demoCode: { color: colors.muted, fontSize: 12, marginTop: 4 },
});
