<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import DataPager from '@/components/DataPager.vue'
import MessageBanner from '@/components/MessageBanner.vue'
import StatusBadge from '@/components/StatusBadge.vue'
import { basicApi, statisticsApi } from '@/api/modules'
import type {
  ClassInfo,
  College,
  FeedbackStatistics,
  ReadStatistics,
  SendStatistics,
  StatisticsStudent,
} from '@/types'
import { formatDateTime, percent } from '@/utils/format'

const colleges = ref<College[]>([])
const classes = ref<ClassInfo[]>([])
const scope = ref<'school' | 'college' | 'class'>('class')
const query = reactive({ page: 1, size: 10, collegeId: '', classId: '', counselorId: '' })
const sendStats = ref<SendStatistics | null>(null)
const readStats = ref<ReadStatistics | null>(null)
const feedbackStats = ref<FeedbackStatistics | null>(null)
const unsentRows = ref<StatisticsStudent[]>([])
const unreadRows = ref<StatisticsStudent[]>([])
const unsentTotal = ref(0)
const unreadTotal = ref(0)
const message = ref('')
const error = ref('')

function showError(err: unknown) {
  error.value = err instanceof Error ? err.message : '操作失败'
}

async function loadBasics() {
  const [collegeList, classList] = await Promise.all([basicApi.colleges(), basicApi.classes()])
  colleges.value = collegeList
  classes.value = classList
}

async function load() {
  error.value = ''
  try {
    const [send, read, feedback, unsent, unread] = await Promise.all([
      statisticsApi.send(scope.value, query),
      statisticsApi.read(query),
      statisticsApi.feedback(query),
      statisticsApi.unsent(query),
      statisticsApi.unread(query),
    ])
    sendStats.value = send
    readStats.value = read
    feedbackStats.value = feedback
    unsentRows.value = unsent.records || []
    unreadRows.value = unread.records || []
    unsentTotal.value = unsent.total || 0
    unreadTotal.value = unread.total || 0
  } catch (err) {
    showError(err)
  }
}

async function exportFile(type: 'send' | 'read' | 'feedback') {
  try {
    if (type === 'send') await statisticsApi.exportSend(query)
    if (type === 'read') await statisticsApi.exportRead(query)
    if (type === 'feedback') await statisticsApi.exportFeedback(query)
    message.value = '导出任务已触发'
  } catch (err) {
    showError(err)
  }
}

onMounted(async () => {
  try {
    await loadBasics()
    await load()
  } catch (err) {
    showError(err)
  }
})
</script>

<template>
  <section class="page">
    <MessageBanner :message="message" type="success" />
    <MessageBanner :message="error" type="error" />

    <section class="panel">
      <form class="filters" @submit.prevent="load">
        <label>
          发送维度
          <select v-model="scope">
            <option value="school">学校</option>
            <option value="college">学院</option>
            <option value="class">班级</option>
          </select>
        </label>
        <label>
          学院
          <select v-model="query.collegeId">
            <option value="">全部</option>
            <option v-for="college in colleges" :key="college.id" :value="college.id">{{ college.name }}</option>
          </select>
        </label>
        <label>
          班级
          <select v-model="query.classId">
            <option value="">全部</option>
            <option v-for="klass in classes" :key="klass.id" :value="klass.id">{{ klass.name }}</option>
          </select>
        </label>
        <label>
          辅导员ID
          <input v-model.trim="query.counselorId" />
        </label>
        <button class="button ghost" type="submit">刷新</button>
      </form>
    </section>

    <div class="stats-grid">
      <article class="stat">
        <span>应发送</span>
        <strong>{{ sendStats?.summary?.shouldSendCount ?? readStats?.shouldSendCount ?? '-' }}</strong>
      </article>
      <article class="stat">
        <span>已发送</span>
        <strong>{{ sendStats?.summary?.actualSendCount ?? readStats?.actualSendCount ?? '-' }}</strong>
      </article>
      <article class="stat">
        <span>发送完成率</span>
        <strong>{{ percent(sendStats?.summary?.completionRate) }}</strong>
      </article>
      <article class="stat">
        <span>查阅率</span>
        <strong>{{ percent(readStats?.readRate) }}</strong>
      </article>
      <article class="stat">
        <span>反馈率</span>
        <strong>{{ percent(feedbackStats?.feedbackRate) }}</strong>
      </article>
    </div>

    <section class="panel">
      <div class="toolbar">
        <div class="section-title">
          <h2>发送统计明细</h2>
          <p class="muted">按所选维度聚合。</p>
        </div>
        <div class="actions">
          <button class="button ghost" @click="exportFile('send')">导出发送</button>
          <button class="button ghost" @click="exportFile('read')">导出查阅</button>
          <button class="button ghost" @click="exportFile('feedback')">导出反馈</button>
        </div>
      </div>
      <div class="table-wrap" style="margin-top: 12px">
        <table>
          <thead>
            <tr>
              <th>目标</th>
              <th>应发送</th>
              <th>已发送</th>
              <th>未发送</th>
              <th>完成率</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in sendStats?.records || []" :key="`${row.targetId}-${row.targetName}`">
              <td>{{ row.targetName || row.targetId || '-' }}</td>
              <td>{{ row.shouldSendCount ?? '-' }}</td>
              <td>{{ row.actualSendCount ?? '-' }}</td>
              <td>{{ row.unsentCount ?? '-' }}</td>
              <td>{{ percent(row.completionRate) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <div class="split-grid">
      <section class="panel">
        <div class="section-title">
          <h2>未发送名单</h2>
          <p class="muted">用于补发前的数据核对。</p>
        </div>
        <div class="table-wrap" style="margin-top: 12px">
          <table>
            <thead>
              <tr>
                <th>学号</th>
                <th>姓名</th>
                <th>学院</th>
                <th>班级</th>
                <th>发送状态</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in unsentRows" :key="row.studentId">
                <td>{{ row.studentNo || '-' }}</td>
                <td>{{ row.studentName || '-' }}</td>
                <td>{{ row.collegeName || '-' }}</td>
                <td>{{ row.className || '-' }}</td>
                <td><StatusBadge :value="row.sendStatus" /></td>
              </tr>
            </tbody>
          </table>
        </div>
        <DataPager
          :page="query.page"
          :size="query.size"
          :total="unsentTotal"
          @change="
            (page) => {
              query.page = page
              load()
            }
          "
        />
      </section>

      <section class="panel">
        <div class="section-title">
          <h2>未查阅名单</h2>
          <p class="muted">跟踪家长查阅情况。</p>
        </div>
        <div class="table-wrap" style="margin-top: 12px">
          <table>
            <thead>
              <tr>
                <th>学号</th>
                <th>姓名</th>
                <th>班级</th>
                <th>查阅状态</th>
                <th>发送时间</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in unreadRows" :key="row.studentId">
                <td>{{ row.studentNo || '-' }}</td>
                <td>{{ row.studentName || '-' }}</td>
                <td>{{ row.className || '-' }}</td>
                <td><StatusBadge :value="row.readStatus" /></td>
                <td>{{ formatDateTime(row.sendTime) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <DataPager
          :page="query.page"
          :size="query.size"
          :total="unreadTotal"
          @change="
            (page) => {
              query.page = page
              load()
            }
          "
        />
      </section>
    </div>
  </section>
</template>
