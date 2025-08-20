import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCIXirKQFk5BFdyOjW45Yus7_WGRnJ7em0",
  authDomain: "devfreela-finances.firebaseapp.com",
  projectId: "devfreela-finances",
  storageBucket: "devfreela-finances.firebasestorage.app",
  messagingSenderId: "430285419721",
  appId: "1:430285419721:web:3df238d054e58c9750c918",
  measurementId: "G-566F7EXVKK"
};

const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const auth = getAuth(app);
const db = getFirestore(app);

export { app, analytics, auth, db }; 