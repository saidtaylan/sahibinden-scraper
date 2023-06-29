import cheerio from "cheerio";
import axios from "axios";
import https from "https";
import platformHeaders from "./assets/platformHeaders.js";

class Scraper {
  results = [];
  rootUri = "https://sahibinden.com";

  agent = new https.Agent({
    rejectUnauthorized: false,
  });

  constructor(elastic) {
    this.elastic = elastic;
  }

  async getPostInfo(link, slug, platformCookie) {
    const referer = "/" + slug;
    const htmlBody = await this.request(link, referer, platformCookie);
    const $ = cheerio.load(htmlBody);
    const vehicleInfoList = $("ul.classifiedInfoList li");
    let ilanNo = "";
    const dataToAddToElastic = {};
    dataToAddToElastic["Fiyat"] = parseInt(
      $("div.classifiedInfo h3")
        .text()
        .replace(/\./g, "")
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

  async getResultsInPage($, slug, platformCookie) {
    const pageResults = $(
      "tr.searchResultsItem:not(.searchResultsPromoSuper) > td:first-child a:first-child"
    );
    for (const r of pageResults) {
      await this.getPostInfo(r.attribs.href, slug, platformCookie);
    }
  }

  async startToScrapeResults(link, referer, platformCookie) {
    const slug = link.replace("/", "");
    const htmlBody = await this.request(link, referer, platformCookie);
    const $ = cheerio.load(htmlBody);
    await this.elastic.deleteVehicle(slug);
    await this.getResultsInPage($, slug, platformCookie);
    const postCount = parseInt(
      $("div.result-text-sub-group div:nth-child(3) span").text().split(" ")[0]
    );
    if (+postCount <= 20) {
      return true;
    }
    for (let i = 20; i < postCount; i += 20) {
      let $$;
      let a;
      if (i === 20) {
        a = await this.request(
          `${link}?pagingOffset=${i}`,
          `${link}`,
          platformCookie
        );
        $$ = cheerio.load(a);
      } else {
        a = await this.request(
          `${link}?pagingOffset=${i}`,
          `${link}?pagingOffset=${i - 20}`,
          platformCookie
        );
        $$ = cheerio.load(a);
      }
      await this.getResultsInPage($$, slug, platformCookie);
    }
    return true;
  }

  async getCategory(link, referer, platformCookie) {
    const htmlBody = await this.request(link, referer, platformCookie);
    const $ = cheerio.load(htmlBody);
    const categories = $("div#searchCategoryContainer ul li a");
    if (categories.length === 0) {
      const a = $("div#search_cats ul li:last-child div a");
      if (a.attr()["href"] === link) {
        link = a.attr()["href"];
      }
      return { toBeContinue: false, result: { link, referer } };
    }
    const array = [];
    for (const category of categories) {
      array.push({
        title: category.attribs.title,
        link: category.attribs.href,
      });
    }
    return { toBeContinue: true, result: array };
  }

  async request(link, referer, platformCookie) {
    try {
      const resp = await axios.get(this.rootUri + link, {
        headers: {
          ...{ ...platformHeaders, Cookie: platformCookie },
          Referer: this.rootUri + referer,
        },
        httpAgent: this.agent,
        withCredentials: true,
      });
      return resp.data;
    } catch (error) {
      console.error(error);
    }
  }
}

export default Scraper;
