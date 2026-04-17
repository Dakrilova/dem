<template>
  <header


class="header">
    <div class="header__inner container">
      <router-link to="/" class="logo">Корки есть
        
      </router-link>

      <nav class="nav">
        <template v-if="!user">
          <router-link to="/">Главная</router-link>
          <router-link to="/login">Вход</router-link>
          <router-link to="/register">Регистрация</router-link>
        </template>

        <template v-else-if="user.role === 'admin'">
          <router-link to="/">Главная</router-link>
          <router-link to="/admin">Админка</router-link>
          <button class="link-button" @click="logout">Выйти</button>
        </template>

        <template v-else>
          <router-link to="/">Главная</router-link>
          <router-link to="/applications">Мои заявки</router-link>
          <router-link to="/create-application">Новая заявка</router-link>
          <button class="link-button" @click="logout">Выйти</button>
        </template>
      </nav>
    </div>
  </header>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const user = computed(() => JSON.parse(localStorage.getItem('user')))

function logout() {
  localStorage.removeItem('user')
  router.push('/login')
}
</script>