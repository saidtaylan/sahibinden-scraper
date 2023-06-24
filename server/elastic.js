import { Client } from "@elastic/elasticsearch";
import fs from "fs";

class Elastic {
  client = new Client({
    node: "http://127.0.0.1:9200",
    auth: {
      username: "elastic",
      password: "123456",
    },
  });

  async addVehicle(index, id, body) {
    console.log("body", body);
    return this.client.create({
      index,
      id,
      body,
    });
  }

  async search(index) {
    return (
      await this.client.search({
        index,
        body: {
          size: 15,
          query: {
            function_score: {
              query: { match_all: {} },
              functions: [
                {
                  script_score: {
                    script: {
                      source:
                        "(doc['KM'].value * -0.6 + doc['Yıl'].value * 0.3 + doc['Fiyat'].value * -0.3) + 1000000",
                    },
                  },
                },
              ],
              boost_mode: "replace",
            },
          },
          sort: [{ _score: { order: "desc" } }],
        },
      })
    ).hits.hits;
  }
}

/* const e = new Elastic();
(async () => {
  try {
    const data = await e.search("citroen-c-elysee-1.6-hdi-confort");
    console.log(
      "data",
      data.map((d) => d._source)
    );
  } catch (err) {
    console.error(err);
  }
})(); */
export default Elastic;
