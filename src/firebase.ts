import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyD-lReBHJwyQ_rI67X6YDUBGbnKw2N3nls",
  authDomain: "smart-betslip.firebaseapp.com",
  projectId: "smart-betslip",
  storageBucket: "smart-betslip.firebasestorage.app",
  messagingSenderId: "344963512000",
  appId: "1:344963512000:web:00ff1ee2b3c1d178a61f25",
  measurementId: "G-NRLQ0KWHYQ"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const analytics = getAnalytics(app);
