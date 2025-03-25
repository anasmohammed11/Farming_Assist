import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyBqWvY8MV4YrlOLzy1f22OCjwcqQOtF-Z0",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "smartagrif-51f6d.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "smartagrif-51f6d",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "smartagrif-51f6d.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "562758494579",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:562758494579:web:f9f54a2cfa10ba898cbd06",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-YXE65S713B"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

createRoot(document.getElementById("root")!).render(<App />);
