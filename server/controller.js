import { userModel } from "./models/user.js";
import { vehicleQueryModel, platformCookieModel } from "./models/query.js";
import { hashPassword, comparePasswords, signJWT } from "./helpers/auth.js";
import { authenticate } from "./middlewares/authentication.js";
import { parseCookies } from "./helpers/cookies.js";
import { asyncTimeout } from "./helpers/utils.js";

class Controller {
  constructor(router, elastic, scraper) {
    this.router = router;
    this.scraper = scraper;
    this.elastic = elastic;
    this.routes();
  }

  routes() {
    this.router.route("/").get(authenticate, this.home.bind(this));
    this.router.route("/cookie").post(authenticate, this.setCookie.bind(this));
    this.router.route("/signin").post(this.signin.bind(this));
    this.router.route("/signup").post(this.signup.bind(this));
    this.router
      .route("/categories")
      .post(authenticate, this.getCategory.bind(this));
    this.router.route("/fetch/:slug").get(authenticate, this.fetch.bind(this));
    this.router
      .route("/results")
      .post(authenticate, this.getResults.bind(this));
    this.router.route("/users").get(authenticate, this.getUser.bind(this));
    this.router.route("/queries").get(authenticate, this.getQueries.bind(this));
  }

  home(req, res, next) {
    res.end("Home");
  }

  async setCookie(req, res, next) {
    try {
      const userId = req.user.id;
      const stringifiedCookie = req.body.cookie;
      await platformCookieModel.findOneAndDelete({
        user: userId,
      });
      const newPlatformCookie = new platformCookieModel({
        user: userId,
        cookie: stringifiedCookie,
      });
      await newPlatformCookie.save();
      res.status(200);
      res.send({ status: true });
    } catch (error) {
      next(error);
    }
  }

  async signup(req, res, next) {
    try {
      const _password = await hashPassword(req.body.password);
      const newUser = new userModel({ ...req.body, password: _password });
      await newUser.save();
      const { password, ...user } = req.body;
      const token = signJWT({ id: newUser._id.toString() });
      res.status(201);
      res.send({ user, accessToken: token });
    } catch (error) {
      next(error);
    }
  }

  async signin(req, res, next) {
    try {
      const isUserExist = await userModel.findOne({ email: req.body.email });
      if (isUserExist) {
        if (await comparePasswords(req.body.password, isUserExist.password)) {
          const token = signJWT({ id: isUserExist._id.toString() });
          const { password, ...user } = isUserExist._doc;
          res.status(200);
          res.send({ accessToken: token, user });
        }
      }
    } catch (error) {
      next(error);
    }
  }

  async getCategory(req, res, next) {
    try {
      const item = req.body.item;
      const cookie = await platformCookieModel.findOne({ user: req.user.id });
      const result = await this.scraper.getCategory(
        item.link,
        item.referer,
        parseCookies(JSON.parse(cookie.cookie))
      );
      res.status(200);
      res.send(result);
    } catch (error) {
      next(error);
    }
  }

  async fetch(req, res, next) {
    try {
      const slug = req.params.slug;
      res.status(200);
      res.send((await this.elastic.search(slug)).hits);
    } catch (error) {
      next(error);
    }
  }

  async getResults(req, res, next) {
    try {
      const userId = req.user.id;
      const cookie = await platformCookieModel.findOne({ user: userId });
      const scraped = await this.scraper.startToScrapeResults(
        req.body.link,
        req.body.referer,
        parseCookies(JSON.parse(cookie.cookie))
      );
      if (scraped.success) {
        const slug = req.body.link.replace("/", "");
        if (scraped.isOnePage) {
          await asyncTimeout(5000);
          const results = (await this.elastic.search(slug)).hits;
          console.log(
            "İşlem başarıyla sonlandı. Sonuç sayısı -> ",
            results.length
          );
          const savedScrapy = new vehicleQueryModel({
            vehicle: slug,
            user: userId,
            count: results.length,
          });
          await savedScrapy.save();
          res.status(200);
          return res.send(results);
        }
        const results = (await this.elastic.search(slug)).hits;
        console.log(
          "İşlem başarıyla sonlandı. Sonuç sayısı -> ",
          results.length
        );
        const savedScrapy = new vehicleQueryModel({
          vehicle: slug,
          user: userId,
          count: results.length,
        });
        await savedScrapy.save();
        res.status(200);
        res.send(results);
      }
    } catch (error) {
      console.log("error", error);
      next(error);
    }
  }

  async getUser(req, res, next) {
    try {
      const id = req.user.id;
      const user = await userModel.findById(id);
      res.status(200);
      const { password, ...dataToSend } = user._doc;
      res.send(dataToSend);
    } catch (error) {
      next(error);
    }
  }

  async getQueries(req, res, next) {
    try {
      const userId = req.user.id;
      const queries = await vehicleQueryModel.find({ user: userId });
      if (queries.length > 0) {
        res.status(200);
        res.send(queries);
      }
    } catch (error) {
      next(error);
    }
  }
}

export default Controller;
