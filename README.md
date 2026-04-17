# 🔐 SecureGate — QR Erişim Kontrol Uygulaması

React Native + Expo + Firebase ile geliştirilmiş akıllı kapı erişim sistemi.

---

## 📱 Özellikler

- **Kayıt / Giriş** — E-posta + şifre ile hesap oluşturma
- **QR ile Kapı Açma** — Kamera ile QR kod okutarak kapıları açma
- **Erişim Logları** — Her giriş/çıkış girişimi anlık olarak kaydediliyor
- **Profil & Yetki** — Hangi kapılara erişim iznin olduğunu görebilirsin
- **Firebase Auth + Firestore** — Güvenli kimlik doğrulama ve gerçek zamanlı veri

---

## 🚀 Kurulum

### 1. Gereksinimler

```bash
# Node.js (v18+) gereklidir
node --version

# Expo CLI kur
npm install -g expo-cli

# EAS CLI (build için)
npm install -g eas-cli
```

### 2. Projeyi Kur

```bash
# Klasöre gir
cd SecureGate

# Bağımlılıkları yükle
npm install
```

### 3. Firebase Kurulumu

1. [https://console.firebase.google.com](https://console.firebase.google.com) adresine git
2. **Yeni Proje** oluştur → İsim: `SecureGate`
3. **Authentication** → Oturum açma yöntemi → **E-posta/Şifre** etkinleştir
4. **Firestore Database** → Veritabanı oluştur → **Test modunda başla**
5. **Proje Ayarları** → **Uygulamanı ekle** → **Web uygulaması** seç
6. Config bilgilerini kopyala ve `src/services/firebase.js` dosyasına yapıştır:

```js
const firebaseConfig = {
  apiKey: "...",
  authDomain: "...",
  projectId: "...",
  storageBucket: "...",
  messagingSenderId: "...",
  appId: "..."
};
```

7. **Firestore Rules** sekmesine `firestore.rules` içindeki kuralları yapıştır

### 4. Firestore'a Kapı Ekle

Firebase Console → Firestore → **doors** koleksiyonuna manuel ekle:

```
Koleksiyon: doors
Döküman ID: main_entrance

{
  "name": "Ana Giriş Kapısı",
  "secretKey": "SG-2024-MAIN-001",
  "location": "Zemin Kat"
}
```

### 5. QR Kod Oluştur

QR kodun içeriği şu JSON formatında olmalı:
```json
{"doorId":"main_entrance","secretKey":"SG-2024-MAIN-001"}
```

Ücretsiz QR oluşturma: [https://www.qr-code-generator.com](https://www.qr-code-generator.com)

---

## ▶️ Çalıştırma

```bash
# Geliştirme sunucusunu başlat
npx expo start

# Telefonda test etmek için:
# 1. App Store / Play Store'dan "Expo Go" uygulamasını indir
# 2. Terminaldeki QR kodu Expo Go ile tara
```

---

## 📦 APK / IPA Build (Gerçek Uygulama)

```bash
# EAS ile build
eas build --platform android   # Android APK
eas build --platform ios       # iOS IPA (Mac gerekli)

# Ücretsiz Expo hesabı gerekir: https://expo.dev
```

---

## 📁 Proje Yapısı

```
SecureGate/
├── App.js                          # Giriş noktası
├── src/
│   ├── screens/
│   │   ├── LoginScreen.js          # Giriş ekranı
│   │   ├── RegisterScreen.js       # Kayıt ekranı
│   │   ├── HomeScreen.js           # Ana sayfa + log
│   │   ├── QRScannerScreen.js      # QR kamera ekranı
│   │   └── ProfileScreen.js        # Profil + yetkiler
│   ├── navigation/
│   │   └── AppNavigator.js         # Navigasyon yapısı
│   ├── services/
│   │   ├── firebase.js             # Firebase config
│   │   └── authService.js          # Auth + QR kapı servisi
│   ├── hooks/
│   │   └── useAuth.js              # Auth context
│   └── theme.js                    # Renkler + spacing
├── firestore.rules                 # Firestore güvenlik kuralları
└── package.json
```

---

## 🔒 Güvenlik Notları

- QR kodlar `doorId` + `secretKey` içerir
- Kullanıcının o kapıya `accessZones` yetkisi olmalı
- Her giriş girişimi (başarılı/başarısız) loglanır
- Firestore Rules ile veri erişimi sınırlandırılmıştır
