 import { initializeApp } from "https://www.gstatic.com/firebasejs/13.0.0/firebase-app.js";

 import { getAuth } from 'https://www.gstatic.com/firebasejs/13.0.0/firebase-auth.js'
  
 const firebaseConfig = {
  apiKey: "AIzaSyACHf66j3x7bkTlsq8oT9qOwM18X5xRdPE",
  authDomain: "maintenance-system2.firebaseapp.com",
  projectId: "maintenance-system2",
  storageBucket: "maintenance-system2.firebasestorage.app",
  messagingSenderId: "323637680848",
  appId: "1:323637680848:web:86a7c3bc9be4d56f38dcd5",
  measurementId: "G-ESWNQ9GTEB"
};

  // Initialize Firebase
  const app = initializeApp(firebaseConfig);
  const auth = getAuth(app);

  export { auth }; // deixa o auth disponível para quem fizer o import {auth} from "./firebase.js"