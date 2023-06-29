import express from "express";
import Scraper from "./scraper.js";
import Elastic from "./elastic.js";
import cors from "cors";
import Controller from "./controller.js";
import errorMiddleware from "./middlewares/error.js";
import { config } from "./config/index.js";

const app = express();
app.use(cors());
app.use(express.json());

config();

const elastic = new Elastic();
const scraper = new Scraper(elastic);
const router = express.Router();
app.use(router);
new Controller(router, elastic, scraper);
app.use(errorMiddleware);

app.listen(3000, () => {
  console.log("Server Started on port 3000");
});
