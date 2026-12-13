import * as grpc from "@grpc/grpc-js";
import * as protoLoader from "@grpc/proto-loader";
import { afterAll, beforeAll, expect, it } from "vitest";
import { createServer, listen, protoPath } from "./server.js";

interface Book {
  id: string;
  title: string;
  author: string;
}

type Unary<Req, Res> = (request: Req, callback: (error: grpc.ServiceError | null, response: Res) => void) => void;

interface BookClient extends grpc.Client {
  ListBooks: Unary<object, { books: Book[] }>;
  GetBook: Unary<{ id: string }, Book>;
  AddBook: Unary<{ title: string; author: string }, Book>;
}

let server: grpc.Server;
let client: BookClient;

function call<Req, Res>(method: Unary<Req, Res>, request: Req): Promise<Res> {
  return new Promise((resolve, reject) => {
    method.call(client, request, (error, response) => (error ? reject(error) : resolve(response)));
  });
}

beforeAll(async () => {
  server = createServer();
  const port = await listen(server, "127.0.0.1:0");
  const definition = protoLoader.loadSync(protoPath, { keepCase: true, defaults: true });
  const loaded = grpc.loadPackageDefinition(definition) as unknown as {
    books: { BookService: new (address: string, credentials: grpc.ChannelCredentials) => BookClient };
  };
  client = new loaded.books.BookService(`127.0.0.1:${port}`, grpc.credentials.createInsecure());
});

afterAll(() => {
  client.close();
  server.forceShutdown();
});

it("lists seeded books, adds a book and fetches it back", async () => {
  const { books } = await call(client.ListBooks, {});
  expect(books).toHaveLength(4);

  const added = await call(client.AddBook, { title: "Domain-Driven Design", author: "Eric Evans" });
  expect(added).toMatchObject({ title: "Domain-Driven Design", author: "Eric Evans" });

  const fetched = await call(client.GetBook, { id: added.id });
  expect(fetched).toEqual(added);

  await expect(call(client.GetBook, { id: "missing" })).rejects.toMatchObject({ code: grpc.status.NOT_FOUND });
});
