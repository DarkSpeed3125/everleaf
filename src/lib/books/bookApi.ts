import type { Book } from "./bookTypes";

const API_BASE = "https://us-central1-summaristt.cloudfunctions.net";

export async function getBooks( status: "selected" | "recommended" | "suggested" ): Promise<Book[]> {
    const response = await fetch(`${API_BASE}/getBooks?status=${status}`);

    if(!response.ok) {
        throw new Error(`Failed to fetch ${status} books.`);
    }

    const data = await response.json();
    return Array.isArray(data) ? data : [data];
}

export async function searchBooks( search: string ): Promise<Book[]> {
    const response = await fetch(`${API_BASE}/getBooksByAuthorOrTitle?search=${encodeURIComponent(search)}`);

    if(!response.ok) {
        throw new Error("Failed to search books.");
    }

    const data = await response.json();
    return Array.isArray(data) ? data : [];
}

export async function getBook(id: string): Promise<Book> {
    const response = await fetch(`${API_BASE}/getBook?id=${encodeURIComponent(id)}`);

    if (!response.ok) {
        throw new Error("Failed to fetch book details.");
    }

    return response.json();
}