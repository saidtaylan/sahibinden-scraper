import { ref } from "vue";
import axios from "axios";
import { useSearchStore } from "../stores/search";
import router from "../router/index";
import { websocket } from "../events.js";

export const categories = ref([]);
export const selectedCategories = ref([]);
export const vehicleType = ref("");
export const process = ref({});
export const postCount = ref(0);
export const scrapedPostCount = ref(0);
export const error = ref("");

const root = "http://localhost:3000/";

export const listenSocket = () => {
  websocket.addListener("postCount", (count) => {
    postCount.value = count;
  });
  websocket.addListener("scrapedOne", (count) => {
    console.log("count", count);
    scrapedPostCount.value = count;
  });
};

export const getResults = async () => {
  try {
    const link = selectedCategories.value[selectedCategories.value.length - 1];
    const results = await axios.post(
      `${root}results`,
      { link },
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      }
    );
    setResults(results.data, link);
  } catch (err) {
    error.value = err.response.data.message;
  }
};

export const selectCategory = async (vehicleType, event) => {
  try {
    let referer;
    if (selectedCategories.value.length === 0) {
      referer = `/kategori/${vehicleType}`;
    } else {
      referer = selectedCategories.value[selectedCategories.value.length - 1];
    }
    selectedCategories.value.push(event.target.value);
    const resp = await axios.post(
      `${root}categories`,
      {
        item: { link: event.target.value, referer },
      },
      { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
    );
    if (resp.data.toBeContinue === false) {
      const results = await axios.post(`${root}results`, resp.data.result, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      setResults(results.data, resp.data.result.link);
    } else {
      categories.value.push(resp.data.result);
    }
  } catch (err) {
    error.value = err.response.data.message;
  }
};

const setResults = (results, link) => {
  console.log("results", results);
  console.log("link", link);
  const searchStore = useSearchStore();
  searchStore.setResults(results);
  searchStore.setVehicle(link.replace("/", ""));
  router.push({ name: "results" });
};

export const startScraping = async (event) => {
  try {
    vehicleType.value = event.target.value;
    process.value.hasStarted = true;
    process.value.type = true;
    const resp = await axios.post(
      `${root}categories`,
      {
        item: { link: "/" + event.target.value, referer: "" },
      },
      {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      }
    );
    categories.value.push(resp.data.result);
    console.log("resp", resp);
  } catch (err) {
    error.value = err.response.data.message;
  }
};

export const startFetching = async () => {
  process.value.hasStarted = true;
  process.value.type = false;
  const searchStore = useSearchStore();
  searchStore.setVehicle(document.getElementById("fetching-index").value);
  const results = await axios.get(
    `${root}fetch/${document.getElementById("fetching-index").value}`,
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    }
  );
  console.log("results", results);
  searchStore.setResults(results.data);
  router.push({ name: "results" });
};
