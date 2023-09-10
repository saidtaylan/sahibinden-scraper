import cheerio from "cheerio";
import axios from "axios";
import httpsProxyAgent from "https-proxy-agent";
import { Agent } from "https";
import platformHeaders from "./assets/platformHeaders.js";
import { websocket } from "./events.js";
import { parseCookies } from "./helpers/cookies.js";

class Scraper {
  rootUri = "https://sahibinden.com";
  itemCount = 50;
  agent = new httpsProxyAgent({});

  constructor(elastic) {
    this.elastic = elastic;
  }

  async getPostInfo(htmlBody, link, slug) {
    const $ = cheerio.load(htmlBody);
    const listItems = $("ul.classifiedInfoList li strong");
    let orderAgirHasar;
    listItems.filter((index, element) => {
      if ($(element).text().includes("Ağır")) {
        orderAgirHasar = index;
      }
    });
    const agirHasar = $(
      `ul.classifiedInfoList li:nth-child(${orderAgirHasar + 1}) span`
    )
      .text()
      .trim();
    if (agirHasar == "Hayır") {
      const ilanNo = $("ul.classifiedInfoList li:nth-child(1) span").text();
      const dataToAddToElastic = {};
      dataToAddToElastic["Fiyat"] = parseInt(
        $("div.classifiedInfo h3")
          .text()
          .replace(/\./g, "")
          .replace("TL", "")
          .trim()
      );
      dataToAddToElastic["ilanNo"] = ilanNo;
      dataToAddToElastic["Link"] = link;

      for (let i = 0; i < listItems.length; i++) {
        const itemText = $(listItems[i]).text().trim();
        if (itemText == "Yıl" || itemText == "KM" || itemText == "Vites") {
          let data = $(`ul.classifiedInfoList li:nth-child(${i + 1}) span`)
            .text()
            .replace(/\./g, "")
            .trim();
          if (!isNaN(data)) {
            data = parseInt(data);
          }
          dataToAddToElastic[itemText] = data;
        }
      }
      await this.elastic.addVehicle(slug, ilanNo, dataToAddToElastic);
    }
  }

  async getResultsInPage($, slug, platformCookie, pageCount) {
    const referer = "/" + slug;
    const pageResults = $(
      "tr.searchResultsItem:not(.searchResultsPromoSuper) > td:first-child a:first-child"
    );
    let len = pageResults.length;
    for (let i = 0; i < len; i += 5) {
      let promises = [];
      for (let k = i; k < i + 5; k++) {
        if (k === len) {
          break;
        }
        console.log("pageResults[k].attribs.href", pageResults[k].attribs.href);
        promises.push(
          this.request(pageResults[k].attribs.href, referer, platformCookie)
        );
        websocket.socket.emit("scrapedOne", pageCount * this.itemCount + k + 1);
      }
      const htmlBodies = await Promise.all(promises);
      for (let k = 0; k < htmlBodies.length; k++) {
        await this.getPostInfo(
          htmlBodies[k],
          pageResults[i + k].attribs.href,
          slug
        );
      }
      promises = [];
    }
  }

  async startToScrapeResults(link, referer, platformCookie) {
    const slug = link.replace("/", "");
    const htmlBody = await this.request(
      `${link}?pagingSize=${this.itemCount}`,
      referer,
      platformCookie
    );
    const $ = cheerio.load(htmlBody);
    await this.elastic.deleteVehicle(slug);
    const postCount = parseInt(
      $("div.result-text-sub-group div:nth-child(3) span")
        .text()
        .replace(/\./g, "")
        .split(" ")[0]
    );
    websocket.socket.emit("postCount", postCount);
    let pageCount = 0;
    if (postCount <= this.itemCount) {
      await this.getResultsInPage($, slug, platformCookie, pageCount);
      return { success: true, isOnePage: true };
    }
    await this.getResultsInPage($, slug, platformCookie, pageCount);
    for (let i = this.itemCount; i < postCount; i += this.itemCount) {
      pageCount++;
      let $$;
      let a;
      if (i === this.itemCount) {
        a = await this.request(
          `${link}?pagingOffset=${i}&pagingSize=${this.itemCount}`,
          `${link}?pagingSize=${this.itemCount}`,
          platformCookie
        );
        $$ = cheerio.load(a);
      } else {
        a = await this.request(
          `${link}?pagingOffset=${i}&pagingSize=${this.itemCount}`,
          `${link}?pagingOffset=${i - this.itemCount}&pagingSize=${
            this.itemCount
          }`,
          platformCookie
        );
        $$ = cheerio.load(a);
      }
      console.log("page başladı");
      await this.getResultsInPage($$, slug, platformCookie, pageCount);
      console.log("page bitti");
    }
    return { success: true, isOnePage: false };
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
          ...{
            ...platformHeaders,
            Cookie: platformCookie || {},
          },
          Referer: this.rootUri + referer,
        },
        httpAgent: this.agent,
        proxy: {
          protocol: "http",
          port: "3128",
          host: "ip172-18-0-141-cjfifa8gftqg00fm1e10-3128.direct.labs.play-with-docker.com",
          auth: {
            username: "root",
            password: "1234",
          },
        },
        withCredentials: true,
      });
      // send special error message to client if cloudflare detect us
      return resp.data;
    } catch (error) {
      if (error.code.includes("BAD_REQUEST")) {
        throw new Error("cf");
      }
      throw error;
    }
  }
}

export default Scraper;
