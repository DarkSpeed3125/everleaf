"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import BookCard from "@/components/books/BookCard";
import { getBooks } from "@/lib/books/bookApi";
import type { Book } from "@/lib/books/bookTypes";

import styles from "./page.module.css";

export default function ForYouPage() {
    const [selected, setSelected] = useState<Book | null>(null);
    const [recommended, setRecommended] = useState<Book[]>([]);
    const [suggested, setSuggested] = useState<Book[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function fetchBooks() {
            try {
                setLoading(true);
                setError("");

                const [selectedBooks, recommendedBooks, suggestedBooks] = await Promise.all([getBooks("selected"), getBooks("recommended"), getBooks("suggested")]);

                setSelected(selectedBooks[0] ?? null);
                setRecommended(recommendedBooks);
                setSuggested(suggestedBooks);
            } catch(err) {
                console.error("Failed to load books:", err);
                setError("We couldn't load your books. Please try again.");
            } finally {
                setLoading(false);
            }
        }

        fetchBooks();
    }, []);

    return(
        <div className={styles.forYouPage}>
            <div className={styles.welcome}>
                <h1>Welcome to Everleaf</h1>
                <p>Your next great read is waiting.</p>
            </div>

            {loading && (
                <p className={styles.statusMessage}>Gathering your next great reads...</p>
            )}

            {!loading && error && (
                <p className={styles.errorMessage}>{error}</p>
            )}

            {!loading && !error && (
                <>
                    {selected && (
                        <section className={styles.section}>
                            <h2>Selected Just for You</h2>
                            <Link href={`/book/${selected.id}`} className={styles.selectedLink}>
                                <div className={styles.selectedBook}>
                                    <span className={`${styles.leaf} ${styles.leafOne}`} />
                                    <span className={`${styles.leaf} ${styles.leafTwo}`} />
                                    <span className={`${styles.leaf} ${styles.leafThree}`} />
                                    <span className={`${styles.leaf} ${styles.leafFour}`} />
                                    <span className={`${styles.leaf} ${styles.leafFive}`} />
                                    <span className={`${styles.leaf} ${styles.leafSix}`} />
                                    <span className={`${styles.leaf} ${styles.leafSeven}`} />
                                    <span className={`${styles.leaf} ${styles.leafEight}`} />
                                    <span className={`${styles.leaf} ${styles.leafNine}`} />
                                    <span className={`${styles.leaf} ${styles.leafTen}`} />
                                    <BookCard book={selected} variant="row" />
                                </div>
                            </Link>
                        </section>
                    )}

                    <section className={styles.section}>
                        <div className={styles.sectionHeading}>
                            <h2>Recommended for You</h2>
                            <p>We think you'll enjoy these.</p>
                        </div>

                        {recommended.length > 0 ? (
                            <div className={styles.bookGrid}>
                                {recommended.slice(0, 5).map((book) => (
                                    <Link href={`/book/${book.id}`} key={book.id} className={styles.bookLink}>
                                        <BookCard book={book} />
                                    </Link>
                                ))}
                            </div>
                        ): (
                            <p className={styles.emptyMessage}>
                                No recommendations available right now.
                            </p>
                        )}
                    </section>

                    <section className={styles.section}>
                        <div className={styles.sectionHeading}>
                            <h2>Suggested Books</h2>
                            <p>Explore something new.</p>
                        </div>

                        {suggested.length > 0 ? (
                            <div className={styles.bookGrid}>
                                {suggested.slice(0, 5).map((book) => (
                                    <Link href={`/book/${book.id}`} key={book.id} className={styles.bookLink}>
                                        <BookCard book={book} />
                                    </Link>
                                ))}
                            </div>
                        ) : (
                            <p className={styles.emptyMessage}>
                                No suggested books available right now.
                            </p>
                        )}
                    </section>
                </>
            )}
        </div>
    );
}