import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
} from 'firebase/firestore';

import { db } from './firebase';

const DEMO_STORE = {
  id: 'demo_store',
  name: 'SecureGate Market',
  address: 'Maslak Mah. Demo Cad. No:10',
  status: 'open',
  openHours: '08:00 - 23:00',
  description: 'Urunleri uygulamadan incele, barkod okut, test karti ile ode.',
};

const DEMO_DOOR = {
  id: 'main_entrance',
  name: 'Market Girisi',
  secretKey: 'securegate-demo-secret',
};

const DEMO_PRODUCTS = [
  {
    id: 'prod_sandwich',
    name: 'Tavuklu Sandvic',
    barcode: '8690504100012',
    category: 'Hazir Yemek',
    price: 95,
    stockQuantity: 18,
    unit: 'adet',
  },
  {
    id: 'prod_coffee',
    name: 'Soguk Kahve',
    barcode: '8690504100019',
    category: 'Icecek',
    price: 72,
    stockQuantity: 26,
    unit: 'adet',
  },
  {
    id: 'prod_water',
    name: 'Dogal Kaynak Suyu 500ml',
    barcode: '8690504100026',
    category: 'Icecek',
    price: 18,
    stockQuantity: 40,
    unit: 'adet',
  },
  {
    id: 'prod_salad',
    name: 'Fit Salata',
    barcode: '8690504100033',
    category: 'Hazir Yemek',
    price: 110,
    stockQuantity: 12,
    unit: 'adet',
  },
  {
    id: 'prod_bar',
    name: 'Protein Bar',
    barcode: '8690504100040',
    category: 'Atistirmalik',
    price: 45,
    stockQuantity: 30,
    unit: 'adet',
  },
];

export const DEMO_QR_PAYLOAD = JSON.stringify({
  doorId: DEMO_DOOR.id,
  secretKey: DEMO_DOOR.secretKey,
});

export async function ensureDemoCommerceData() {
  const storeRef = doc(db, 'stores', DEMO_STORE.id);
  const storeSnap = await getDoc(storeRef);
  if (!storeSnap.exists()) {
    await setDoc(storeRef, DEMO_STORE);
  }

  const doorRef = doc(db, 'doors', DEMO_DOOR.id);
  const doorSnap = await getDoc(doorRef);
  if (!doorSnap.exists()) {
    await setDoc(doorRef, DEMO_DOOR);
  }

  for (const product of DEMO_PRODUCTS) {
    const productRef = doc(db, 'products', product.id);
    const productSnap = await getDoc(productRef);
    if (!productSnap.exists()) {
      await setDoc(productRef, {
        ...product,
        storeId: DEMO_STORE.id,
        imageHint: product.category,
        createdAt: serverTimestamp(),
      });
    }
  }
}

export function subscribeStoreProducts(callback) {
  return onSnapshot(collection(db, 'products'), (snap) => {
    const products = snap.docs
      .map((item) => ({ id: item.id, ...item.data() }))
      .sort((a, b) => a.name.localeCompare(b.name, 'tr'));

    callback(products);
  });
}

export function subscribeOrdersByUser(userId, callback) {
  const ordersQuery = query(collection(db, 'orders'), where('userId', '==', userId));

  return onSnapshot(ordersQuery, (snap) => {
    const orders = snap.docs
      .map((item) => ({ id: item.id, ...item.data() }))
      .sort((a, b) => {
        const aTime = a.createdAt?.seconds ?? 0;
        const bTime = b.createdAt?.seconds ?? 0;
        return bTime - aTime;
      });

    callback(orders);
  });
}

export async function createTestOrder({ user, items }) {
  if (!items.length) {
    throw new Error('Sepetiniz bos');
  }

  const batch = writeBatch(db);
  const normalizedItems = [];
  let totalAmount = 0;

  for (const item of items) {
    const productRef = doc(db, 'products', item.id);
    const productSnap = await getDoc(productRef);

    if (!productSnap.exists()) {
      throw new Error(`${item.name} bulunamadi`);
    }

    const product = productSnap.data();
    if ((product.stockQuantity ?? 0) < item.quantity) {
      throw new Error(`${item.name} icin yeterli stok yok`);
    }

    const nextStock = (product.stockQuantity ?? 0) - item.quantity;
    totalAmount += item.price * item.quantity;
    normalizedItems.push({
      productId: item.id,
      name: item.name,
      barcode: item.barcode,
      price: item.price,
      quantity: item.quantity,
      lineTotal: item.price * item.quantity,
    });

    batch.set(
      productRef,
      {
        stockQuantity: nextStock,
        soldCount: (product.soldCount ?? 0) + item.quantity,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  }

  const orderRef = doc(collection(db, 'orders'));
  batch.set(orderRef, {
    userId: user.uid,
    userName: user.displayName || 'Misafir',
    userEmail: user.email || '',
    storeId: DEMO_STORE.id,
    storeName: DEMO_STORE.name,
    status: 'paid',
    paymentMethod: 'test-card',
    paymentLabel: 'Test karti ile odendi',
    items: normalizedItems,
    itemCount: normalizedItems.reduce((sum, item) => sum + item.quantity, 0),
    totalAmount,
    currency: 'TRY',
    createdAt: serverTimestamp(),
  });

  await batch.commit();

  return {
    orderId: orderRef.id,
    totalAmount,
  };
}

export async function getProductByBarcode(barcode) {
  const productQuery = query(collection(db, 'products'), where('barcode', '==', barcode));
  const snap = await getDocs(productQuery);

  if (snap.empty) {
    return null;
  }

  const first = snap.docs[0];
  return { id: first.id, ...first.data() };
}

export function getDemoBarcodes() {
  return DEMO_PRODUCTS.map((product) => ({
    barcode: product.barcode,
    name: product.name,
  }));
}

export function getDemoStoreInfo() {
  return DEMO_STORE;
}
