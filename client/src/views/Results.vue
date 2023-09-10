<template>
    <div class="flex flex-col gap-y-4 w-2/3 mx-auto">
        <h2 class="text-2xl mb-4 font-bold dark:text-white m-auto mt-8">{{ vehicle }} için Sonuçlar ({{
            store.getResults.length }} sonuç)
        </h2>
        <Table hoverable>
            <table-head>
                <table-head-cell>Fiyat</table-head-cell>
                <table-head-cell>KM</table-head-cell>
                <table-head-cell>Yıl</table-head-cell>
                <table-head-cell>Vites</table-head-cell>
                <table-head-cell class="flex justify-end">Link</table-head-cell>
            </table-head>
            <table-body>
                <table-row v-for="(result, index) in store.getResults">
                    <table-cell>{{ result._source.Fiyat }}</table-cell>
                    <table-cell>{{ result._source.KM }}</table-cell>
                    <table-cell>{{ result._source.Yıl }}</table-cell>
                    <table-cell>{{ result._source.Vites }}</table-cell>
                    <table-cell>
                        <a :href="'https://www.sahibinden.com' + result._source.Link" target="_blank"
                            class="font-medium text-blue-600 dark:text-blue-500 hover:underline">Gör</a>
                    </table-cell>
                </table-row>
            </table-body>
        </Table>
    </div>
</template>

<script setup>
import { Table, TableHead, TableBody, TableHeadCell, TableRow, TableCell } from 'flowbite-vue'
import { useSearchStore } from '../stores/search';

const store = useSearchStore()
const vehicle = localStorage.getItem("vehicle")
</script>

