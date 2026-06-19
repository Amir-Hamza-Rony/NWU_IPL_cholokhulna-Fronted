import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDuEszrJtlqDVCjQbsY27IzAwjebD4yxNQ",
  authDomain: "cholokhulna.firebaseapp.com",
  projectId: "cholokhulna",
  storageBucket: "cholokhulna.firebasestorage.app",
  messagingSenderId: "896374092821",
  appId: "1:896374092821:web:03f4683a9ac7b698c38a1c",
  measurementId: "G-JBCKH32B3X"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;