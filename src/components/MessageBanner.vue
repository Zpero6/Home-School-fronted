<script setup lang="ts">
defineProps<{
  message?: string
  type?: 'info' | 'success' | 'error'
}>()
</script>

<template>
  <p v-if="message" class="message" :class="type || 'info'">{{ message }}</p>
</template>
