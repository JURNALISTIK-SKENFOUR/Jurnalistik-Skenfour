import { auth, db, COLLECTIONS } from "./firebase.js";
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

export async function loginUser(email, password) {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  const snap = await getDoc(doc(db, COLLECTIONS.USERS, cred.user.uid));
  if (!snap.exists()) {
    throw new Error("Role akun belum terdaftar pada koleksi users di Firestore.");
  }
  return { uid: cred.user.uid, email: cred.user.email, ...snap.data() };
}

export async function logoutUser() {
  await signOut(auth);
}

export function observeAuth(callback) {
  return onAuthStateChanged(auth, async (user) => {
    if (!user) return callback(null);
    const snap = await getDoc(doc(db, COLLECTIONS.USERS, user.uid));
    callback(snap.exists() ? { uid: user.uid, email: user.email, ...snap.data() } : null);
  });
}
