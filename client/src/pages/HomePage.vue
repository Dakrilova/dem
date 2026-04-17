<template>
  <section class="page">
    <div class="hero card">
      <h1>Портал записи на онлайн-курсы</h1>
      <p class="muted">
        Зарегистрируйтесь, подайте заявку на обучение, отслеживайте статус
        и оставляйте отзыв после завершения курса.
      </p>

      <div class="hero__actions">
        <router-link class="btn" to="/login">Войти</router-link>
        <router-link class="btn btn--secondary" to="/register">Регистрация</router-link>
      </div>
    </div>

    <div class="section">
      <h2>Популярные направления</h2>
      <ImageSlider />
        </div>
  </section>
</template>
<script setup>
import ImageSlider from '../components/ImageSlider.vue'
</script>