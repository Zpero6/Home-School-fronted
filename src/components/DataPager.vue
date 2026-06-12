<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  page: number
  size: number
  total: number
}>()

const emit = defineEmits<{
  change: [page: number]
}>()

const totalPage = computed(() => Math.max(1, Math.ceil(props.total / props.size)))
</script>

<template>
  <div class="pager">
    <span>共 {{ total }} 条，第 {{ page }} / {{ totalPage }} 页</span>
    <button class="button ghost" :disabled="page <= 1" @click="emit('change', page - 1)">上一页</button>
    <button class="button ghost" :disabled="page >= totalPage" @click="emit('change', page + 1)">下一页</button>
  </div>
</template>
