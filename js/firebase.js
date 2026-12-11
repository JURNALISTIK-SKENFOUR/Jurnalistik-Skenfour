import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js";
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js";
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";

// Ganti nilai konfigurasi di bawah sesuai Web App config pada Firebase Console > Project Settings
export const firebaseConfig = {
  apiKey: "AIzaSyB5ZhehjPJzazAAYpZXulrdKR8fej7pWRo",
  authDomain: "jurnalistik-skenfour-82664.firebaseapp.com",
  projectId: "jurnalistik-skenfour-82664",
  storageBucket: "jurnalistik-skenfour-82664.firebasestorage.app",
  messagingSenderId: "914564587200",
  appId: "1:914564587200:web:1b931b3ad77e2bd4b9d725",
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

export const COLLECTIONS = {
  users: "users",
  members: "members",
  news: "news",
  galleries: "galleries",
  photos: "photos",
  driveLinks: "drive_links",
  recruitment: "recruitment",
  schedules: "schedules",
  assignments: "assignments",
  announcements: "announcements",
};

export async function loginRedaksi(email, password) {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  const profile = await getUserProfile(cred.user.uid);
  return { user: cred.user, profile };
}

export async function logoutRedaksi() {
  await signOut(auth);
}

export function watchAuthAndRole(callback) {
  return onAuthStateChanged(auth, async (user) => {
    if (!user) {
      callback({ user: null, profile: null, role: null });
      return;
    }
    const profile = await getUserProfile(user.uid);
    const role = profile?.role || "anggota";
    callback({ user, profile, role });
  });
}

export async function getUserProfile(uid) {
  const snap = await getDoc(doc(db, COLLECTIONS.users, uid));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

export async function fetchCollectionItems(colName, maxItems = 50) {
  const q = query(collection(db, colName), limit(maxItems));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
}

export async function fetchPublishedNews(maxItems = 20) {
  const q = query(
    collection(db, COLLECTIONS.news),
    where("status", "==", "published"),
    limit(maxItems)
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
}

export async function createCollectionItem(colName, data) {
  const docRef = await addDoc(collection(db, colName), {
    ...data,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    server_timestamp: serverTimestamp(),
  });
  return docRef.id;
}

export async function upsertCollectionItem(colName, docId, data, merge = true) {
  await setDoc(
    doc(db, colName, docId),
    {
      ...data,
      updated_at: new Date().toISOString(),
    },
    { merge }
  );
  return docId;
}

export async function updateCollectionItem(colName, docId, data) {
  await updateDoc(doc(db, colName, docId), {
    ...data,
    updated_at: new Date().toISOString(),
  });
  return docId;
}

export async function deleteCollectionItem(colName, docId) {
  await deleteDoc(doc(db, colName, docId));
  return docId;
}

export { orderBy };
