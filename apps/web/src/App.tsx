import { FormEvent, useEffect, useState } from "react";
import { addBook, Book, fetchBooks } from "./graphql";

export function App() {
  const [books, setBooks] = useState<Book[]>([]);
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchBooks().then(setBooks, (e: Error) => setError(e.message));
  }, []);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    try {
      const book = await addBook(title, author);
      setBooks((current) => [...current, book]);
      setTitle("");
      setAuthor("");
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <main style={{ maxWidth: 480, margin: "2rem auto", fontFamily: "system-ui, sans-serif" }}>
      <h1>Books</h1>
      {error && <p role="alert">{error}</p>}
      <ul>
        {books.map((book) => (
          <li key={book.id}>
            {book.title} <em>by {book.author}</em>
          </li>
        ))}
      </ul>
      <form onSubmit={handleSubmit}>
        <input placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} required />{" "}
        <input placeholder="Author" value={author} onChange={(e) => setAuthor(e.target.value)} required />{" "}
        <button type="submit">Add book</button>
      </form>
    </main>
  );
}
