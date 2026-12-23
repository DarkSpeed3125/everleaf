"use client";

import { useEffect, useState } from "react";
import { Search, X } from "lucide-react";
import Link from "next/link";
import { searchBooks } from "@/lib/books/bookApi";
import type { Book } from "@/lib/books/bookTypes";
import BookCard from "../books/BookCard";

import styles from "./Searchbar.module.css"

export default function SearchBar() {
    const [query, setQuery] = useState("");
    const [results, setResults] = useState<Book[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const clearSearch = () => {
        setQuery("");
        setResults([]);
        setError("");
        setLoading(false);
    };

    useEffect(() => {
        const trimmedQuery = query.trim();

        if (!trimmedQuery) {
            setResults([]);
            setError("");
            setLoading(false);
            return;
        }

        let active = true;
        const timeout = setTimeout(async () => {
            try {
                setLoading(true);
                setError("");

                const books = await searchBooks(trimmedQuery);

                if (active) {
                    setResults(books);
                }
            } catch(err) {
                console.error("Book search failed:", err);

                if (active) {
                    setResults([]);
                    setError("We couldn't find your books. Please try again.");
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }, 300);

        return () => {
            active = false;
            clearTimeout(timeout);
        }
    }, [query]);

    const showResults = query.trim().length > 0;

    return(
        <header className={styles.searchbar}>
            <div className={styles.searchContainer}>
                <div className={styles.inputWrapper}>
                    <Search size={19} strokeWidth={1.8} className={styles.searchIcon} />
                    <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search for books" aria-label="Search for books" />

                    {query && (
                        <button type="button" className={styles.clearButton} onClick={clearSearch} aria-label="Clear search">
                            <X size={18} />
                        </button>
                    )}
                </div>

                <button type="button" className={styles.searchButton} aria-label="Search" onClick={() => setQuery((current) => current.trim())}>
                    <Search size={21} strokeWidth={1.8} />
                </button>
            </div>

            {showResults && (
                <div className={styles.searchResults}>
                    {loading && (
                        <p className={styles.searchMessage}>
                            Searching for books...
                        </p>
                    )}

                    {!loading && error && (
                        <p className={styles.searchError}>{error}</p>
                    )}

                    {!loading && !error && results.length === 0 && (
                        <p className={styles.searchMessage}>
                            No books found. Try another title or author.
                        </p>
                    )}

                    {!loading && !error && results.length > 0 && (
                        <div className={styles.resultsList}>
                            {results.map((book) => (
                                <Link href={`/book/${book.id}`} key={book.id} className={styles.resultLink} onClick={clearSearch}>
                                    <BookCard book={book} variant="search" />
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </header>
    );
}
