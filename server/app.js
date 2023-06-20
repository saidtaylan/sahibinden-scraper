import { createServer } from "http";
import { Server } from "socket.io";
import Scrapper from "./scrapper.js";

const httpServer = createServer();
const io = new Server(httpServer, {
  cors: {
    origin: "*",
  },
});

io.on("connection", (socket) => {
  console.log("socket started");
});
const scrapper = new Scrapper(io);
httpServer.listen(3000);
