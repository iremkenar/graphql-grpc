import type { BooksClient } from "./booksClient.js";

export function createResolvers(books: BooksClient) {
  return {
    Query: {
      books: () => books.listBooks(),
      book: (_parent: unknown, args: { id: string }) => books.getBook(args.id),
    },
    Mutation: {
      addBook: (_parent: unknown, args: { title: string; author: string }) => books.addBook(args.title, args.author),
    },
  };
}
