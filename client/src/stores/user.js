import { defineStore } from "pinia";
import axios from "axios";

const root = "http://localhost:3000/";

export const useUserStore = defineStore("user", {
  state: () => ({
    user: {},
    hasStarted: false,
  }),
  getters: {
    getUser(state) {
      return state.user;
    },
  },
  actions: {
    async fetchUser(token) {
      try {
        const user = await axios.get(`${root}users`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        console.log("user", user);
        this.user = user.data;
        this.hasStarted = true;
      } catch (error) {
        if (error.message === "jwt expired") localStorage.removeItem("token");
      }
    },

    async signin(body) {
      const resp = await axios.post(`${root}signin`, body);
      console.log("resp signin", resp);
      this.user = resp.data.user;
      localStorage.setItem("token", resp.data.accessToken);
    },

    async signup(body) {
      console.log("body", body);
      const resp = await axios.post(`${root}signup`, body);
      console.log("resp", resp);
      console.log("resp signup", resp);
      this.user = resp.data.user;
      localStorage.setItem("token", resp.data.accessToken);
    },

    async startControl() {
      try {
        if (localStorage.getItem("token")) {
          await this.fetchUser(localStorage.getItem("token"));
        }
        this.hasStarted = true;
      } catch (error) {
        this.hasStarted = true;
        console.error(error);
      }
    },
  },
});
