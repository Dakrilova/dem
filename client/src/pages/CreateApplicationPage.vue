<template>
  <section class="page">
    <div class="card form-card">
      <h1>Новая заявка</h1>

      <form class="form" @submit.prevent="submitForm">
        <div class="form-group">
          <label>Курс</label>
          <select v-model="form.course_id">
            <option value="">Выберите курс</option>
            <option v-for="course in courses" :key="course.id" :value="String(course.id)">
              {{ course.title }}
            </option>
          </select>
          <small class="error" v-if="errors.course_id">{{ errors.course_id }}</small>
        </div>

        <div class="form-group">
          <label>Желаемая дата начала</label>
          <input v-model="form.start_date" type="text" placeholder="ДД.ММ.ГГГГ" />
          <small class="error" v-if="errors.start_date">{{ errors.start_date }}</small>
        </div>

        <div class="form-group">
          <label>Способ оплаты</label>
          <select v-model="form.payment_method">
            <option value="">Выберите способ оплаты</option>
            <option value="Наличными">Наличными</option>
            <option value="Переводом по номеру телефона">Переводом по номеру телефона</option>
          </select>
          <small class="error" v-if="errors.payment_method">{{ errors.payment_method }}</small>
        </div>

        <p class="success" v-if="successMessage">{{ successMessage }}</p>
        <p class="error-text" v-if="serverError">{{ serverError }}</p>

        <button class="btn" type="submit" :disabled="loading">
          {{ loading ? 'Отправка...' : 'Подать заявку' }}
        </button>
      </form>
    </div>
  </section>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import api from '../services/api'
import { validateApplicationForm } from '../utils/validators'

const user = JSON.parse(localStorage.getItem('user'))

const courses = ref([])
const loading = ref(false)
const serverError = ref('')
const successMessage = ref('')
const errors = ref({})

const form = reactive({
  course_id: '',
  start_date: '',
  payment_method: ''
})

async function loadCourses() {
  try {
    const { data } = await api.get('/courses')
    courses.value = data
  } catch (error) {
    serverError.value = 'Не удалось загрузить курсы'
  }
}

async function submitForm() {
  errors.value = validateApplicationForm(form)
  serverError.value = ''
  successMessage.value = ''

  if (Object.keys(errors.value).length) return

  try {
    loading.value = true

    const payload = {
      user_id: user.id,
      course_id: Number(form.course_id),
      start_date: form.start_date,
      payment_method: form.payment_method
    }

    const { data } = await api.post('/applications', payload)
    successMessage.value = data.message

    form.course_id = ''
    form.start_date = ''
    form.payment_method = ''
  } catch (error) {
    serverError.value = error.response?.data?.message || 'Ошибка создания заявки'
  } finally {
    loading.value = false
  }
}

onMounted(loadCourses)
</script>