<template>
  <section class="page">
    <div class="card">
      <h1>Панель администратора</h1>
      <p class="muted">Здесь отображаются все заявки пользователей.</p>
    </div>

    <div class="card" v-if="loading">
      <p>Загрузка заявок...</p>
    </div>

    <div class="card" v-else-if="error">
      <p class="error-text">{{ error }}</p>
    </div>

    <div class="card" v-else-if="applications.length === 0">
      <p>Заявок пока нет.</p>
    </div>

    <div
      class="card"
      v-for="application in applications"
      :key="application.id"
    >
      <div class="section">
        <h3>Заявка №{{ application.id }}</h3>
        <p><strong>Пользователь:</strong> {{ application.full_name }}</p>
        <p><strong>Логин:</strong> {{ application.login }}</p>
        <p><strong>Email:</strong> {{ application.email }}</p>
        <p><strong>Телефон:</strong> {{ application.phone }}</p>
        <p><strong>Курс:</strong> {{ application.course_title }}</p>
        <p><strong>Дата начала:</strong> {{ application.start_date }}</p>
        <p><strong>Способ оплаты:</strong> {{ application.payment_method }}</p>
        <p><strong>Дата создания:</strong> {{ formatDate(application.created_at) }}</p>
        <p><strong>Текущий статус:</strong> {{ application.status }}</p>

        <p v-if="application.review_text">
          <strong>Отзыв:</strong> {{ application.review_text }}
        </p>
      </div>

      <div class="form-group" style="margin-top: 16px;">
        <label>Изменить статус</label>
        <select v-model="application.status">
          <option value="Новая">Новая</option>
          <option value="Идет обучение">Идет обучение</option>
          <option value="Обучение завершено">Обучение завершено</option>
        </select>
      </div>

      <div style="margin-top: 16px;">
        <button
          class="btn btn--secondary"
          @click="updateStatus(application)"
          :disabled="updatingId === application.id"
        >
          {{ updatingId === application.id ? 'Сохранение...' : 'Сохранить статус' }}
        </button>
      </div>
    </div>
  </section>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import api from '../services/api'

const applications = ref([])
const loading = ref(true)
const error = ref('')
const updatingId = ref(null)

async function loadApplications() {
  try {
    loading.value = true
    error.value = ''

    const { data } = await api.get('/admin/applications')
    applications.value = data
  } catch (err) {
    error.value = err.response?.data?.message || 'Ошибка загрузки заявок'
  } finally {
    loading.value = false
  }
}

async function updateStatus(application) {
  try {
    updatingId.value = application.id

    await api.patch(`/admin/applications/${application.id}`, {
      status: application.status
    })

    alert('Статус обновлен')
  } catch (err) {
    alert(err.response?.data?.message || 'Ошибка обновления статуса')
  } finally {
    updatingId.value = null
  }
}

function formatDate(value) {
  if (!value) return '-'
  return new Date(value).toLocaleString('ru-RU')
}

onMounted(() => {
  loadApplications()
})
</script>