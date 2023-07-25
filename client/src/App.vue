<script setup>
import { RouterView } from 'vue-router'
import Header from './components/header.vue';
import { useUserStore } from './stores/user.js';
const userStore = useUserStore();
userStore.startControl()

</script>

<template>
  <div class="relative">
    <Header />
    <RouterView />
  </div>
</template>

<style scoped></style>
