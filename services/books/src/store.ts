import { randomUUID } from "node:crypto";

export interface Book {
  id: string;
  title: string;
  author: string;
}

export function createStore(): {
  list: () => Book[];
  get: (id: string) => Book | undefined;
  add: (title: string, author: string) => Book;
} {
  const books: Book[] = [
    { id: "1", title: "The Pragmatic Programmer", author: "Andrew Hunt" },
    { id: "2", title: "Clean Code", author: "Robert C. Martin" },
    { id: "3", title: "Designing Data-Intensive Applications", author: "Martin Kleppmann" },
    { id: "4", title: "Refactoring", author: "Martin Fowler" },
  ];

  return {
    list: () => [...books],
    get: (id) => books.find((book) => book.id === id),
    add: (title, author) => {
      const book = { id: randomUUID(), title, author };
      books.push(book);
      return book;
    },
  };
}
