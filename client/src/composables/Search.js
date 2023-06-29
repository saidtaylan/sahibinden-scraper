import { ref } from "vue";
import axios from "axios";
import { useSearchStore } from "../stores/search";
import router from "../router/index";

const categories = ref([]);
const selectedCategories = ref([]);
const vehicleType = ref("");
const process = ref({});

const root = "http://localhost:3000/";

const selectCategory = async (vehicleType, event) => {
  let referer;
  if (selectedCategories.value.length === 0) {
    referer = `/kategori/${vehicleType}`;
  } else {
    referer = selectedCategories.value[selectedCategories.value.length - 1];
  }
  selectedCategories.value.push(event.target.value);
  const resp = await axios.post(
    `${root}get-category`,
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
    const searchStore = useSearchStore();
    searchStore.setResults(results.data);
    searchStore.setVehicle(resp.data.result.link.replace("/", ""));
    router.push({ name: "results" });
  } else {
    categories.value.push(resp.data.result);
  }
};
const startScraping = async (event) => {
  vehicleType.value = event.target.value;
  process.value.hasStarted = true;
  process.value.type = true;
  const resp = await axios.post(
    `${root}get-category`,
    {
      item: { link: "/" + event.target.value, referer: "" },
    },
    {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    }
  );
  categories.value.push(resp.data.result);
};

const startFetching = async () => {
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

export {
  selectCategory,
  categories,
  vehicleType,
  selectedCategories,
  process,
  startScraping,
  startFetching,
};
