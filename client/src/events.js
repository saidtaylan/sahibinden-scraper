import { io } from "socket.io-client";

class WebsocketService {
  socket;
  //#isConnected = ref(false);
  #wsUrl = "ws://localhost:3000";
  constructor() {
    this.socket = io.connect(this.#wsUrl);
    this.socket.on("connect", () => {
      console.log("bağlandı");
    });
  }

  addListener(eventName, callback) {
    this.socket.on(eventName, callback);
  }
}

export const websocket = new WebsocketService();
