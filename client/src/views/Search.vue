<script setup>
import { ref } from "vue"
import * as composable from "../composables/Search.js"
import { Tabs, Tab } from "flowbite-vue"


const { selectCategory,
  categories,
  vehicleType,
  process,
  startScraping,
  startFetching } = composable

const activeTab = ref('scraping')


</script>

<template>
  <div class="flex justify-evenly  items-center h-screen w-screen px-10">
    <div>
      <div class="">
        <tabs variant="underline" v-model="activeTab" class="p-5">
          <tab name="scraping" title="Araç Tarama">
            <div class="mx-auto w-1/2">
              <select @change="(event) => startScraping(event)">
                <option disabled selected>Araç tipi</option>
                <option value="otomobil">Otomobil</option>
                <option value="arazi-suv-pickup">SUV</option>
              </select>
            </div>
          </tab>
          <tab name="fetching" title="Araç Sorgulama" class="w-96">
            <p class="text-gray-500 dark:text-gray-400">Daha önceden taradığınız ve henüz listenizen silmediğiniz
              bir
              aracın adını girerek sonuçları görüntüleyebilirsiniz.</p>
            <div class="mx-auto w-1/2 flex justify-center items-center gap-x-1">
              <input placeholder="Araç model girin..." type="text" id="fetching-index" class="h-10" />
              <button class="bg-blue-500 hover:bg-blue-700 text-white font-bold py-1 px-4 h-10"
                @click="() => startFetching()">Sorgula
              </button>
            </div>
          </tab>
        </tabs>
      </div>

      <div class="flex items-center justify-center gap-2 flex-col w-1/2" v-if="process.type">
        <h2 class="text-4xl font-extrabold dark:text-white">Kategori Seçimi</h2>
        <div class="flex flex-col gap-2">
          <template v-for="category in categories">
            <select @change="(event) => selectCategory(vehicleType, event)">
              <option disabled selected>Birini seçin</option>
              <option v-for="item in category" :value="item.link">{{ item.title }}</option>
            </select>
          </template>
        </div>
      </div>
    </div>
    <button type="button"
      class="text-white bg-gradient-to-r from-blue-500 via-blue-600 to-blue-700 hover:bg-gradient-to-br focus:ring-4 focus:outline-none focus:ring-blue-300 dark:focus:ring-blue-800 font-medium rounded-lg text-sm px-5 py-2.5 text-center mr-2 mb-2">
      <router-link :to="{ name: 'results' }">
        Son sonuçları gör
      </router-link>
    </button>
  </div>
</template>
