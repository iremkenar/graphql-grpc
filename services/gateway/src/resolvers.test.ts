import { expect, it, vi } from "vitest";
import type { Book, BooksClient } from "./booksClient.js";
import { createGateway } from "./yoga.js";

const dune: Book = { id: "9", title: "Dune", author: "Frank Herbert" };

function fakeClient(): BooksClient {
  return {
    listBooks: vi.fn().mockResolvedValue([dune]),
    getBook: vi.fn().mockResolvedValue(null),
    addBook: vi.fn().mockResolvedValue(dune),
  };
}

async function execute(client: BooksClient, query: string) {
  const response = await createGateway(client).fetch("http://localhost/graphql", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ query }),
  });
  return response.json();
}

it("resolves the books query and the addBook mutation through the gRPC client", async () => {
  const client = fakeClient();

  const queried = await execute(client, "{ books { id title author } }");
  expect(queried.data.books).toEqual([dune]);

  const mutated = await execute(
    client,
    'mutation { addBook(title: "Dune", author: "Frank Herbert") { id title author } }',
  );
  expect(mutated.data.addBook).toEqual(dune);
  expect(client.addBook).toHaveBeenCalledWith("Dune", "Frank Herbert");
});
