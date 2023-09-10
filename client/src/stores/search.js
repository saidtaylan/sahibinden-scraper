import { defineStore } from "pinia";

const serverURL = "http://localhost:3000";

export const useSearchStore = defineStore("search", {
  state: () => ({
    results: [],
    vehicle: "",
  }),
  getters: {
    getResults(state) {
      if (localStorage.getItem("results")) {
        return JSON.parse(localStorage.getItem("results"));
      }
      return state.results;
    },
    getVehicle(state) {
      return state.vehicle;
    },
  },
  actions: {
    setResults(results) {
      this.results = results;
      localStorage.setItem("results", JSON.stringify(this.results.reverse()));
    },
    setVehicle(value) {
      this.vehicle = value;
      localStorage.setItem("vehicle", value);
    },
  },
});
