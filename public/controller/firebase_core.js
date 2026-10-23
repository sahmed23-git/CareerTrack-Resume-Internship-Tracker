// Import the functions you need from the SDKs you need
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.18.0/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.18.0/firebase-firestore.js";
import { getStorage } from "https://www.gstatic.com/firebasejs/12.18.0/firebase-storage.js";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBTmsFwakjOzeBLAAiMBzZtb-VmsWmIttQ",
  authDomain: "sahmed23-cmsc4373.firebaseapp.com",
  projectId: "sahmed23-cmsc4373",
  storageBucket: "sahmed23-cmsc4373.firebasestorage.app",
  messagingSenderId: "82267348853",
  appId: "1:82267348853:web:e1f9e9b7e0deaeafa3fd3c",
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const storage = getStorage(app);