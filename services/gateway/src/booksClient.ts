import { fileURLToPath } from "node:url";
import * as grpc from "@grpc/grpc-js";
import * as protoLoader from "@grpc/proto-loader";

export interface Book {
  id: string;
  title: string;
  author: string;
}

export interface BooksClient {
  listBooks: () => Promise<Book[]>;
  getBook: (id: string) => Promise<Book | null>;
  addBook: (title: string, author: string) => Promise<Book>;
}

type Unary<Req, Res> = (request: Req, callback: (error: grpc.ServiceError | null, response: Res) => void) => void;

interface GrpcBookClient extends grpc.Client {
  ListBooks: Unary<object, { books: Book[] }>;
  GetBook: Unary<{ id: string }, Book>;
  AddBook: Unary<{ title: string; author: string }, Book>;
}

const protoPath = fileURLToPath(new URL("../../../proto/books.proto", import.meta.url));

export function createBooksClient(address: string): BooksClient {
  const definition = protoLoader.loadSync(protoPath, { keepCase: true, defaults: true });
  const loaded = grpc.loadPackageDefinition(definition) as unknown as {
    books: { BookService: new (address: string, credentials: grpc.ChannelCredentials) => GrpcBookClient };
  };
  const client = new loaded.books.BookService(address, grpc.credentials.createInsecure());

  const call = <Req, Res>(method: Unary<Req, Res>, request: Req): Promise<Res> =>
    new Promise((resolve, reject) => {
      method.call(client, request, (error, response) => (error ? reject(error) : resolve(response)));
    });

  return {
    listBooks: async () => (await call(client.ListBooks, {})).books,
    getBook: async (id) => {
      try {
        return await call(client.GetBook, { id });
      } catch (error) {
        if ((error as grpc.ServiceError).code === grpc.status.NOT_FOUND) return null;
        throw error;
      }
    },
    addBook: (title, author) => call(client.AddBook, { title, author }),
  };
}
