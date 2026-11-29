import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyAoXc6v0e2xcHG22x9VSuHBCiDDzrfMktI",
  authDomain: "arena-reserve-bf83b.firebaseapp.com",
  projectId: "arena-reserve-bf83b",
  storageBucket: "arena-reserve-bf83b.firebasestorage.app",
  messagingSenderId: "306011121646",
  appId: "1:306011121646:web:080ec2deacc5f0f530d0ff"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);