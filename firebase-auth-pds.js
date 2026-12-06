import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js';
import { getAuth } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';
const app=initializeApp({apiKey:"AIzaSyCYxtvf3zylDdoUVChkAQiElbNf-N6oxzo",authDomain:"pais-del-sol.firebaseapp.com",projectId:"pais-del-sol",storageBucket:"pais-del-sol.firebasestorage.app",messagingSenderId:"508326546412",appId:"1:508326546412:web:fc654324a44bc8f40e0ec9"});
export const auth=getAuth(app);
auth.languageCode='es';
export { createUserWithEmailAndPassword, signInWithEmailAndPassword, sendEmailVerification, sendPasswordResetEmail, signOut, onAuthStateChanged, setPersistence, browserSessionPersistence } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';
