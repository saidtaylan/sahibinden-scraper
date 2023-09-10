import { Server } from "socket.io";

class WebsocketService {
  socket;
  constructor() {}
  startConnection(server) {
    this.socket = new Server(server, {
      cors: { origin: "*", allowedHeaders: "Authorization" },
    });
    this.socket.on("connect", () => {
      console.log("bağlandı");
    });
  }
}

export const websocket = new WebsocketService();
