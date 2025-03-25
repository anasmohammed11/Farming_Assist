import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, User } from "firebase/auth";
import { getFirestore, doc, setDoc, getDoc, updateDoc, collection, query, where, getDocs } from "firebase/firestore";
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";

// Firebase configuration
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
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

/**
 * Sign in a user with email and password
 * @param email User's email
 * @param password User's password
 * @returns The signed-in user
 */
export async function signIn(email: string, password: string): Promise<User> {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return userCredential.user;
  } catch (error) {
    console.error("Error signing in:", error);
    throw error;
  }
}

/**
 * Create a new user with email and password
 * @param email User's email
 * @param password User's password
 * @param userData Additional user data
 * @returns The created user
 */
export async function signUp(
  email: string, 
  password: string, 
  userData: { displayName: string; farmName?: string; language?: string; location?: string }
): Promise<User> {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    
    // Store additional user data in Firestore
    await setDoc(doc(db, "users", user.uid), {
      email: user.email,
      displayName: userData.displayName,
      farmName: userData.farmName || "",
      language: userData.language || "english",
      location: userData.location || "",
      createdAt: new Date().toISOString()
    });
    
    return user;
  } catch (error) {
    console.error("Error signing up:", error);
    throw error;
  }
}

/**
 * Sign out the current user
 */
export async function logOut(): Promise<void> {
  try {
    await signOut(auth);
  } catch (error) {
    console.error("Error signing out:", error);
    throw error;
  }
}

/**
 * Get a user's profile data
 * @param userId User ID
 * @returns User profile data
 */
export async function getUserProfile(userId: string): Promise<any> {
  try {
    const userDoc = await getDoc(doc(db, "users", userId));
    if (userDoc.exists()) {
      return userDoc.data();
    } else {
      throw new Error("User not found");
    }
  } catch (error) {
    console.error("Error getting user profile:", error);
    throw error;
  }
}

/**
 * Update a user's profile data
 * @param userId User ID
 * @param data Data to update
 */
export async function updateUserProfile(userId: string, data: any): Promise<void> {
  try {
    await updateDoc(doc(db, "users", userId), data);
  } catch (error) {
    console.error("Error updating user profile:", error);
    throw error;
  }
}

/**
 * Upload an image to Firebase Storage
 * @param userId User ID
 * @param file File to upload
 * @param path Storage path
 * @returns Download URL for the uploaded file
 */
export async function uploadImage(userId: string, file: File, path: string): Promise<string> {
  try {
    const storageRef = ref(storage, `${userId}/${path}/${file.name}`);
    await uploadBytes(storageRef, file);
    return await getDownloadURL(storageRef);
  } catch (error) {
    console.error("Error uploading image:", error);
    throw error;
  }
}

export { app, auth, db, storage };
