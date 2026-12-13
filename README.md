# GraphQL + gRPC Books

A minimal showcase of GraphQL and gRPC: a React page talks GraphQL to a gateway, and the gateway talks gRPC to a books microservice.

```
React page ──GraphQL──► gateway (GraphQL server) ──gRPC──► books-service (gRPC microservice)
 apps/web                services/gateway                     services/books
 :5173                   :4000                                :50051
```

- `apps/web/` (port 5173): one page that lists books and adds one, using plain `fetch`.
- `services/gateway/` (port 4000): GraphQL Yoga server. Holds no data; every resolver calls books-service over gRPC.
- `services/books/` (port 50051): gRPC server with an in-memory list of books (4 seeded).
- `proto/books.proto`: the contract shared by both services.

## What it shows

- **GraphQL:** a schema (`Book`), queries (`books`, `book(id)`) and a mutation (`addBook`).
- **gRPC:** Protocol Buffers messages and a `BookService` service definition with `ListBooks`, `GetBook` and `AddBook`.
- **Microservice communication:** the gateway calls books-service over gRPC, not HTTP/JSON.

| Rubric keyword | Where |
| --- | --- |
| Schema | `services/gateway/src/schema.ts` |
| Queries | `services/gateway/src/schema.ts` (`Query`), `services/gateway/src/resolvers.ts` |
| Mutations | `services/gateway/src/schema.ts` (`Mutation`), `services/gateway/src/resolvers.ts` |
| Protocol Buffers | `proto/books.proto` (`Book` and request/response messages) |
| Service Definitions | `proto/books.proto` (`service BookService`), `services/books/src/server.ts` |
| gRPC between microservices | `services/gateway/src/booksClient.ts` (client) → `services/books/src/server.ts` (server) |

## Run

```bash
npm install
npm run dev
```

Open http://localhost:5173. GraphQL endpoint: http://localhost:4000/graphql.

```bash
npm test
npm run typecheck
```

## How it was built

Built with Claude Code and the aiFactory plugin. Commands used:

- `/factory:initialize`
