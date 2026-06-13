import { initializeApp } from "firebase/app";
import { getAuth, signInAnonymously } from "firebase/auth";
import { getFirestore, doc, setDoc, getDoc, collection, getDocs } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDe-6AJARid1QdQJbPQm4FQz_3lbT-oopo",
  authDomain: "teacho-ecosystem.firebaseapp.com",
  projectId: "teacho-ecosystem",
  storageBucket: "teacho-ecosystem.firebasestorage.app",
  messagingSenderId: "543963538980",
  appId: "1:543963538980:web:f907944dce7b16508d1ab1",
  measurementId: "G-LXLMJXHCN5"
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

// Helper for Anonymous Login
export const loginAnonymously = async () => {
  try {
    const userCredential = await signInAnonymously(auth);
    return userCredential.user;
  } catch (error) {
    console.error("Error logging in anonymously:", error);
    return null;
  }
};

// Helper to save user data
export const saveUserData = async (uid, data) => {
  try {
    await setDoc(doc(db, "users", uid), data, { merge: true });
  } catch (error) {
    console.error("Error saving user data:", error);
  }
};

// Helper to get user data
export const fetchUserData = async (uid) => {
  try {
    const docRef = doc(db, "users", uid);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data();
    }
  } catch (error) {
    console.error("Error fetching user data:", error);
  }
  return null;
};

// Helper to get all users for leaderboard
export const fetchAllUsers = async () => {
  try {
    const usersCol = collection(db, "users");
    const userSnapshot = await getDocs(usersCol);
    const userList = userSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    return userList;
  } catch (error) {
    console.error("Error fetching all users:", error);
    return [];
  }
};
