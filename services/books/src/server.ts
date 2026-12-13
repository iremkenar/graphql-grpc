import { fileURLToPath } from "node:url";
import * as grpc from "@grpc/grpc-js";
import * as protoLoader from "@grpc/proto-loader";
import { createStore } from "./store.js";

export const protoPath = fileURLToPath(new URL("../../../proto/books.proto", import.meta.url));

export function loadBookService(): grpc.ServiceDefinition {
  const definition = protoLoader.loadSync(protoPath, { keepCase: true, defaults: true });
  const loaded = grpc.loadPackageDefinition(definition) as unknown as {
    books: { BookService: grpc.ServiceClientConstructor };
  };
  return loaded.books.BookService.service;
}

export function createServer(): grpc.Server {
  const store = createStore();
  const server = new grpc.Server();

  server.addService(loadBookService(), {
    ListBooks: (_call: unknown, callback: grpc.sendUnaryData<unknown>) => {
      callback(null, { books: store.list() });
    },
    GetBook: (call: grpc.ServerUnaryCall<{ id: string }, unknown>, callback: grpc.sendUnaryData<unknown>) => {
      const book = store.get(call.request.id);
      if (!book) {
        callback({ code: grpc.status.NOT_FOUND, details: `Book ${call.request.id} not found` });
        return;
      }
      callback(null, book);
    },
    AddBook: (
      call: grpc.ServerUnaryCall<{ title: string; author: string }, unknown>,
      callback: grpc.sendUnaryData<unknown>,
    ) => {
      callback(null, store.add(call.request.title, call.request.author));
    },
  });

  return server;
}

export function listen(server: grpc.Server, address: string): Promise<number> {
  return new Promise((resolve, reject) => {
    server.bindAsync(address, grpc.ServerCredentials.createInsecure(), (error, port) => {
      if (error) reject(error);
      else resolve(port);
    });
  });
}
