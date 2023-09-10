import { createRouter, createWebHistory } from "vue-router";
import { useUserStore } from "../stores/user";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/",
      name: "home",
      component: () => import("../views/Home.vue"),
    },
    {
      path: "/search",
      name: "search",
      component: () => import("../views/Search.vue"),
    },
    {
      path: "/set-cookie",
      name: "setCookie",
      component: () => import("../views/SetCookie.vue"),
    },
    {
      path: "/results",
      name: "results",
      component: () => import("../views/Results.vue"),
    },
    {
      path: "/signin",
      name: "signin",
      component: () => import("../views/Signin.vue"),
    },
    {
      path: "/signup",
      name: "signup",
      component: () => import("../views/Signup.vue"),
    },
    {
      path: "/preferences",
      name: "preferences",
      component: () => import("../views/Preferences.vue"),
    },
  ],
});

router.beforeEach((to, from, next) => {
  const userStore = useUserStore();
  const isAuthenticated = !!userStore.getUser.name;
  const routes = ["signin", "signup", "home"];
  if (userStore.hasStarted && !routes.includes(to.name) && !isAuthenticated) {
    next({ name: "signin" });
  } else next();
});
export default router;
