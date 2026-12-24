"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { BookOpen, CheckCircle2, Clock3} from "lucide-react";
import { getBook } from "@/lib/books/bookApi";
import { getUserLibrary, type LibraryEntry } from "@/lib/books/libraryApi";
import type { Book } from "@/lib/books/bookTypes";
import { useAppSelector } from "@/redux/hooks";
import { useAuthModal } from "@/components/auth/AuthModalProvider";

import styles from "./page.module.css";

type LibraryBook = LibraryEntry & {
    book: Book;
};

type LibraryTab = "saved" | "finished";

export default function LibraryPage() {
    const router = useRouter();
    const user = useAppSelector((state) => state.auth.user);
    const { openAuthModal } = useAuthModal();
    const subscription = useAppSelector((state) => state.subscription);
    
    const [library, setLibrary] = useState<LibraryBook[]>([]);
    const [activeTab, setActiveTab] = useState<LibraryTab>("saved");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        async function fetchLibrary() {
            if(!user) {
                setLibrary([]);
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                setError("");

                const entries = await getUserLibrary(user.uid);

                const books = await Promise.all(entries.map(async (entry) => {
                    try {
                        const book = await getBook(entry.bookId)
                        return {...entry, book};
                    } catch (err) {
                        console.error(`Failed to load book ${entry.bookId}:`, err);
                        return null;
                    }
                }));

                if(active) {
                    setLibrary(books.filter((entry): entry is LibraryBook => entry !== null));
                }
            } catch (err) {
                console.error("Failed to load library:", err);

                if (active) {
                    setError("We couldn't load your library. Please try again.");
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

         fetchLibrary();

         return () => {
            active = false;
         }
    }, [user]);

    const finishedBooks = useMemo(() => library.filter((entry) => entry.isFinished), [library]);
    const displayedBooks = activeTab === "saved" ? library : finishedBooks;

    const handleBookClick = (entry: LibraryBook) => {
        if (entry.book.subscriptionRequired && subscription.plan === "basic") {
            router.push("/choose-plan");
            return;
        } 

        router.push(`/player/${entry.bookId}`);
    };

    if (!user) {
        return(
            <div className={styles.libraryPage}>
                <div className={styles.emptyState}>
                    <BookOpen size={42} />
                    <h2>Your library awaits</h2>
                    <p>Sign in to access your saved books.</p>
                    <button className={styles.primaryButton} onClick={openAuthModal}>Sign In</button>
                </div>
            </div>
        );
    }

    return(
        <div className={styles.libraryPage}>
            <header className={styles.libraryHeader}>
                <div>
                    <h1>My Library</h1>
                    <p>Your personal collection of books.</p>
                </div>

                <div className={styles.libraryCount}>
                    <BookOpen size={19} />
                    <span>{library.length} {library.length === 1 ? "Book" : "Books"}</span>
                </div>
            </header>

            <nav className={styles.tabs}>
                <button className={`${styles.tab} ${activeTab === "saved" ? styles.activeTab : ""}`} onClick={() => setActiveTab("saved")}>
                    Saved Books
                    <span>{library.length}</span>
                </button>

                <button className={`${styles.tab} ${activeTab === "finished" ? styles.activeTab : ""}`} onClick={() => setActiveTab("finished")}>
                    Finished Books
                    <span>{finishedBooks.length}</span>
                </button>
            </nav>

            {loading ? (
                <div className={styles.loadingState}>
                    <div className={styles.loader} />
                    <p>Gathering your books...</p>
                </div>
            ) : error ? (
                <div className={styles.emptyState}>
                    <p>{error}</p>
                </div>
            ) : displayedBooks.length === 0 ? (
                <div className={styles.emptyState}>
                    {activeTab === "saved" ? (
                        <>
                            <BookOpen size={42} />
                            <h2>Your library is waiting</h2>
                            <p>Books you save will appear here, ready whenever you are.</p>
                        </>   
                    ) : (
                        <>
                            <CheckCircle2 size={42} />
                            <h2>No finished books yet</h2>
                            <p>Complete a book and it will find its place here.</p>
                        </>
                    )}
                </div>
            ) : (
                <div className={styles.bookGrid}>
                    {displayedBooks.map((entry) => {
                        const progress = entry.duration > 0 ? Math.min(100, Math.max(0, (entry.progress / entry.duration) * 100)) : 0;

                        return(
                            <button key={entry.bookId} className={styles.bookCard} onClick={() => handleBookClick(entry)}>
                                <div className={styles.coverWrapper}>
                                    <Image src={entry.book.imageLink} alt={`${entry.book.title} book cover`} fill unoptimized sizes="(max-width: 600px) 45vw, (max-width: 1000px) 25vw, 180px" className={styles.cover} />
                                </div>

                                <div className={styles.bookInformation}>
                                    <h3>{entry.book.title}</h3>
                                    <p className={styles.author}>{entry.book.author}</p>
                                    {entry.isFinished ? (
                                        <div className={styles.finishedStatus}>
                                            <CheckCircle2 size={15} />
                                            <span>Finished</span>
                                        </div>
                                    ) : (
                                        <>
                                            <div className={styles.progressInfo}>
                                                <Clock3 size={14} />
                                                <span>{entry.progress > 0 ? "In progress" : "Not started"}</span>
                                            </div>

                                            <div className={styles.progressTrack}>
                                                <div className={styles.progressFill} style={{ width: `${progress}%` }} />
                                            </div>
                                        </>
                                    )}
                                </div>
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}