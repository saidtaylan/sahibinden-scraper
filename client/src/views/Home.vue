<template>
    <section class="bg-white dark:bg-gray-900">
        <div class="py-8 px-4 mx-auto max-w-screen-xl sm:py-16 lg:px-6">
            <div class="max-w-screen-md">
                <h2 class="mb-4 text-4xl tracking-tight font-extrabold text-gray-900 dark:text-white">Sahibinden'deki
                    (gönlünüze) en
                    uygun aracı bulun HGASDHGDASHGDGHn</h2>
                <div class="flex flex-col space-y-4 sm:flex-row sm:space-y-0 sm:space-x-4">
                    <router-link :to="{ name: 'search' }"
                        class="inline-flex ring-gray-300 ring-2 items-center justify-center px-4 py-2.5 text-base font-medium text-center text-gray-900 bg-primary-700 rounded-lg hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 dark:focus:ring-primary-900">
                        Araç işlemleri
                    </router-link>
                    <router-link :to="{ name: 'preferences' }"
                        class="inline-flex items-center justify-center px-4 py-2.5 text-base font-medium text-center text-gray-900 border border-gray-300 rounded-lg hover:bg-gray-100 focus:ring-4 focus:ring-gray-100 dark:text-white dark:border-gray-600 dark:hover:bg-gray-700 dark:focus:ring-gray-600">
                        Ayarlar ve seçenekler
                    </router-link>
                </div>
            </div>
        </div>
    </section>
</template>