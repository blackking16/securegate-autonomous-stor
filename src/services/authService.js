import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import {
  doc,
  setDoc,
  getDoc,
  collection,
  addDoc,
  serverTimestamp,
} from 'firebase/firestore';

import { auth, db } from './firebase';
import { ensureDemoCommerceData } from './commerceService';

async function ensureUserProfileDefaults(user) {
  const userRef = doc(db, 'users', user.uid);
  const snap = await getDoc(userRef);

  if (!snap.exists()) {
    await setDoc(userRef, {
      uid: user.uid,
      fullName: user.displayName || 'Demo Kullanici',
      email: user.email || '',
      phoneNumber: '',
      department: 'Operasyon',
      role: 'user',
      accessZones: ['main_entrance'],
      createdAt: serverTimestamp(),
      isVerified: true,
      phoneVerified: true,
      verificationMode: 'test-bypass',
      favoriteStoreId: 'demo_store',
    });
    return;
  }

  await setDoc(
    userRef,
    {
      accessZones: snap.data().accessZones || ['main_entrance'],
      phoneVerified: snap.data().phoneVerified ?? true,
      verificationMode: snap.data().verificationMode || 'test-bypass',
      favoriteStoreId: snap.data().favoriteStoreId || 'demo_store',
      isVerified: snap.data().isVerified ?? true,
    },
    { merge: true }
  );
}

export const registerUser = async ({
  fullName,
  email,
  password,
  department,
  phoneNumber,
}) => {
  await ensureDemoCommerceData();

  const { user } = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(user, { displayName: fullName });

  await setDoc(doc(db, 'users', user.uid), {
    uid: user.uid,
    fullName,
    email,
    phoneNumber,
    department,
    role: 'user',
    accessZones: ['main_entrance'],
    createdAt: serverTimestamp(),
    isVerified: true,
    phoneVerified: true,
    verificationMode: 'test-bypass',
    favoriteStoreId: 'demo_store',
  });

  return user;
};

export const loginUser = async ({ email, password }) => {
  await ensureDemoCommerceData();
  const { user } = await signInWithEmailAndPassword(auth, email, password);
  await ensureUserProfileDefaults(user);
  return user;
};

export const logoutUser = () => signOut(auth);

export const getUserProfile = async (uid) => {
  const snap = await getDoc(doc(db, 'users', uid));
  return snap.exists() ? snap.data() : null;
};

export const unlockDoorWithQR = async (qrData, user) => {
  try {
    await ensureDemoCommerceData();

    const parsed = JSON.parse(qrData);
    const { doorId, secretKey } = parsed;

    const doorSnap = await getDoc(doc(db, 'doors', doorId));
    if (!doorSnap.exists()) throw new Error('Kapi bulunamadi');

    const door = doorSnap.data();

    if (door.secretKey !== secretKey) throw new Error('Gecersiz QR kodu');

    const userSnap = await getDoc(doc(db, 'users', user.uid));
    const userData = userSnap.data();
    const accessZones = userData?.accessZones || [];

    if (!accessZones.includes(doorId) && userData?.role !== 'admin') {
      throw new Error('Bu kapiya erisim yetkiniz yok');
    }

    await addDoc(collection(db, 'accessLogs'), {
      userId: user.uid,
      userName: user.displayName,
      doorId,
      doorName: door.name,
      action: 'unlocked',
      timestamp: serverTimestamp(),
    });

    return { success: true, doorName: door.name };
  } catch (err) {
    await addDoc(collection(db, 'accessLogs'), {
      userId: user?.uid || 'unknown',
      userName: user?.displayName || 'Bilinmeyen',
      doorId: 'unknown',
      action: 'denied',
      reason: err.message,
      timestamp: serverTimestamp(),
    });
    throw err;
  }
};
