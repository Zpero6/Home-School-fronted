<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import DataPager from '@/components/DataPager.vue'
import MessageBanner from '@/components/MessageBanner.vue'
import { feedbackApi } from '@/api/modules'
import type { ParentFeedback } from '@/types'
import { formatDateTime } from '@/utils/format'

const rows = ref<ParentFeedback[]>([])
const query = reactive({ page: 1, size: 10, studentId: '', letterId: '', content: '' })
const total = ref(0)
const error = ref('')

async function load() {
  try {
    const data = await feedbackApi.list(query)
    rows.value = data.records || []
    total.value = data.total || 0
  } catch (err) {
    error.value = err instanceof Error ? err.message : '加载失败'
  }
}

onMounted(load)
</script>

<template>
  <section class="page">
    <MessageBanner :message="error" type="error" />
    <section class="panel">
      <form class="filters" @submit.prevent="load">
        <label>
          学生ID
          <input v-model.trim="query.studentId" />
        </label>
        <label>
          信件ID
          <input v-model.trim="query.letterId" />
        </label>
        <label>
          内容
          <input v-model.trim="query.content" />
        </label>
        <button class="button ghost" type="submit">查询</button>
      </form>
      <div class="table-wrap" style="margin-top: 12px">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>学生</th>
              <th>家长</th>
              <th>信件ID</th>
              <th>反馈内容</th>
              <th>图片</th>
              <th>提交时间</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in rows" :key="row.id">
              <td>{{ row.id }}</td>
              <td>{{ row.studentName || row.studentId || '-' }}</td>
              <td>{{ row.parentName || '-' }}</td>
              <td>{{ row.letterId || '-' }}</td>
              <td>{{ row.content || '-' }}</td>
              <td>{{ row.images || '-' }}</td>
              <td>{{ formatDateTime(row.createTime) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <DataPager
        :page="query.page"
        :size="query.size"
        :total="total"
        @change="
          (page) => {
            query.page = page
            load()
          }
        "
      />
    </section>
  </section>
</template>
