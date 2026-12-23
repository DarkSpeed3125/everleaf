import { collection, deleteDoc, doc, getDoc, getDocs, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";

import { db } from "@/firebase/firebase";

export interface LibraryEntry {
    bookId: string;
    dateAdded: unknown;
    progress: number;
    duration: number;
    isFinished: boolean;
    lastListened: unknown;
}

export async function addBookToLibrary(userId: string, bookId: string, duration = 0) {
    const bookRef = doc(db, "users", userId, "library", bookId);
    const existingBook = await getDoc(bookRef);

    if (existingBook.exists()) {
        return;
    }

    await setDoc(bookRef, { bookId, dateAdded: serverTimestamp(), progress: 0, duration, isFinished: false, lastListened: null});
}

export async function getUserLibrary(userId: string) {
    const libraryRef = collection(db, "users", userId, "library");
    const snapshot = await getDocs(libraryRef);

    return snapshot.docs.map((document) => ({...document.data(), bookId: document.id})) as LibraryEntry[];
}

export async function removeBookFromLibrary(userId: string, bookId: string) {
    const bookRef = doc(db, "users", userId, "library", bookId);
    await deleteDoc(bookRef);
}

export async function updateBookProgress(userId: string, bookId: string, progress: number, duration: number) {
    const bookRef = doc(db, "users", userId, "library", bookId);
    
    const updates: Record<string, unknown> = {
        progress, duration, lastListened: serverTimestamp()
    };

    if(duration > 0 && progress >= duration) {
        updates.isFinished = true;
    }

    await updateDoc(bookRef, updates);
}

export async function markBookAsFinished(userId: string, bookId: string, duration: number) {
    const bookRef = doc(db, "users", userId, "library", bookId);
    await updateDoc(bookRef, {progress: duration, duration, isFinished: true, lastListened: serverTimestamp() });
}