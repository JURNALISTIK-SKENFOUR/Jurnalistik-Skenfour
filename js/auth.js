import { auth, db, COLLECTIONS } from "./firebase.js";
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js";
import {
  doc,
  getDoc,
  getDocFromCache,
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";

function normalizeUserProfile(uid, email, rawData = {}) {
  const rawRole = rawData?.role ?? rawData?.Role ?? "anggota";
  return {
    ...rawData,
    uid,
    email,
    role: String(rawRole).trim().toLowerCase(),
  };
}

async function fetchUserProfileSafe(uid) {
  const ref = doc(db, COLLECTIONS.users, uid);
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      return await getDoc(ref);
    } catch {
      if (attempt === 0) {
        await new Promise((r) => setTimeout(r, 400));
      }
    }
  }
  try {
    return await getDocFromCache(ref);
  } catch {
    return null;
  }
}

export async function loginUser(email, password) {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  const uid = cred?.user?.uid || auth.currentUser?.uid;
  if (!db || !uid) {
    throw new Error("Instans Firestore atau UID akun belum siap.");
  }
  const snap = await fetchUserProfileSafe(uid);
  if (!snap || !snap.exists()) {
    return normalizeUserProfile(uid, cred.user.email, {});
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
    const snap = await fetchUserProfileSafe(uid);
    if (!snap || !snap.exists()) {
      callback(normalizeUserProfile(uid, user.email, {}));
      return;
    }
    callback(normalizeUserProfile(uid, user.email, snap.data()));
  });
}
