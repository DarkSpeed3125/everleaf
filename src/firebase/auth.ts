import { createUserWithEmailAndPassword, GoogleAuthProvider, sendPasswordResetEmail, signInWithEmailAndPassword, signInWithPopup, signOut } from "firebase/auth";

import { auth } from "./firebase"

export function loginWithEmail(email: string, password: string) {
    return signInWithEmailAndPassword(auth, email, password);
}

export function loginAsGuest() {
    const email = process.env.NEXT_PUBLIC_GUEST_EMAIL;
    const password = process.env.NEXT_PUBLIC_GUEST_PASSWORD;

    if(!email || !password) {
        throw new Error("Guest account credentials are not configured.");
    }

    return signInWithEmailAndPassword(auth, email, password);
}

export function loginWithGoogle() {
    const provider = new GoogleAuthProvider();
    return signInWithPopup(auth, provider);
}

export function signupWithEmail(email: string, password: string) {
    return createUserWithEmailAndPassword(auth, email, password);
}

export function resetPassword(email: string) {
    return sendPasswordResetEmail(auth, email);
}

export function logout() {
    return signOut(auth);
}