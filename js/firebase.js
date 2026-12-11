import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { getStorage } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-storage.js";

const firebaseConfig = {
  apiKey: "AIzaSyB5ZhehjPJzazAAYpZXulrdKR8fej7pWRo",
  authDomain: "jurnalistik-skenfour-82664.firebaseapp.com",
  projectId: "jurnalistik-skenfour-82664",
  storageBucket: "jurnalistik-skenfour-82664.firebasestorage.app",
  messagingSenderId: "914564587200",
  appId: "1:914564587200:web:1b931b3ad77e2bd4b9d725"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export const COLLECTIONS = {
  USERS: "users",
  MEMBERS: "members",
  NEWS: "news",
  GALLERIES: "galleries",
  PHOTOS: "photos",
  DRIVE_LINKS: "drive_links",
  RECRUITMENT: "recruitment",
  SCHEDULES: "schedules",
  ASSIGNMENTS: "assignments",
  ANNOUNCEMENTS: "announcements"
};
