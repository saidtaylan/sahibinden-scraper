import { Client } from "@elastic/elasticsearch";

class Elastic {
  client = new Client({
    node: "http://127.0.0.1:9200",
    auth: {
      username: "elastic",
      password: "123456",
    },
  });

  async addVehicle(index, id, body) {
    console.log("id", id);
    await this.client.create({
      index,
      id,
      body,
    });
  }

  async delete(index) {
    const isExist = await this.client.indices.exists([index]);
    if (isExist.body) {
      await this.client.indices.delete({ index });
      return 1;
    }
    return -1;
  }

  async search(index) {
    return (
      await this.client.search({
        index,
        body: {
          size: 50,
          query: {
            function_score: {
              query: { match_all: {} },
              functions: [
                {
                  script_score: {
                    script: {
                      source:
                        "(doc['KM'].value * -0.55 + doc['Yıl'].value * 0.25 + doc['Fiyat'].value * -0.4) + 100000000",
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
    ).hits;
  }

  async deleteVehicle(index) {
    if (await this.client.indices.exists({ index })) {
      return this.client.indices.delete({ index });
    }
  }
}

export default Elastic;
