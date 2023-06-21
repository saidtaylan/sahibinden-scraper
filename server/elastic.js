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
    return this.client.create({
      index,
      id,
      body,
    });
  }

  async getVehicle(index, id) {
    const data = await this.client.get({
      index,
      id,
    });
    console.log("data", data);
    return data;
  }
}

export default Elastic;
