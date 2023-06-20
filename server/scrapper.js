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

  constructor(io) {
    this.io = io;
    io.on("connection", async (socket) => {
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
    const vehicleInfoList = $("ul.classifiedInfoList li strong");
    for (const info of vehicleInfoList) {
      const infoText = $(info).text();
      if (
        infoText === "Yıl" ||
        infoText === "Renk" ||
        infoText === "Kimden" ||
        infoText === "KM"
      ) {
        // elastic search'e ekleme
      }
    }
  }

  async getResultsInPage($, referer) {
    const pageResults = $(".searchResultsItem td:first-child a");
    for (const r of pageResults) {
      await this.getPostInfo(r.attribs.href, referer);
    }
  }

  async startToFetchResults($, referer) {
    this.getResultsInPage($, referer);
    const navigationButtonsWithoutCurrent = $("ul.pageNaviButtons li a");
    //navigationButtonsWithoutCurrent.forEach((b) => {});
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
}

export default Scrapper;
