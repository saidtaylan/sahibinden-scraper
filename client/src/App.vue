<script setup>
import { RouterView } from 'vue-router'
import { useUserStore } from './stores/user.js';
const userStore = useUserStore();
userStore.startControl()

</script>

<template>
  <div class="relative">
    <RouterView />
  </div>
</template>

<style scoped></style>
