<template>
  <section class="page">
    <div class="card">
      <div class="applications-head">
        <div>
          <h1>Мои заявки</h1>
          <p class="muted">Здесь отображаются все ваши заявки и отзывы.</p>
        </div>

        <router-link class="btn" to="/create-application">Новая заявка</router-link>
      </div>
    </div>

    <div class="card" v-if="loading">
      <p>Загрузка заявок...</p>
    </div>

    <div class="card" v-else-if="!applications.length">
      <p>У вас пока нет заявок.</p>
    </div>

    <div class="applications-list" v-else>
      <div class="card application-card" v-for="item in applications" :key="item.id">
        <div class="application-card__row">
          <span class="label">Курс:</span>
          <strong>{{ item.course_title }}</strong>
        </div>

        <div class="application-card__row">
          <span class="label">Дата начала:</span>
          <span>{{ item.start_date }}</span>
        </div>

        <div class="application-card__row">
          <span class="label">Оплата:</span>
          <span>{{ item.payment_method }}</span>
        </div>

        <div class="application-card__row">
          <span class="label">Статус:</span>
          <span :class="statusClass(item.status)">{{ item.status }}</span>
        </div>

        <div class="review-block" v-if="item.review_text">
          <h3>Ваш отзыв</h3>
          <p>{{ item.review_text }}</p>
        </div>

        <div
          class="review-form-block"
          v-else-if="item.status === 'Обучение завершено'"
        >
          <h3>Оставить отзыв</h3>

          <div class="form-group">
            <textarea
              v-model="reviewTexts[item.id]"
              placeholder="Напишите ваш отзыв"
            ></textarea>
          </div>

          <p class="error-text" v-if="reviewErrors[item.id]">
            {{ reviewErrors[item.id] }}
          </p>

          <button class="btn" @click="submitReview(item.id)" :disabled="reviewLoadingId === item.id">
            {{ reviewLoadingId === item.id ? 'Отправка...' : 'Отправить отзыв' }}
          </button>
        </div>

        <p class="muted" v-else>
          Отзыв можно оставить только после завершения обучения.
        </p>
      </div>
    </div>
  </section>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import api from '../services/api'

const user = JSON.parse(localStorage.getItem('user'))

const applications = ref([])
const loading = ref(false)
const reviewLoadingId = ref(null)
const reviewTexts = ref({})
const reviewErrors = ref({})

function statusClass(status) {
  if (status === 'Новая') return 'status status--new'
  if (status === 'Идет обучение') return 'status status--progress'
  if (status === 'Обучение завершено') return 'status status--done'
  return 'status'
}

async function loadApplications() {
  try {
    loading.value = true
    const { data } = await api.get(`/applications/${user.id}`)
    applications.value = data
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

async function submitReview(applicationId) {
  reviewErrors.value[applicationId] = ''

  const text = reviewTexts.value[applicationId]?.trim()

  if (!text) {
    reviewErrors.value[applicationId] = 'Введите текст отзыва'
    return
  }

  try {
    reviewLoadingId.value = applicationId

    await api.post('/reviews', {
      user_id: user.id,
      application_id: applicationId,
      text
    })

    reviewTexts.value[applicationId] = ''
    await loadApplications()
  } catch (error) {
    reviewErrors.value[applicationId] =
      error.response?.data?.message || 'Не удалось отправить отзыв'
  } finally {
    reviewLoadingId.value = null
  }
}

onMounted(loadApplications)
</script>