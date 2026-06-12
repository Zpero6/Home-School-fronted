<script setup lang="ts">
import { computed } from 'vue'
import { statusText } from '@/utils/format'

const props = defineProps<{
  value?: string | number | null
}>()

const tone = computed(() => {
  const value = String(props.value || '')
  if (['FAILED', 'DROPPED'].includes(value)) return 'danger'
  if (['READ', 'SENT', 'SUCCESS', 'ACTIVE', '1'].includes(value)) return 'good'
  if (['UNREAD', 'SUSPENDED', '0'].includes(value)) return 'warn'
  return 'neutral'
})
</script>

<template>
  <span class="badge" :class="tone">{{ statusText(value) }}</span>
</template>
