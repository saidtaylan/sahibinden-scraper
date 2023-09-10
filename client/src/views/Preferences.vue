<template>
    <div class="flex flex-col gap-y-4 w-1/3 mx-auto">
        <h2 class="text-4xl mb-4 font-extrabold dark:text-white m-auto mt-8">Son araç taramalarınız ({{
            queries.length }} araç)
        </h2>
        <Table hoverable>
            <table-head>
                <table-head-cell class="float-left">Araç tipi</table-head-cell>
            </table-head>
            <table-body>
                <table-row v-for="query in queries" class="flex">
                    <table-cell>{{ query.vehicle }}</table-cell>
                </table-row>
            </table-body>
        </Table>
    </div>
    <Button gradient="purple">
        <router-link :to="{ name: 'setCookie' }">Çerezleri ayarla</router-link>
    </Button>
</template>

<script setup>
import { Table, TableHead, TableBody, TableHeadCell, TableRow, TableCell, Button } from 'flowbite-vue'
import axios from "axios"
import { onBeforeMount, onMounted, ref } from 'vue';

const queries = ref([])
onBeforeMount(async () => {
    const resp = await axios.get("http://localhost:3000/queries", { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } })
    console.log('resp', resp)
    queries.value = resp.data
})

</script>

