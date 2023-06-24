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
      socket.on("selectCategoryItem", async (item) => {
        const resultsPage = await this.getCategory(item.link, item.referer);
        if (resultsPage) {
          await this.startToFetchResults(resultsPage, item.link);
        }
      });
      socket.on("startScraping", async () => {
        await this.startScraping();
      });

      socket.on("startFetching", async (index) => {
        console.log("index", index);
        await this.fetching(index);
      });
    });
  }

  async startScraping() {
    try {
      await this.getCategory("/otomobil", "");
    } catch (err) {}
  }

  async fetching(index) {
    this.io.emit("results", await this.elastic.search(index));
  }

  async getPostInfo(link, slug) {
    const referer = "/" + slug;
    const htmlBody = await this.request(link, referer);
    const $ = cheerio.load(htmlBody);
    const vehicleInfoList = $("ul.classifiedInfoList li");
    let ilanNo = "";
    const dataToAddToElastic = {};
    dataToAddToElastic["Fiyat"] = parseInt(
      $("div.classifiedInfo h3")
        .text()
        .replace(".", "")
        .replace("TL", "")
        .trim()
    );
    dataToAddToElastic["Link"] = link;
    for (const info of vehicleInfoList) {
      const infoText = $(info).children("strong").text();
      if (infoText === "Ağır Hasar Kayıtlı") {
        if ($(info).children("span").text() === "Evet") {
          return;
        }
      } else if (infoText === "İlan No") {
        ilanNo = $(info).children("span").text();
      } else if (
        infoText === "Yıl" ||
        infoText === "Vites" ||
        infoText === "KM"
      ) {
        let data = $(info).children("span").text();
        data = data.replace(".", "");
        data = data.trim();
        if (!isNaN(data)) {
          data = parseInt(data);
        }
        dataToAddToElastic[infoText] = data;
      }
    }
    const addedVehicle = await this.elastic.addVehicle(
      slug,
      ilanNo,
      dataToAddToElastic
    );
    console.log("addedVehicle", addedVehicle);
  }

  async getResultsInPage($, slug) {
    const pageResults = $(
      "tr.searchResultsItem:not(.searchResultsPromoSuper) > td:first-child a:first-child"
    );
    for (const r of pageResults) {
      await this.getPostInfo(r.attribs.href, slug);
    }
  }

  async startToFetchResults($, referer) {
    const slug = referer.replace("/", "");
    await this.getResultsInPage($, slug);
    const postCount = parseInt(
      $("div.result-text-sub-group div:nth-child(3) span").text().split(" ")[0]
    );
    if (+postCount <= 20) {
      this.io.emit("results", await this.elastic.search(slug));
    }
    for (let i = 20; i < postCount; i += 20) {
      let $$;
      let a;
      const link = `${referer}?pagingOffset=${i}`;
      if (i > 20) {
        a = await this.request(link, `${referer}?pagingOffset=${i - 20}`);
        $$ = cheerio.load(a);
      } else {
        a = await this.request(link, `${referer}`);
        $$ = cheerio.load(a);
      }
      await this.getResultsInPage($$, slug);
    }
    this.io.emit("results", await this.elastic.search(slug));
  }

  async getCategory(link, referer) {
    const htmlBody = await this.request(link, referer);
    const $ = cheerio.load(htmlBody);
    const categories = $("div#searchCategoryContainer ul li a");
    console.log("categories", categories);
    if (categories.length === 0) {
      return $;
    }
    console.log("selam");
    const array = [];
    for (const category of categories) {
      array.push({
        title: category.attribs.title,
        link: category.attribs.href,
      });
    }
    console.log("merhaba");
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
