import { db, storage, COLLECTIONS } from "./firebase.js";
import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import {
  ref,
  uploadBytes,
  getDownloadURL
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-storage.js";

export function validateFile(file, allowedTypes, maxMB = 5) {
  if (!file) return;
  if (!allowedTypes.includes(file.type)) {
    throw new Error("Tipe file tidak diizinkan.");
  }
  if (file.size > maxMB * 1024 * 1024) {
    throw new Error(`Ukuran file melebihi batas ${maxMB}MB.`);
  }
}

export async function uploadFile(file, folder) {
  const safeName = `${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
  const storageRef = ref(storage, `${folder}/${safeName}`);
  await uploadBytes(storageRef, file);
  return await getDownloadURL(storageRef);
}

export async function getCollectionDocs(colName) {
  const q = query(collection(db, colName), orderBy("createdAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function addNewsItem(data, imageFile) {
  let imageUrl = "";
  if (imageFile) {
    validateFile(imageFile, ["image/jpeg", "image/png", "image/webp"], 5);
    imageUrl = await uploadFile(imageFile, "news");
  }
  return await addDoc(collection(db, COLLECTIONS.NEWS), {
    ...data,
    imageUrl,
    createdAt: serverTimestamp()
  });
}

export async function addRecruitmentItem(data, portfolioFile) {
  let portfolioUrl = "";
  if (portfolioFile) {
    validateFile(portfolioFile, ["application/pdf", "image/jpeg", "image/png"], 10);
    portfolioUrl = await uploadFile(portfolioFile, "recruitment");
  }
  return await addDoc(collection(db, COLLECTIONS.RECRUITMENT), {
    ...data,
    portfolioUrl,
    status: "Menunggu Verifikasi",
    createdAt: serverTimestamp()
  });
}

export async function addDriveItem(data) {
  return await addDoc(collection(db, COLLECTIONS.DRIVE_LINKS), {
    ...data,
    createdAt: serverTimestamp()
  });
}

export async function updateItem(colName, id, payload) {
  await updateDoc(doc(db, colName, id), payload);
}

export async function deleteItem(colName, id) {
  await deleteDoc(doc(db, colName, id));
}
