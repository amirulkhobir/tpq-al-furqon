import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCWdvY-ihoUuF_ZtJ4FAJuCkKqb0Mda8zU",
  authDomain: "tpq-al-furqon-576b3.firebaseapp.com",
  projectId: "tpq-al-furqon-576b3",
  storageBucket: "tpq-al-furqon-576b3.firebasestorage.app",
  messagingSenderId: "1099155732276",
  appId: "1:1099155732276:web:d195b6aba5775d73d5d761"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
