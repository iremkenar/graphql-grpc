import { createServer, listen } from "./server.js";

const port = await listen(createServer(), "0.0.0.0:50051");
console.log(`books-service (gRPC) listening on ${port}`);
