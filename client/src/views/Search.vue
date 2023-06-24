<script setup>
import { ref } from 'vue';
import { io } from 'socket.io-client'

const socket = io('http://localhost:3000')

const results = ref([])

socket.on('results', (hits) => {
  console.log('hits', hits)
  results.value = hits
})

const selections = ref([])

const categories = ref([])

const process = ref({})

const selectCategoryItem = (event) => {
  let referer;
  if (selections.value.length === 0) {
    referer = '/kategori/otomobil'
  }
  referer = selections.value[selections.value.length - 1]
  selections.value.push(event.target.value)
  socket.emit('selectCategoryItem', { link: event.target.value, referer })
}

socket.on('category', (category) => {
  categories.value.push(category)
})

const startScraping = () => {
  process.value.hasStarted = true
  process.value.type = true
  socket.emit("startScraping")
}

const startFetching = () => {
  process.value.hasStarted = true
  process.value.type = false
}
</script>

<template>
  <div v-show="!process.hasStarted" class="flex flex-col items-center justify-center gap-6">
    <button class="bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-full" @click="startScraping">Araç
      taramayı başlat</button>
    <div class="flex gap-4">
      <button class="bg-yellow-500 hover:bg-yellow-700 text-white font-bold py-2 px-4 rounded-full"
        @click="startFetching">Kayıtlı modeli sorgula</button>
      <input type="text" id="fetching-index" />
    </div>
  </div>
  <div class="flex items-center justify-center gap-2">
    <div class="flex flex-col gap-2">
      <template v-for="category in categories">
        <select @change="(event) => selectCategoryItem(event)">
          <option disabled selected value="">Birini seçin</option>
          <option v-for="item in category" :value="item.link">{{ item.title }}</option>
        </select>
      </template>
    </div>

    <div class="flex flex-col w-[600]px h-screen">
      <div v-for="result in results">
        <a :href="'https://sahibinden.com' + result._source.Link">
          Km: {{ result._source.KM }} | Yıl: {{ result._source.Yıl }} | Fiyat: {{ result._source.Fiyat }}
        </a>
      </div>
    </div>
  </div>
</template>
