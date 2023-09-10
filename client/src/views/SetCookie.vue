<script setup>
import { ref } from 'vue';
import axios from "axios"
import { Button } from "flowbite-vue"

const sendCookie = async () => {
    const resp = await axios.post("http://localhost:3000/cookie", { cookie: cookie.value }, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
    })
    console.log('resp', resp)
}

const cookie = ref('')
</script>

<template>
    <textarea v-model="cookie" rows="4"
        class="block p-2.5 w-full text-sm text-gray-900 bg-gray-50 rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
        placeholder="Eklentiden JSON olarak kopyaladığınız çerezleri buraya yapıştırın"></textarea>
    <Button @click="() => sendCookie()" gradient="purple">Ayarla</Button>
</template>