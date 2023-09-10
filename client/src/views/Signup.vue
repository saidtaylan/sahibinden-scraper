<template>
    <section class="bg-gray-50 dark:bg-gray-900">
        <div class="flex flex-col items-center justify-center px-6 py-8 mx-auto md:h-screen lg:py-0">
            <div
                class="w-full bg-white rounded-lg shadow dark:border md:mt-0 sm:max-w-md xl:p-0 dark:bg-gray-800 dark:border-gray-700">
                <div class="p-6 space-y-4 md:space-y-6 sm:p-8">
                    <h1 class="text-xl font-bold leading-tight tracking-tight text-gray-900 md:text-2xl dark:text-white">
                        Kayıt Ol
                    </h1>
                    <Input v-model="user.name" placeholder="Adınızı girin" label="Ad" />
                    <Input v-model="user.lastname" t placeholder="Soyadınızı girin" label="Soyad" />
                    <Input v-model="user.email" type="email" placeholder="Email adresinizi girin" label="Email adresi" />
                    <Input v-model="user.password" type="password" placeholder="parola..." label="Parola" />
                    <Input v-model="repassword" type="password" placeholder="Aynı parolayı tekrar girin."
                        label="Parola tekrarı" />
                    <Button @click="() => signup()" gradient="purple">Kayıt ol</Button>

                    <p class="text-sm font-light text-gray-500 dark:text-gray-400">
                        Zaten hesabın var mı? <router-link :to="{ name: 'signin' }"
                            class="font-medium text-primary-600 hover:underline dark:text-primary-500">Giriş
                            yap</router-link>
                    </p>
                </div>
            </div>
        </div>
    </section>
</template>

<script setup>
import { Input, Button } from "flowbite-vue"
import { reactive, ref } from "vue";
import { useUserStore } from "../stores/user.js"
import { useRouter } from "vue-router";

const user = reactive({
    email: '',
    name: '',
    lastname: '',
    password: ''
})

const repassword = ref('')

const signup = async () => {
    if (user.password === repassword.value) {
        const userStore = useUserStore()
        await userStore.signup(user)
        const router = useRouter()
        router.replace({ name: 'home' })
    }
}
</script>