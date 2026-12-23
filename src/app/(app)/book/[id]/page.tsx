"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import { Bookmark, BookOpen, Clock3, Lightbulb, Mic, Star } from "lucide-react";
import { getBook } from "@/lib/books/bookApi";
import type { Book } from "@/lib/books/bookTypes";
import { useAppSelector } from "@/redux/hooks";
import { useAuthModal } from "@/components/auth/AuthModalProvider";
import { addBookToLibrary, getUserLibrary, removeBookFromLibrary } from "@/lib/books/libraryApi";

import styles from "./page.module.css";

export default function BookDetailsPage() {
    const params = useParams<{ id: string }>();
    const router = useRouter();

    const { openAuthModal } = useAuthModal();
    const user = useAppSelector((state) => state.auth.user);
    const subscription = useAppSelector((state) => state.subscription);

    const [book, setBook] = useState<Book | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [isSaved, setIsSaved] = useState(false);
    const [saving, setSaving] = useState(false);
    const [libraryError, setLibraryError] = useState("");

    useEffect(() => {
        let active = true;

        async function fetchBook() {
            try {
                setLoading(true);
                setError("");
                const data = await getBook(params.id);

                if (active) {
                    setBook(data);
                }
            } catch (err) {
                console.error("Failed to load book:", err);

                if (active) {
                    setError("We couldn't load this book. Please try again.");
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        fetchBook();

        return () => {
            active = false;
        };
    }, [params.id]);

    useEffect(() => {
        let active = true;

        async function checkLibrary() {
            if (!user || !book) {
                setIsSaved(false);
                return;
            }

            try {
                const library = await getUserLibrary(user.uid);

                if (active) {
                    setIsSaved(library.some((entry) => entry.bookId === book.id));
                }
            } catch (err) {
                console.error("Failed to check library:", err);
            }
        }

        checkLibrary();

        return () => {
            active = false;
        }; 
    }, [user, book]);

    const handleBookAction = () => {
        if (!user) {
            openAuthModal();
            return;
        }

        if(book?.subscriptionRequired && subscription.plan === "basic") {
            router.push("/choose-plan");
            return;
        }

        router.push(`/player/${book?.id}`);
    };

    const handleAddToLibrary = async () => {
        if (!user) {
            openAuthModal();
            return;
        }

        if (!book || saving) return;

        try {
            setSaving(true);
            setLibraryError("");

            if (isSaved) {
                await removeBookFromLibrary(user.uid, book.id);
                setIsSaved(false);
            } else {
                await addBookToLibrary(user.uid, book.id, book.duration ?? 0);
                setIsSaved(true);
            }
        } catch(err) {
            console.error("Failed to update library:", err);
            setLibraryError("Couldn't update your library. Please try again.");
        } finally {
            setSaving(false);
        }
    }

    if (loading) {
        return(
            <div className={styles.detailsPage}>
                <div className={styles.skeleton}>
                    <div className={styles.skeletonContent}>
                        <div className={styles.skeletonTitle} />
                        <div className={styles.skeletonLine} />
                        <div className={styles.skeletonLine} />
                        <div className={styles.skeletonLine} />
                    </div>
                    <div className={styles.skeletonCover} />
                </div>
            </div>
        );
    }

    if (error || !book) {
        return(
            <div className={styles.detailsPage}>
                <p className={styles.errorMessage}>
                    {error || "Book not found."}
                </p>
            </div>
        );
    }

    const bookType = book.type.toLowerCase();
    const supportsReading = bookType === "text" || bookType === "audio & text";
    const supportsListening = bookType === "audio" || bookType === "audio & text";

    return(
        <div className={styles.detailsPage}>
            <section className={styles.bookOverview}>
                <div className={styles.bookInformation}>
                    <div className={styles.titleRow}>
                        <h1>{book.title}</h1>

                        {book.subscriptionRequired && (
                            <span className={styles.premiumBadge}>Premium</span>
                        )}
                    </div>

                    <h2 className={styles.author}>{book.author}</h2>
                    <p className={styles.subtitle}>{book.subTitle}</p>

                    <div className={styles.bookStats}>
                        <div className={styles.stat}>
                            <Star size={19} />
                            <span>
                                {book.averageRating.toFixed(1)}
                                {" "}({book.totalRating} ratings)
                            </span>
                        </div>
                        
                        <div className={styles.stat}>
                            <Mic size={19} />
                            <span>{book.type}</span>
                        </div>

                        <div className={styles.stat}>
                            <Lightbulb size={19} />
                            <span>{book.keyIdeas} Key ideas</span>
                        </div>
                    </div>

                    <div className={styles.actions}>
                        {supportsReading && (
                            <button className={styles.primaryButton} onClick={handleBookAction} >
                                <BookOpen size={19} />
                                Read
                            </button>
                        )}

                        {supportsListening && (
                            <button className={styles.primaryButton} onClick={handleBookAction}>
                                <Mic size={19} />
                                Listen
                            </button>
                        )}
                    </div>

                    <button className={styles.libraryButton} onClick={handleAddToLibrary} disabled={saving}>
                        <Bookmark size={21} />
                        {saving ? "Updating Library..." : isSaved ? "Remove from My Library" : "Add title to My Library"}
                    </button>

                    {libraryError && (
                        <p className={styles.errorMessage}>{libraryError}</p>
                    )}
                </div>

                <div className={styles.coverWrapper}>
                    <Image src={book.imageLink} alt={`${book.title} book cover`} width={300} height={420} className={styles.cover} unoptimized />
                </div>
            </section>

            <section className={styles.descriptionSection}>
                <h2>What's it about?</h2>

                <div className={styles.tags}>
                    {book.tags.map((tag, index) => (
                        <span key={`${tag}-${index}`} className={styles.tag}>
                            {tag}
                        </span>
                    ))}
                </div>

                <p className={styles.description}>
                    {book.bookDescription}
                </p>
            </section>

            <section className={styles.authorSection}>
                <h2>About the author</h2>

                <p className={styles.description}>
                    {book.authorDescription}
                </p>
            </section>
        </div>
    );
}