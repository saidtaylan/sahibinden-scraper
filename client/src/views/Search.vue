<script setup>
import { reactive, ref } from 'vue';
import { io } from 'socket.io-client'

const socket = io('http://localhost:3000')

const selections = ref([])

const categories = ref([])

const isResultsSelected = ref(false)

const features = reactive({
  KM: 0,
  AracDurumu: 'İkinci El',
  Renk: 'Siyah',
  Kimden: 'Galeriden',
  Yıl: '2014'
})

const selectCategoryItem = (event) => {
  console.log('item', event.target.value)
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
  console.log('category', category)
})

socket.on("resultsListed", () => {
  isResultsSelected.value = true
})

socket.on("categoriesEnd", () => {
  console.log("categories end");
})

const sendFeatures = () => {
  console.log('features', features)
  socket.emit("featuresSelected", features)
}
</script>

<template>
  <template v-for="category in categories">
    <select @change="(event) => selectCategoryItem(event)">
      <option disabled selected value="">Birini seçin</option>
      <option v-for="item in category" :value="item.link">{{ item.title }}</option>
    </select>
    <br />
  </template>
  <div v-show="isResultsSelected">
    <input type="number" v-model="features.KM" />
    <select v-model="features.AracDurumu">
      <option value="İkinci El">İkinci El</option>
      <option value="Sıfır">Sıfır</option>
    </select>
    <select v-model="features.Renk">
      <option value="Siyah">Siyah</option>
      <option value="Beyaz">Beyaz</option>
      <option value="Füme">Füme</option>
      <option value="Kırmızı">Kırmızı</option>
      <option value="Mavi">Mavi</option>
      <option value="Sarı">Sarı</option>
    </select>
    <select v-model="features.Kimden">
      <option value="Sahibinden">Sahibinden</option>
      <option value="Galeriden">Galeriden</option>
    </select>
    <select v-model="features.Yıl">
      <option value="Sahibinden">2023</option>
      <option value="Galeriden">2022</option>
      <option value="Galeriden">2021</option>
      <option value="Galeriden">2020</option>
      <option value="Galeriden">2019</option>
      <option value="Galeriden">2018</option>
      <option value="Galeriden">2017</option>
      <option value="Galeriden">2016</option>
      <option value="Galeriden">2015</option>
      <option value="Galeriden">2014</option>
      <option value="Galeriden">2013</option>
      <option value="Galeriden">2012</option>
      <option value="Galeriden">2011</option>
      <option value="Galeriden">2010</option>
    </select>
    <button @click="sendFeatures">Gönder</button>
  </div>
</template>
