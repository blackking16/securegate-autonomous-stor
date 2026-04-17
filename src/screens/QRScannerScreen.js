import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Vibration,
} from 'react-native';
import { Camera, CameraView } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import { useAuth } from '../hooks/useAuth';
import { unlockDoorWithQR } from '../services/authService';
import { colors, spacing, radius } from '../theme';
import { DEMO_QR_PAYLOAD } from '../services/commerceService';

export default function QRScannerScreen() {
  const { user } = useAuth();
  const [permission, requestPermission] = Camera.useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const scanLineAnim = useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    startScanAnimation();
  }, [scanned]);

  const startScanAnimation = () => {
    if (scanned) return;

    Animated.loop(
      Animated.sequence([
        Animated.timing(scanLineAnim, { toValue: 1, duration: 2000, useNativeDriver: true }),
        Animated.timing(scanLineAnim, { toValue: 0, duration: 2000, useNativeDriver: true }),
      ])
    ).start();
  };

  const processPayload = async (payload) => {
    if (scanned || loading) return;
    setScanned(true);
    setLoading(true);
    Vibration.vibrate(100);

    try {
      const res = await unlockDoorWithQR(payload, user);
      setResult({ success: true, doorName: res.doorName });
    } catch (error) {
      setResult({ success: false, error: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleBarCodeScanned = async ({ data }) => {
    await processPayload(data);
  };

  const reset = () => {
    setScanned(false);
    setResult(null);
    startScanAnimation();
  };

  if (!permission) return <View style={styles.center}><ActivityIndicator color={colors.accent} /></View>;

  if (!permission.granted) {
    return (
      <LinearGradient colors={['#0A0D14', '#111520']} style={styles.gradient}>
        <View style={styles.center}>
          <Ionicons name="camera-outline" size={64} color={colors.muted} />
          <Text style={styles.permTitle}>Kamera izni gerekli</Text>
          <Text style={styles.permSub}>QR kod okutmak icin kamera erisimine izin ver.</Text>
          <TouchableOpacity style={styles.permBtn} onPress={requestPermission}>
            <Text style={styles.permBtnText}>Izin Ver</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.demoBtn} onPress={() => processPayload(DEMO_QR_PAYLOAD)}>
            <Text style={styles.demoBtnText}>Demo Kapiyi Ac</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    );
  }

  if (result) {
    return (
      <LinearGradient colors={['#0A0D14', '#111520']} style={styles.gradient}>
        <View style={styles.center}>
          <View style={[styles.resultIcon, { backgroundColor: result.success ? 'rgba(78,205,196,0.15)' : 'rgba(255,107,107,0.15)' }]}>
            <Ionicons
              name={result.success ? 'checkmark-circle' : 'close-circle'}
              size={72}
              color={result.success ? colors.accent : colors.danger}
            />
          </View>
          <Text style={[styles.resultTitle, { color: result.success ? colors.accent : colors.danger }]}>
            {result.success ? 'Kapi Acildi' : 'Erisim Reddedildi'}
          </Text>
          <Text style={styles.resultSub}>
            {result.success ? `${result.doorName} basariyla acildi.` : result.error}
          </Text>
          <TouchableOpacity style={styles.permBtn} onPress={reset}>
            <Text style={styles.permBtnText}>Tekrar Tara</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    );
  }

  const scanY = scanLineAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 220] });

  return (
    <View style={styles.container}>
      <CameraView
        style={StyleSheet.absoluteFillObject}
        facing="back"
        barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
        onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
      />

      <View style={styles.overlay}>
        <View style={styles.topOverlay} />
        <View style={styles.middleRow}>
          <View style={styles.sideOverlay} />
          <View style={styles.scanFrame}>
            {['tl', 'tr', 'bl', 'br'].map((corner) => (
              <View key={corner} style={[styles.corner, styles[corner]]} />
            ))}
            {loading
              ? <ActivityIndicator color={colors.accent} style={styles.loadingCenter} size="large" />
              : <Animated.View style={[styles.scanLine, { transform: [{ translateY: scanY }] }]} />}
          </View>
          <View style={styles.sideOverlay} />
        </View>
        <View style={styles.bottomOverlay}>
          <Text style={styles.hint}>QR kodu cerceve icine getir ya da demo butonunu kullan.</Text>
          <View style={styles.userBadge}>
            <Ionicons name="person-circle-outline" size={16} color={colors.accent} />
            <Text style={styles.userName}>{user?.displayName}</Text>
          </View>
          <TouchableOpacity style={styles.demoBtn} onPress={() => processPayload(DEMO_QR_PAYLOAD)}>
            <Text style={styles.demoBtnText}>Demo Kapiyi Ac</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const FRAME = 240;
const styles = StyleSheet.create({
  gradient: { flex: 1 },
  container: { flex: 1, backgroundColor: '#000' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  overlay: { flex: 1 },
  topOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)' },
  middleRow: { flexDirection: 'row', height: FRAME },
  sideOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)' },
  scanFrame: { width: FRAME, height: FRAME, overflow: 'hidden', position: 'relative' },
  bottomOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center', justifyContent: 'flex-start', paddingTop: 24, paddingHorizontal: spacing.xl,
  },
  corner: { position: 'absolute', width: 24, height: 24, borderColor: colors.accent, borderStyle: 'solid' },
  tl: { top: 0, left: 0, borderTopWidth: 3, borderLeftWidth: 3 },
  tr: { top: 0, right: 0, borderTopWidth: 3, borderRightWidth: 3 },
  bl: { bottom: 0, left: 0, borderBottomWidth: 3, borderLeftWidth: 3 },
  br: { bottom: 0, right: 0, borderBottomWidth: 3, borderRightWidth: 3 },
  scanLine: {
    position: 'absolute', left: 0, right: 0, height: 2,
    backgroundColor: colors.accent, opacity: 0.8,
  },
  loadingCenter: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  hint: { color: colors.text, fontSize: 14, opacity: 0.8, textAlign: 'center' },
  userBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    marginTop: 12, backgroundColor: colors.surface,
    paddingHorizontal: 14, paddingVertical: 7,
    borderRadius: radius.full, borderWidth: 0.5, borderColor: colors.border,
  },
  userName: { color: colors.accent, fontSize: 13 },
  permTitle: { color: colors.text, fontSize: 20, fontWeight: '700', marginTop: 20, marginBottom: 8 },
  permSub: { color: colors.muted, fontSize: 13, textAlign: 'center', lineHeight: 20, marginBottom: 24 },
  permBtn: {
    backgroundColor: colors.accent, paddingHorizontal: 32,
    paddingVertical: 14, borderRadius: radius.md, marginTop: 8,
  },
  permBtnText: { color: colors.bg, fontWeight: '700', fontSize: 15 },
  demoBtn: {
    backgroundColor: 'rgba(255,230,109,0.15)',
    borderWidth: 0.5,
    borderColor: 'rgba(255,230,109,0.4)',
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: radius.md,
    marginTop: 14,
  },
  demoBtnText: { color: colors.accent3, fontWeight: '700' },
  resultIcon: { width: 120, height: 120, borderRadius: 60, alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  resultTitle: { fontSize: 28, fontWeight: '800', marginBottom: 8 },
  resultSub: { color: colors.muted, fontSize: 14, textAlign: 'center', marginBottom: 32, lineHeight: 20 },
});
