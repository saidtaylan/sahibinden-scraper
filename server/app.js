import { createServer } from "http";
import { Server } from "socket.io";
import Scrapper from "./scrapper.js";
import Elastic from "./elastic.js";

const httpServer = createServer();
const io = new Server(httpServer, {
  cors: {
    origin: "*",
  },
});

io.on("connection", (socket) => {
  console.log("socket started");
});
const elastic = new Elastic();
const scrapper = new Scrapper(io, elastic);
httpServer.listen(3000);
