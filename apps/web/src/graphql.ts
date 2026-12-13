export interface Book {
  id: string;
  title: string;
  author: string;
}

async function request<T>(query: string, variables?: Record<string, unknown>): Promise<T> {
  const response = await fetch("/graphql", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ query, variables }),
  });
  const { data, errors } = await response.json();
  if (errors?.length) throw new Error(errors[0].message);
  return data;
}

const BOOKS_QUERY = `query { books { id title author } }`;

const ADD_BOOK_MUTATION = `
  mutation AddBook($title: String!, $author: String!) {
    addBook(title: $title, author: $author) { id title author }
  }
`;

export async function fetchBooks(): Promise<Book[]> {
  return (await request<{ books: Book[] }>(BOOKS_QUERY)).books;
}

export async function addBook(title: string, author: string): Promise<Book> {
  return (await request<{ addBook: Book }>(ADD_BOOK_MUTATION, { title, author })).addBook;
}
