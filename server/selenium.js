/* import { Builder, By, until } from "selenium-webdriver";
import { Options } from "selenium-webdriver/chrome.js";

class Scrapper {
  constructor(io) {
    this.io = io;
    io.on("connection", (socket) => {
      socket.on("selectCategoryItem", async (item) => {
        console.log("cateogry item came", item);
        const isCategoryExist = await this.getAndSendCategory(item);
        if (isCategoryExist === 0) {
          this.io.emit("categoriesEnd");
        }
      });
    });
  }

  async open() {
    try {
      const options = new Options();
      const myUserAgent =
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:109.0) Gecko/20100101 Firefox/114.0";
      options.addArguments(`user-agent=${myUserAgent}`);
      this.driver = await new Builder()
        .forBrowser("chrome")
        .setChromeOptions(options)
        .build();
      this.driver.win;

      const value = await this.getAndSendCategory("/otomobil");
      if (value === 0) {
        console.log("kategori seçimi bitti");
      }
    } catch (err) {
      console.error("err", err);
    }
  }

  async getCarsOnEveryPage() {}

  async getAndSendCategory(link) {
    await this.driver.get(`https://www.sahibinden.com${"/nissan"}`);
    await this.driver.wait(
      until.elementsLocated(By.css("div#searchCategoryContainer")),
      10000
    );

    const getCategoryLinksScript = `
      const links = document.querySelectorAll("div#searchCategoryContainer div:first-child div:first-child ul:first-child li a");
      const el = document.createElement('span')
      document.body.append(el)
      el.setAttribute('id', 'categoryList')
      el.innerHTML = "";
      for (let i=0;i<links.length;i++) {
        const link = links[i].getAttribute("href");
        const title = links[i].getAttribute("title");
        el.innerHTML += title+","
        el.innerHTML += link+"."
      }`;
    await this.driver.executeScript(getCategoryLinksScript);
    const categories = (
      await (await this.driver.findElement(By.id("categoryList"))).getText()
    )
      .split(".")
      .slice(0, -1);
    if (categories.length === 0) {
      return 0;
    }
    console.log("categories", categories);
    const array = [];
    for (const category of categories) {
      array.push({
        title: category.split(",")[0],
        link: category.split(",")[1],
      });
    }
    this.io.emit("category", array);
  }
}

export default Scrapper; */
