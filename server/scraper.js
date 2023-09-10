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

  constructor() {
    //this.elastic = elastic;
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

const a = new Scraper();
a.request(
  "https://www.sahibinden.com/audi",
  "https://www.sahibinden.com/otomobil",
  parseCookies([
    {
      name: "cdid",
      value: "6ML8y2snkO6fMBj56484cdf6",
      domain: ".sahibinden.com",
      hostOnly: false,
      path: "/",
      secure: true,
      httpOnly: false,
      sameSite: "no_restriction",
      session: false,
      firstPartyDomain: "",
      partitionKey: null,
      expirationDate: 1781033078,
      storeId: null,
    },
    {
      name: "__ssid",
      value: "2664898496a0084216646a16ad25f71",
      domain: ".sahibinden.com",
      hostOnly: false,
      path: "/",
      secure: false,
      httpOnly: false,
      sameSite: "no_restriction",
      session: false,
      firstPartyDomain: "",
      partitionKey: null,
      expirationDate: 1812655480,
      storeId: null,
    },
    {
      name: "nwsh",
      value: "std",
      domain: ".sahibinden.com",
      hostOnly: false,
      path: "/",
      secure: false,
      httpOnly: false,
      sameSite: "no_restriction",
      session: false,
      firstPartyDomain: "",
      partitionKey: null,
      expirationDate: 1721851446,
      storeId: null,
    },
    {
      name: "kno",
      value: "aJ1nYkF_Pe6RHe0R1RdxYHw",
      domain: ".sahibinden.com",
      hostOnly: false,
      path: "/",
      secure: false,
      httpOnly: false,
      sameSite: "no_restriction",
      session: false,
      firstPartyDomain: "",
      partitionKey: null,
      expirationDate: 1784922107,
      storeId: null,
    },
    {
      name: "showPremiumBanner",
      value: "false",
      domain: ".sahibinden.com",
      hostOnly: false,
      path: "/",
      secure: false,
      httpOnly: false,
      sameSite: "no_restriction",
      session: false,
      firstPartyDomain: "",
      partitionKey: null,
      expirationDate: 1717961079,
      storeId: null,
    },
    {
      name: "shuid",
      value: "cW6EAkWwYlppaXMEARMFdRA",
      domain: ".sahibinden.com",
      hostOnly: false,
      path: "/",
      secure: false,
      httpOnly: false,
      sameSite: "no_restriction",
      session: true,
      firstPartyDomain: "",
      partitionKey: null,
      storeId: null,
    },
    {
      name: "dopingPurchase",
      value: "false",
      domain: ".sahibinden.com",
      hostOnly: false,
      path: "/",
      secure: false,
      httpOnly: false,
      sameSite: "no_restriction",
      session: true,
      firstPartyDomain: "",
      partitionKey: null,
      storeId: null,
    },
    {
      name: "OptanonConsent",
      value:
        "isGpcEnabled=0&datestamp=Fri+Aug+18+2023+11%3A40%3A37+GMT%2B0300+(GMT%2B03%3A00)&version=6.22.0&isIABGlobal=false&hosts=&consentId=85630474-e4d2-4b82-9b04-f55fa9fc3c77&interactionCount=2&landingPath=NotLandingPage&groups=C0001%3A1%2CC0002%3A0%2CC0003%3A0%2CC0004%3A0&AwaitingReconsent=false&geolocation=%3B",
      domain: ".sahibinden.com",
      hostOnly: false,
      path: "/",
      secure: false,
      httpOnly: false,
      sameSite: "lax",
      session: false,
      firstPartyDomain: "",
      partitionKey: null,
      expirationDate: 1723884037,
      storeId: null,
    },
    {
      name: "MDR",
      value: "20230617",
      domain: ".sahibinden.com",
      hostOnly: false,
      path: "/",
      secure: false,
      httpOnly: false,
      sameSite: "no_restriction",
      session: true,
      firstPartyDomain: "",
      partitionKey: null,
      storeId: null,
    },
    {
      name: "vid",
      value: "862",
      domain: ".sahibinden.com",
      hostOnly: false,
      path: "/",
      secure: true,
      httpOnly: false,
      sameSite: "no_restriction",
      session: false,
      firstPartyDomain: "",
      partitionKey: null,
      expirationDate: 1781033078,
      storeId: null,
    },
    {
      name: "myPriceHistorySplashClosed",
      value: "1",
      domain: ".sahibinden.com",
      hostOnly: false,
      path: "/",
      secure: false,
      httpOnly: false,
      sameSite: "no_restriction",
      session: false,
      firstPartyDomain: "",
      partitionKey: null,
      expirationDate: 2002380656,
      storeId: null,
    },
    {
      name: "_ga_CVPS3GXE1Z",
      value: "GS1.1.1692348030.96.1.1692348037.53.0.0",
      domain: ".sahibinden.com",
      hostOnly: false,
      path: "/",
      secure: false,
      httpOnly: false,
      sameSite: "no_restriction",
      session: false,
      firstPartyDomain: "",
      partitionKey: null,
      expirationDate: 1755420037,
      storeId: null,
    },
    {
      name: "_ga",
      value: "GA1.1.2013756981.1686425081",
      domain: ".sahibinden.com",
      hostOnly: false,
      path: "/",
      secure: false,
      httpOnly: false,
      sameSite: "no_restriction",
      session: false,
      firstPartyDomain: "",
      partitionKey: null,
      expirationDate: 1755420037,
      storeId: null,
    },
    {
      name: "_gcl_au",
      value: "1.1.68326786.1686425081",
      domain: ".sahibinden.com",
      hostOnly: false,
      path: "/",
      secure: false,
      httpOnly: false,
      sameSite: "no_restriction",
      session: false,
      firstPartyDomain: "",
      partitionKey: null,
      expirationDate: 1694201081,
      storeId: null,
    },
    {
      name: "__cf_bm",
      value:
        "4kvI18zWhZ0ZFEoDja9_x5j2VLrwXCApwkYDusUZSQo-1692348029-0-AWSo+FQ3FMl7wEKW+vaquwXDSEpFHR4+adb+Obo3lxw0PcArezt4SnWOqWEv38wqWShzFiEMhrqRGfj/O5o/rp4=",
      domain: ".sahibinden.com",
      hostOnly: false,
      path: "/",
      secure: true,
      httpOnly: true,
      sameSite: "no_restriction",
      session: false,
      firstPartyDomain: "",
      partitionKey: null,
      expirationDate: 1692349829,
      storeId: null,
    },
    {
      name: "acc_type",
      value: "bireysel_uye",
      domain: ".sahibinden.com",
      hostOnly: false,
      path: "/",
      secure: false,
      httpOnly: false,
      sameSite: "no_restriction",
      session: false,
      firstPartyDomain: "",
      partitionKey: null,
      expirationDate: 1784922107,
      storeId: null,
    },
    {
      name: "cf_clearance",
      value:
        "Bs3Fc0nyJdKTRztcUzrl2eFljwbJA.ErrLh4XeCZg5Y-1692348030-0-1-1c4631c2.68a7f6e4.4b476e22-0.2.1692348030",
      domain: ".sahibinden.com",
      hostOnly: false,
      path: "/",
      secure: true,
      httpOnly: true,
      sameSite: "no_restriction",
      session: false,
      firstPartyDomain: "",
      partitionKey: null,
      expirationDate: 1723884030,
      storeId: null,
    },
    {
      name: "csid",
      value:
        "a0WW5ZSwhuJuU5x02h9ULcqDSkO692mzaGsQ1CxyXQSYw1-SmX9kVEtLqA8AT4afdvYfXeRCY-bPrNYUce9PQAIS9xZRVws47b9nnOrq3rLITV-VGWZb0CDEZLzsJyrD5YO7ywmKaHIaALVBuSPY5A6Z3TFHHOgCvE6NKSHnwmQf1psQm2ZSS1yuGD0JqxeW-izzb6oqHZubGdZaHYlZfqFApM23iYarmEJlPOVnxLW5ajAAP_0ryRG-ogA1EXgv1p0KxtM2X4RCZiMSFJQS-EvzihFCYlip1MmJ29_PpYDablsZtzgwRRR5W3a3khN0RxRkEILuT01YavR3P4awlm7wi-_XU34MkOBaFsUtwmTOmCjLInDl_0ZdBSaPUtwDD4iOminZSLv8xnXoV39kxTR1v9-MYIIlOowLGj9Ot8yLWtct6yycEYPWSkm8vikBKJ536hij2Dppb6IFFop3UIZW-ghVnmyHPD2G-VX-lilfh3gNq9Lz7oTSuzkP0P69qsHFBlwYV_FS2cUfNNDDNXzST9Ntb3Fy_vt1euWL8mqos0QtYL0NoXjMA-VwNHch60Tz2zygEplIICmV21tyKvQIxbK_K2i-a0CGXEJu3AM9hVDICk4tziKKJHVUVzytygUMVya7aF05vtcSlSNdEkY4I1jJLKVuDXQCJbDhyK4",
      domain: ".sahibinden.com",
      hostOnly: false,
      path: "/",
      secure: true,
      httpOnly: false,
      sameSite: "no_restriction",
      session: false,
      firstPartyDomain: "",
      partitionKey: null,
      expirationDate: 1692348929,
      storeId: null,
    },
    {
      name: "csls",
      value:
        "_dlJSRY2hivfJJoqdUnuNjrWOFbbR8AmAKHInZCPHXQpHv20xPCJgTMgpY3jTd2Ldntk2cnsnp9xIolGA52ilnkCjIT3mOflK7h4S6Bhi6ivQTK6chNVzCWW-QVSkRN0hHNViYMI5pcG-zLsADjXvoAE9CeiyWtnfmaESmEM6rGEzktmLIR9ALJEggC48m1fz-Zt3rQBVA-QWBaBR5k10C8kUNJsbUXY_zH9pzaeBQk",
      domain: ".sahibinden.com",
      hostOnly: false,
      path: "/",
      secure: true,
      httpOnly: false,
      sameSite: "no_restriction",
      session: false,
      firstPartyDomain: "",
      partitionKey: null,
      expirationDate: 1717947943,
      storeId: null,
    },
    {
      name: "csss",
      value:
        "Fhwd6H_Um5c7Cy1V2Lkx_lIaRpdUPDQkXhoaaWNJeTCKn2-o0zM7A5TbqyxpgNRuu69cMeF4hzdpIQGcQIZ9MrdeAczfIDjZDTj0J-gRctP9zieGL4-Lj8qihxzdIn8FJr_t5FHF0wC88mcjqJTM53sb_xb59xieYSEDTKzi3Nz_EPGzEMI7vESnuLDTX7Zs543FtNZVClJloeJPcpHKPrrfXXCnAxJi6pj5QrKCr1A",
      domain: ".sahibinden.com",
      hostOnly: false,
      path: "/",
      secure: true,
      httpOnly: false,
      sameSite: "no_restriction",
      session: false,
      firstPartyDomain: "",
      partitionKey: null,
      expirationDate: 1692349829,
      storeId: null,
    },
    {
      name: "dp",
      value: "1680*1050-landscape",
      domain: ".sahibinden.com",
      hostOnly: false,
      path: "/",
      secure: false,
      httpOnly: false,
      sameSite: "no_restriction",
      session: false,
      firstPartyDomain: "",
      partitionKey: null,
      expirationDate: 1692348929,
      storeId: null,
    },
    {
      name: "gcd",
      value: "20230818114036",
      domain: ".sahibinden.com",
      hostOnly: false,
      path: "/",
      secure: false,
      httpOnly: false,
      sameSite: "no_restriction",
      session: true,
      firstPartyDomain: "",
      partitionKey: null,
      storeId: null,
    },
    {
      name: "geoipCity",
      value: "konya",
      domain: ".sahibinden.com",
      hostOnly: false,
      path: "/",
      secure: false,
      httpOnly: false,
      sameSite: "no_restriction",
      session: false,
      firstPartyDomain: "",
      partitionKey: null,
      expirationDate: 1692351629,
      storeId: null,
    },
    {
      name: "geoipIsp",
      value: "turkcell_superonline",
      domain: ".sahibinden.com",
      hostOnly: false,
      path: "/",
      secure: false,
      httpOnly: false,
      sameSite: "no_restriction",
      session: false,
      firstPartyDomain: "",
      partitionKey: null,
      expirationDate: 1692351629,
      storeId: null,
    },
    {
      name: "getPurchase",
      value: "false",
      domain: ".sahibinden.com",
      hostOnly: false,
      path: "/",
      secure: false,
      httpOnly: false,
      sameSite: "no_restriction",
      session: true,
      firstPartyDomain: "",
      partitionKey: null,
      storeId: null,
    },
    {
      name: "lastVisit",
      value: "20230818",
      domain: ".sahibinden.com",
      hostOnly: false,
      path: "/",
      secure: false,
      httpOnly: false,
      sameSite: "no_restriction",
      session: true,
      firstPartyDomain: "",
      partitionKey: null,
      storeId: null,
    },
    {
      name: "MS1",
      value: "https://www.google.com/",
      domain: ".sahibinden.com",
      hostOnly: false,
      path: "/",
      secure: false,
      httpOnly: false,
      sameSite: "no_restriction",
      session: false,
      firstPartyDomain: "",
      partitionKey: null,
      expirationDate: 1718047480,
      storeId: null,
    },
    {
      name: "OptanonAlertBoxClosed",
      value: "2023-06-15T14:47:32.539Z",
      domain: ".sahibinden.com",
      hostOnly: false,
      path: "/",
      secure: false,
      httpOnly: false,
      sameSite: "lax",
      session: false,
      firstPartyDomain: "",
      partitionKey: null,
      expirationDate: 1718376452,
      storeId: null,
    },
    {
      name: "rememberedUserName",
      value: "mtaylan686",
      domain: ".sahibinden.com",
      hostOnly: false,
      path: "/",
      secure: false,
      httpOnly: false,
      sameSite: "no_restriction",
      session: false,
      firstPartyDomain: "",
      partitionKey: null,
      expirationDate: 1707900036,
      storeId: null,
    },
    {
      name: "st",
      value:
        "b2d46e14092be40df9ee8834aacc3aa5d7c44b2ddd9354130db937e1af171edfaf248ec14f064e3b7db065ad30ce5cb28f52cb66e7d0bb7f0",
      domain: ".sahibinden.com",
      hostOnly: false,
      path: "/",
      secure: true,
      httpOnly: true,
      sameSite: "no_restriction",
      session: false,
      firstPartyDomain: "",
      partitionKey: null,
      expirationDate: 1692434436,
      storeId: null,
    },
    {
      name: "ulfuid",
      value: "null",
      domain: ".sahibinden.com",
      hostOnly: false,
      path: "/",
      secure: false,
      httpOnly: false,
      sameSite: "no_restriction",
      session: false,
      firstPartyDomain: "",
      partitionKey: null,
      expirationDate: 1692348936,
      storeId: null,
    },
    {
      name: "userLastSearchSplashClosed",
      value: "true",
      domain: ".sahibinden.com",
      hostOnly: false,
      path: "/",
      secure: false,
      httpOnly: false,
      sameSite: "no_restriction",
      session: false,
      firstPartyDomain: "",
      partitionKey: null,
      expirationDate: 1721803292,
      storeId: null,
    },
    {
      name: "userType",
      value: "yeni_bireysel",
      domain: ".sahibinden.com",
      hostOnly: false,
      path: "/",
      secure: false,
      httpOnly: false,
      sameSite: "no_restriction",
      session: true,
      firstPartyDomain: "",
      partitionKey: null,
      storeId: null,
    },
    {
      name: "xsrf-token",
      value: "1651d018efe427294714afe43d12d0aa2130d3e5",
      domain: ".sahibinden.com",
      hostOnly: false,
      path: "/",
      secure: false,
      httpOnly: false,
      sameSite: "no_restriction",
      session: true,
      firstPartyDomain: "",
      partitionKey: null,
      storeId: null,
    },
  ])
);

// export default Scraper;
