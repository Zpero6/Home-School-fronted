<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import DataPager from '@/components/DataPager.vue'
import MessageBanner from '@/components/MessageBanner.vue'
import StatusBadge from '@/components/StatusBadge.vue'
import { smsApi } from '@/api/modules'
import type { SmsRecord } from '@/types'
import { formatDateTime } from '@/utils/format'

const rows = ref<SmsRecord[]>([])
const query = reactive({ page: 1, size: 10, studentId: '', parentId: '', phone: '', status: '' })
const total = ref(0)
const error = ref('')

async function load() {
  try {
    const data = await smsApi.list(query)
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
          家长ID
          <input v-model.trim="query.parentId" />
        </label>
        <label>
          手机号
          <input v-model.trim="query.phone" />
        </label>
        <label>
          状态
          <select v-model="query.status">
            <option value="">全部</option>
            <option value="SUCCESS">成功</option>
            <option value="FAILED">失败</option>
          </select>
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
              <th>手机号</th>
              <th>状态</th>
              <th>内容</th>
              <th>失败原因</th>
              <th>发送时间</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in rows" :key="row.id">
              <td>{{ row.id }}</td>
              <td>{{ row.studentName || row.studentNo || row.studentId || '-' }}</td>
              <td>{{ row.parentName || '-' }}</td>
              <td>{{ row.phone || '-' }}</td>
              <td><StatusBadge :value="row.status" /></td>
              <td>{{ row.content || '-' }}</td>
              <td>{{ row.failReason || '-' }}</td>
              <td>{{ formatDateTime(row.sendTime || row.createTime) }}</td>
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
