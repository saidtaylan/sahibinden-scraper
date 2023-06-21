import cheerio from "cheerio";
import axios from "axios";
import https from "https";
import fs from "fs";

class Scrapper {
  results = [];
  rootUri = "https://sahibinden.com";
  headers = {
    Host: "www.sahibinden.com",
    "User-Agent":
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv":"109.0) Gecko/20100101 Firefox/114.0',
    Accept:
      "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.5",
    "Accept-Encoding": "gzip,deflate,br",
    DNT: "1",
    Connection: "keep-alive",
    Cookie: fs.readFileSync("./clientCookie.txt", "utf-8"),
    "Upgrade-Insecure-Requests": "1",
    "Sec-Fetch-Dest": "document",
    "Sec-Fetch-Mode": "navigate",
    "Sec-Fetch-Site": "same-site",
    TE: "trailers",
    "Upgrade-Insecure-Requests": 1,
    "X-Requested-With": "XMLHttpRequest",
  };

  agent = new https.Agent({
    rejectUnauthorized: false,
  });

  constructor(io, elastic) {
    this.io = io;
    this.elastic = elastic;
    this.socketListeners();
  }

  socketListeners() {
    this.io.on("connection", async (socket) => {
      this.start();
      socket.on("selectCategoryItem", async (item) => {
        console.log("item", item);
        const resultsPage = await this.getCategory(item.link, item.referer);
        if (resultsPage) {
          this.io.emit("resultsListed");
          await this.startToFetchResults(resultsPage, item.link);
        }
      });
      socket.on("featuresSelected", (features) => {});
    });
  }

  async start() {
    try {
      await this.getCategory("/otomobil", "");
    } catch (err) {
      console.error("err", err);
    }
  }

  async getPostInfo(link, referer) {
    const htmlBody = await this.request(link, referer);
    fs.writeFile("post.html", htmlBody, () => {});
    const $ = cheerio.load(htmlBody);
    const vehicleInfoList = $("ul.classifiedInfoList li");
    const indexName = referer.replace("/", "");
    let ilanNo = "";
    const dataToAddToElastic = {};
    for (const info of vehicleInfoList) {
      const infoText = $(info).children("strong").text();
      if (infoText === "İlan No") {
        ilanNo = $(info).children("span").text();
      } else if (
        infoText === "Yıl" ||
        infoText === "Renk" ||
        infoText === "Kimden" ||
        infoText === "KM"
      ) {
        // elastic search'e ekleme
        const data = $(info).children("span").text();
        dataToAddToElastic[infoText] = data;
      }
    }
    const addedVehicle = await this.elastic.addVehicle(
      indexName,
      ilanNo,
      dataToAddToElastic
    );
  }

  async getResultsInPage($, referer) {
    const pageResults = $(".searchResultsItem td:first-child a");
    for (const r of pageResults) {
      await this.getPostInfo(r.attribs.href, referer);
    }
    this.elastic.getVehicle();
  }

  async startToFetchResults($, referer) {
    this.getResultsInPage($, referer);
    const postCount = $(
      "div.result-text-sub-group div:nth-child(3) span"
    ).text();
    if (+postCount <= 20) {
      return console.log("post count 20den küçük olduğu için bitti");
    }
    for (let i = 20; i < postCount; i += 20) {
      let $;
      const link = `${referer}?pagingOffset=${i}`;
      if (i > 20) {
        $ = await this.request(link, `${referer}?pagingOffset=${i - 20}`);
      } else {
        $ = await this.request(link, `${referer}`);
      }
      this.getResultsInPage($, link);
    }
  }

  async getCategory(link, referer) {
    const htmlBody = await this.request(link, referer);
    const $ = cheerio.load(htmlBody);
    const categories = $("div#searchCategoryContainer ul li a");
    if (categories.length === 0) {
      console.log("girdi");
      return $;
    }
    const array = [];
    for (const category of categories) {
      array.push({
        title: category.attribs.title,
        link: category.attribs.href,
      });
    }
    this.io.emit("category", array);
  }

  async request(link, referer) {
    return (
      await axios.get(this.rootUri + link, {
        headers: {
          ...this.headers,
          Referer: this.rootUri + referer,
        },
        httpAgent: this.agent,
        withCredentials: true,
        responseType: "text",
      })
    ).data;
  }
}

export default Scrapper;
