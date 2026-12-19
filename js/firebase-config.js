// Firebase CDN-based initialization (no bundler needed)
const firebaseConfig = {
    apiKey: "AIzaSyDYHlgK_nNnbQ14FzmnnG1Ac0VLBYBH0cs",
    authDomain: "kannada-learn.firebaseapp.com",
    projectId: "kannada-learn",
    storageBucket: "kannada-learn.firebasestorage.app",
    messagingSenderId: "1061093326739",
    appId: "1:1061093326739:web:caf8d3f14fc859de63f266",
    measurementId: "G-6R88L50NZ8"
};

firebase.initializeApp(firebaseConfig);

const auth = firebase.auth();
const db = firebase.firestore();
