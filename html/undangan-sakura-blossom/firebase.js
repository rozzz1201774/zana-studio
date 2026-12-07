/* =====================================================
   FIREBASE CONFIG — Sakura Blossom
   NOTE: Pakai DB Dodo-Lina dulu untuk demo.
   ===================================================== */

const firebaseConfig = {
  apiKey: "AIzaSyCZi3YXgIMLSfZTjjmYb33eUhv6b2IOOIY",
  authDomain: "undangan-web-acbb8.firebaseapp.com",
  databaseURL: "https://undangan-web-acbb8-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "undangan-web-acbb8",
  storageBucket: "undangan-web-acbb8.firebasestorage.app",
  messagingSenderId: "890381132642",
  appId: "1:890381132642:web:8b9ad4eb548db1c6ab423b"
};

firebase.initializeApp(firebaseConfig);
window.db = firebase.database();
const db = window.db;

console.log('%c🌸 Firebase connected', 'color:#d4748f;font-weight:bold;font-style:italic;');
