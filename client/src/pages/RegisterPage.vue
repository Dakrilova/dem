<template>
  <section class="page">
    <div class="card form-card">
      <h1>Регистрация</h1>

      <form @submit.prevent="submitForm" class="form">
        <div class="form-group">
          <label>Логин</label>
          <input v-model="form.login" type="text" placeholder="user123" />
          <small class="error" v-if="errors.login">{{ errors.login }}</small>
        </div>

        <div class="form-group">
          <label>Пароль</label>
          <input v-model="form.password" type="password" placeholder="Минимум 8 символов" />
          <small class="error" v-if="errors.password">{{ errors.password }}</small>
        </div>

        <div class="form-group">
          <label>ФИО</label>
          <input v-model="form.full_name" type="text" placeholder="Иванов Иван Иванович" />
          <small class="error" v-if="errors.full_name">{{ errors.full_name }}</small>
        </div>

        <div class="form-group">
          <label>Телефон</label>
          <input v-model="form.phone" type="text" placeholder="8(900)123-45-67" />
          <small class="error" v-if="errors.phone">{{ errors.phone }}</small>
        </div>

        <div class="form-group">
          <label>Email</label>
          <input v-model="form.email" type="email" placeholder="mail@example.com" />
          <small class="error" v-if="errors.email">{{ errors.email }}</small>
        </div>

        <p class="success" v-if="successMessage">{{ successMessage }}</p>
        <p class="error-text" v-if="serverError">{{ serverError }}</p>

        <button class="btn" type="submit" :disabled="loading">
          {{ loading ? 'Сохранение...' : 'Зарегистрироваться' }}
        </button>
      </form>

      <p class="muted">
        Уже есть аккаунт?
        <router-link to="/login">Войти</router-link>
      </p>
    </div>
  </section>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import api from '../services/api'
import { validateRegisterForm } from


'../utils/validators'

const router = useRouter()

const form = reactive({
  login: '',
  password: '',
  full_name: '',
  phone: '',
  email: ''
})

const errors = ref({})
const serverError = ref('')
const successMessage = ref('')
const loading = ref(false)

async function submitForm() {
  errors.value = validateRegisterForm(form)
  serverError.value = ''
  successMessage.value = ''

  if (Object.keys(errors.value).length) return

  try {
    loading.value = true
    const { data } = await api.post('/register', form)
    successMessage.value = data.message

    form.login = ''
    form.password = ''
    form.full_name = ''
    form.phone = ''
    form.email = ''

    setTimeout(() => {
      router.push('/login')
    }, 800)
  } catch (error) {
    serverError.value = error.response?.data?.message || 'Ошибка регистрации'
  } finally {
    loading.value = false
  }
}
</script>