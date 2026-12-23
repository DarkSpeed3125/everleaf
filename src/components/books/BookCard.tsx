"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import type { Book } from "@/lib/books/bookTypes";
import { getAudioDuration } from "@/lib/books/audioDuration";
import BookMetadata from "./BookMetadata";
import styles from "./BookCard.module.css";

interface BookCardProps {
    book: Book;
    variant?: "row" | "search";
}

export default function BookCard({ book, variant = "row" }: BookCardProps) {
    const [duration, setDuration] = useState<number | null>(null);

    useEffect(() => {
        let active = true;

        if(!book.audioLink) {
            setDuration(null);
            return;
        }

        getAudioDuration(book.audioLink).then((result) => {
            if(active) {
                setDuration(result);
            }
        });

        return () => {
            active = false;
        };
    }, [book.audioLink]);

    return (
        <article className={`${styles.bookCard} ${variant === "search" ? styles.searchCard : styles.rowCard}`}>
            <div className={styles.coverWrapper}>
                <Image src={book.imageLink} alt={`${book.title} book cover`} width={150} height={210} className={styles.cover} unoptimized />
            </div>

            <div className={styles.bookInfo}>
                <h3 className={styles.title}>{book.title}</h3>
                <p className={styles.author}>{book.author}</p>

                {variant === "row" && (
                    <>
                        <p className={styles.description}>{book.subTitle}</p>
                        <BookMetadata duration={duration} rating={book.averageRating} />
                    </>
                )}

                {variant === "search" && (
                    <BookMetadata duration={duration} />
                )}
            </div>
        </article>
    )
}