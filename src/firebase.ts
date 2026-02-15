// src/firebase.ts
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth"; // ← add this

const firebaseConfig = {
  apiKey: "AIzaSyCjbQhSbp1d-bkhWNno9kk83dTYrKp47AI",
  authDomain: "future-fs-02-e1b0e.firebaseapp.com",
  projectId: "future-fs-02-e1b0e",
  storageBucket: "future-fs-02-e1b0e.appspot.com",
  messagingSenderId: "506679953068",
  appId: "1:506679953068:web:8f7aa1d4a831538f39c109"
};

const app = initializeApp(firebaseConfig);

// Firestore export
export const db = getFirestore(app);

// Auth export
export const auth = getAuth(app); // ← this is required for login/signup
