
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDTHjgHucWwvj9uoe_7mKJLEICx1t6JgxM",
  authDomain: "auxus-d8b19.firebaseapp.com",
  projectId: "auxus-d8b19",
  storageBucket: "auxus-d8b19.firebasestorage.app",
  messagingSenderId: "561194141937",
  appId: "1:561194141937:web:f87a364fa7525a2f928150"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;
