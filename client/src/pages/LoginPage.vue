<template>
  <section class="page">
    <div class="card form-card">
      <h1>Авторизация</h1>

      <form @submit.prevent="submitForm" class="form">
        <div class="form-group">
          <label>Логин</label>
          <input v-model="form.login" type="text" placeholder="Введите логин" />
          <small class="error" v-if="errors.login">{{ errors.login }}</small>
        </div>

        <div class="form-group">
          <label>Пароль</label>
          <input v-model="form.password" type="password" placeholder="Введите пароль" />
          <small class="error" v-if="errors.password">{{ errors.password }}</small>
        </div>

        <p class="error-text" v-if="serverError">{{ serverError }}</p>

        <button class="btn" type="submit" :disabled="loading">
          {{ loading ? 'Вход...' : 'Войти' }}
        </button>
      </form>

      <p class="muted">
        Нет аккаунта?
        <router-link to="/register">Зарегистрироваться</router-link>
      </p>
    </div>
  </section>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import api from '../services/api'
import { validateLoginForm } from '../utils/validators'

const router = useRouter()

const form = reactive({
  login: '',
  password: ''
})

const errors = ref({})
const serverError = ref('')
const loading = ref(false)

async function submitForm() {
  errors.value = validateLoginForm(form)
  serverError.value = ''

  if (Object.keys(errors.value).length) return

  try {
    loading.value = true
    const { data } = await api.post('/login', form)
    localStorage.setItem('user', JSON.stringify(data))

    if (data.role === 'admin') {
      router.push('/admin')
    } else {
      router.push('/applications')
    }
  } catch (error) {
    serverError.value = error.response?.data?.message || 'Ошибка авторизации'
  } finally {
    loading.value = false
  }
}
</script>