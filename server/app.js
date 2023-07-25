import express from "express";
import Scraper from "./scraper.js";
import Elastic from "./elastic.js";
import cors from "cors";
import { createServer } from "http";
import Controller from "./controller.js";
import errorMiddleware from "./middlewares/error.js";
import { config } from "./config/index.js";
import { websocket } from "./events.js";

const app = express();
const server = createServer(app);
app.use(cors({ allowedHeaders: "Authorization,content-type", origin: "*" }));
app.use(express.json());

config();

websocket.startConnection(server);

const elastic = new Elastic();
const scraper = new Scraper(elastic);
const router = express.Router();
app.use(router);
new Controller(router, elastic, scraper);
app.use(errorMiddleware);

server.listen(3000, () => {
  console.log("Server Started on port 3000");
});
