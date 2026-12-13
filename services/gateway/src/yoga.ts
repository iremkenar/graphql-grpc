import { createSchema, createYoga } from "graphql-yoga";
import type { BooksClient } from "./booksClient.js";
import { createResolvers } from "./resolvers.js";
import { typeDefs } from "./schema.js";

export function createGateway(books: BooksClient) {
  return createYoga({
    schema: createSchema({ typeDefs, resolvers: createResolvers(books) }),
  });
}
