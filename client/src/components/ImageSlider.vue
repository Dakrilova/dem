<template>
  <div class="slider">
    <div class="slider__wrapper">
      <img
        :src="images[currentIndex]"
        :alt="`Слайд ${currentIndex + 1}`"
        class="slider__image"
      />

      <button class="slider__button slider__button--left" @click="prevSlide">
        ‹
      </button>

      <button class="slider__button slider__button--right" @click="nextSlide">
        ›
      </button>
    </div>

    <div class="slider__dots">
      <button
        v-for="(image, index) in images"
        :key="index"
        class="slider__dot"
        :class="{ 'slider__dot--active': index === currentIndex }"
        @click="goToSlide(index)"
      />
    </div>
  </div>
</template>

<script setup>
import { onMounted, onBeforeUnmount, ref } from 'vue'

import slide1 from '../assets/slider1.jpg'
import slide2 from '../assets/slider2.jpg'
import slide3 from '../assets/slider3.jpg'
import slide4 from '../assets/slider4.jpg'

const images = [slide1, slide2, slide3, slide4]

const currentIndex = ref(0)
let intervalId = null

function nextSlide() {
  currentIndex.value = (currentIndex.value + 1) % images.length
}

function prevSlide() {
  currentIndex.value =
    (currentIndex.value - 1 + images.length) % images.length
}

function goToSlide(index) {
  currentIndex.value = index
}

function startAutoSlide() {
  intervalId = setInterval(() => {
    nextSlide()
  }, 3000)
}

function stopAutoSlide() {
  if (intervalId) {
    clearInterval(intervalId)
    intervalId = null
  }
}

onMounted(() => {
  startAutoSlide()
})

onBeforeUnmount(() => {
  stopAutoSlide()
})
</script>

<style scoped>
.slider {
  width: 100%;
}

.slider__wrapper {
  position: relative;
  width: 100%;
  height: 420px;
  overflow: hidden;
  border-radius: 14px;
}

.slider__image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.slider__button {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 44px;
  height: 44px;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  font-size: 28px;
  line-height: 1;
  background: rgba(255, 255, 255, 0.85);
}

.slider__button--left {
  left: 16px;
}

.slider__button--right {
  right: 16px;
}

.slider__dots {
  display: flex;
  justify-content: center;
  gap: 10px;
  margin-top: 14px;
}

.slider__dot {
  width: 12px;
  height: 12px;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  background: #cbd5e1;
}

.slider__dot--active {
  background: #2563eb;
}

@media (max-width: 700px) {
  .slider__wrapper {
    height: 280px;
  }

  .slider__button {
    width: 38px;
    height: 38px;
    font-size: 24px;
  }
}

@media (max-width: 390px) {
  .slider__wrapper {
    height: 220px;
  }
}
</style>