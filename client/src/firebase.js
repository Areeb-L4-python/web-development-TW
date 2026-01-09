import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyCqcVAjrck9NPH3O96kEHKjRlVyMsl6VoY",
  authDomain: "salonbot-mkpe.firebaseapp.com",
  projectId: "salonbot-mkpe",
  storageBucket: "salonbot-mkpe.firebasestorage.app",
  messagingSenderId: "19663735007",
  appId: "1:19663735007:web:69db6f85076503c32a016a",
  measurementId: "G-27VFTCC9Y7"
};

const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

export const auth = getAuth(app);
export const db = getFirestore(app);