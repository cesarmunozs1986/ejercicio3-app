import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";

// Configuracion del proyecto en Firebase
const firebaseConfig = {
  apiKey: "AIzaSyDMu9HCDJ78ZIwwIrA9iFXevwKhPkx0CIc",
  authDomain: "examen-registro.firebaseapp.com",
  projectId: "examen-registro",
  storageBucket: "examen-registro.firebasestorage.app",
  messagingSenderId: "614190726053",
  appId: "1:614190726053:web:48970c24d82b146b95c64c",
  measurementId: "G-3Y9QMV3BG2"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);
