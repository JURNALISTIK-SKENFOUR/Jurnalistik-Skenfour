import { auth, db, COLLECTIONS } from "./firebase.js";
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";

function normalizeUserProfile(uid, email, rawData) {
  const rawRole = rawData?.role ?? rawData?.Role ?? "anggota";
  return {
    ...rawData,
    uid,
    email,
    role: String(rawRole).toLowerCase(),
  };
}

export async function loginUser(email, password) {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  const uid = cred?.user?.uid || auth.currentUser?.uid;
  if (!db || !uid) {
    throw new Error("Instans Firestore atau UID akun belum siap.");
  }
  const snap = await getDoc(doc(db, COLLECTIONS.users, uid));
  if (!snap.exists()) {
    throw new Error("Role akun belum terdaftar pada koleksi users di Firestore.");
  }
  return normalizeUserProfile(uid, cred.user.email, snap.data());
}

export async function logoutUser() {
  await signOut(auth);
}

export function observeAuth(callback) {
  return onAuthStateChanged(auth, async (user) => {
    const uid = user?.uid || auth.currentUser?.uid;
    if (!db || !uid) {
      callback(null);
      return;
    }
    const snap = await getDoc(doc(db, COLLECTIONS.users, uid));
    callback(snap.exists() ? normalizeUserProfile(uid, user.email, snap.data()) : null);
  });
}
