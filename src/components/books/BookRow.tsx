import type { Book } from "@/lib/books/bookTypes";
import BookCard from "./BookCard";

import styles from "./BookRow.module.css"

interface BookRowProps {
    books: Book[];
}

export default function BookRow({ books }: BookRowProps) {
    return(
        <div className={styles.bookRow}>
            {books.map((book) => (
                <BookCard key={book.id} book={book} variant="row" />
            ))}
        </div>
    )
}