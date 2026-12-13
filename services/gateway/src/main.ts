import { createServer } from "node:http";
import { createBooksClient } from "./booksClient.js";
import { createGateway } from "./yoga.js";

const booksAddress = process.env.BOOKS_SERVICE_ADDRESS ?? "localhost:50051";
const port = Number(process.env.PORT ?? 4000);

createServer(createGateway(createBooksClient(booksAddress))).listen(port, () => {
  console.log(`gateway (GraphQL) listening on http://localhost:${port}/graphql`);
});
