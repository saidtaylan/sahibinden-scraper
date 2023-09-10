<template>
    <section class="bg-gray-50 dark:bg-gray-900">
        <div class="flex flex-col items-center justify-center px-6 py-8 mx-auto md:h-screen lg:py-0">
            <div
                class="w-full bg-white rounded-lg shadow dark:border md:mt-0 sm:max-w-md xl:p-0 dark:bg-gray-800 dark:border-gray-700">
                <div class="p-6 space-y-4 md:space-y-6 sm:p-8">
                    <h1 class="text-xl font-bold leading-tight tracking-tight text-gray-900 md:text-2xl dark:text-white">
                        Giriş Yap
                    </h1>
                    <Input v-model="user.email" placeholder="Email adresinizi girin" type="email" label="Email adresi" />
                    <Input v-model="user.password" type="password" placeholder="parola..." label="Parola" />
                    <Button @click="() => signin()" gradient="purple">Giriş Yap</Button>
                    <p class="text-sm font-light text-gray-500 dark:text-gray-400">
                        Hesabın yok mu? <router-link :to="{ name: 'signup' }"
                            class="font-medium text-primary-600 hover:underline dark:text-primary-500">Kayıt
                            Ol</router-link>
                    </p>
                </div>
            </div>
        </div>
    </section>
</template>

<script setup>
import { Input, Button } from "flowbite-vue"
import { reactive } from "vue";
import { useUserStore } from "../stores/user.js"

const user = reactive({
    email: '',
    password: ''
})

const signin = async () => {
    const userStore = useUserStore()
    await userStore.signin(user)
}
</script>