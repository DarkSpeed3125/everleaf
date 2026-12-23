"use client";

import { useEffect, useState, useRef } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import { getBook } from "@/lib/books/bookApi";
import { getAudioDuration } from "@/lib/books/audioDuration";
import { formatDuration } from "@/lib/books/audioDuration";
import type { Book } from "@/lib/books/bookTypes";
import { useReadingSettings } from "@/components/player/ReadingSettings";
import AudioPlayer from "@/components/player/AudioPlayer";
import { getUserLibrary, updateBookProgress, markBookAsFinished } from "@/lib/books/libraryApi";
import { useAppSelector } from "@/redux/hooks";
import styles from "./page.module.css";

const readingFontSizes = {
    small: "16px",
    medium: "18px",
    large: "21px",
    "extra-large": "24px",
};

export default function PlayerPage() {
    const params = useParams<{ id: string}>();
    const { readingSize } = useReadingSettings();
    const user = useAppSelector((state) => state.auth.user);
    const progressSaveRef = useRef<Promise<void>>(Promise.resolve());

    const [book, setBook] = useState<Book | null>(null);
    const [duration, setDuration] = useState<number | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [isSaved, setIsSaved] = useState(false);

    useEffect(() => {
        let active = true;

        async function fetchBook() {
            try {
                setLoading(true);

                const data = await getBook(params.id);
                if(!active) return;
                setBook(data);

                if (data.audioLink) {
                    const audioDuration = await getAudioDuration(data.audioLink);
                    setDuration(audioDuration);
                }
            } catch (err) {
                console.error("Failed to load player:", err);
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
            active = false
        };
    }, [params.id]);

    useEffect(() => {
        let active = true;

        async function checkLibrary () {
            if (!user) {
                setIsSaved(false);
                return;
            }

            try {
                const library = await getUserLibrary(user.uid);

                if (active) {
                    setIsSaved(library.some((entry) => entry.bookId === params.id));
                }
            } catch(err) {
                console.error("Failed to check library:", err);
            }
        }

        checkLibrary();

        return () => {
            active = false;
        };
    }, [user, params.id]);

    const handleProgressUpdate = (progress: number, duration: number) => {
        if (!user || !isSaved || duration <= 0) return;

        progressSaveRef.current = progressSaveRef.current.then(async () => {
            await updateBookProgress(user.uid, params.id, Math.floor(progress), Math.floor(duration));
        }).catch((err) => {
            console.error("Failed to save listening progress:", err);
        });
    };

    const handlePlaybackFinished = (duration: number) => {
        if (!user || !isSaved || duration <= 0) return;

        progressSaveRef.current = progressSaveRef.current.then(async () => {
            await markBookAsFinished(user.uid, params.id, Math.floor(duration));
        }).catch((err) => {
            console.error("Failed to mark book as finished:", err);
        });
    };

    if (loading) {
        return(
            <div className={styles.playerPage}>
                <div className={styles.skeletonTitle} />
                <div className={styles.skeletonAuthor} />
                <div className={styles.skeletonText}>
                    {Array.from({ length: 8 }).map((_, index) => (
                        <div key={index} />
                    ))}
                </div>
            </div>
        );
    }

    if (error || !book) {
        return(
            <div className={styles.playerPage}>
                <p className={styles.errorMessage}>
                    {error || "Book not found."}
                </p>
            </div>
        );
    }

    return(
        <div className={styles.playerPage}>
            <article className={styles.readingContent}>
                <header className={styles.bookHeader}>
                    <div className={styles.bookCover}>
                        <Image src={book.imageLink} alt={`${book.title} cover`} width={110} height={155} unoptimized />
                    </div>

                    <div className={styles.bookInformation}>
                        <span className={styles.eyebrow}>NOW READING</span>
                        <h1>{book.title}</h1>
                        <p>{book.author}</p>

                        {duration !== null && (
                            <span className={styles.duration}>
                                {formatDuration(duration)} listening time
                            </span>
                        )}
                    </div>
                </header>

                <div className={styles.summaryHeading}>
                    <span>YOUR READING</span>
                    <div />
                </div>

                <section className={styles.summary} style={{fontSize: readingFontSizes[readingSize]}}>
                    {book.summary}
                </section>
            </article>

            {book.audioLink && (
                <AudioPlayer audioLink={book.audioLink} title={book.title} author={book.author} imageLink={book.imageLink} initialDuration={duration} onProgress={handleProgressUpdate} onFinished={handlePlaybackFinished} />
            )}
        </div>
    )
}