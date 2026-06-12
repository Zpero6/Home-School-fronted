<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import DataPager from '@/components/DataPager.vue'
import MessageBanner from '@/components/MessageBanner.vue'
import ModalPanel from '@/components/ModalPanel.vue'
import StatusBadge from '@/components/StatusBadge.vue'
import { basicApi, letterApi, studentApi, templateApi } from '@/api/modules'
import type { ClassInfo, Id, LetterTemplate, Student, StudentLetter } from '@/types'
import { formatDateTime } from '@/utils/format'

const templates = ref<LetterTemplate[]>([])
const classes = ref<ClassInfo[]>([])
const students = ref<Student[]>([])
const letters = ref<StudentLetter[]>([])
const selectedStudents = ref<Id[]>([])
const selectedLetters = ref<Id[]>([])
const total = ref(0)
const message = ref('')
const error = ref('')
const editOpen = ref(false)
const editingLetter = ref<StudentLetter | null>(null)
const editContent = ref('')

const studentQuery = reactive({ page: 1, size: 100, name: '', studentNo: '', classId: '', status: '' })
const letterQuery = reactive({ page: 1, size: 10, studentId: '', status: '' })
const sendForm = reactive<{ templateId: Id | ''; customContent: string }>({ templateId: '', customContent: '' })

const allSelected = computed(
  () => students.value.length > 0 && students.value.every((student) => selectedStudents.value.includes(student.id)),
)

function showError(err: unknown) {
  error.value = err instanceof Error ? err.message : '操作失败'
}

async function loadBasics() {
  const [templatePage, classList] = await Promise.all([templateApi.mine({ page: 1, size: 100 }), basicApi.classes()])
  templates.value = templatePage.records || []
  classes.value = classList
}

async function loadStudents() {
  try {
    const data = await studentApi.list(studentQuery)
    students.value = data.records || []
  } catch (err) {
    showError(err)
  }
}

async function loadLetters() {
  try {
    const data = await letterApi.list(letterQuery)
    letters.value = data.records || []
    total.value = data.total || 0
  } catch (err) {
    showError(err)
  }
}

function toggleAllStudents() {
  selectedStudents.value = allSelected.value ? [] : students.value.map((student) => student.id)
}

async function sendLetters() {
  error.value = ''
  message.value = ''
  if (!sendForm.templateId || selectedStudents.value.length === 0) {
    error.value = '请选择模板和至少一个学生'
    return
  }
  try {
    const customContents = sendForm.customContent
      ? Object.fromEntries(selectedStudents.value.map((id) => [String(id), sendForm.customContent]))
      : {}
    const result = await letterApi.send({
      templateId: sendForm.templateId,
      studentIds: selectedStudents.value,
      customContents,
    })
    message.value = `发送完成：成功 ${result.successCount || 0}，失败 ${result.failCount || 0}`
    selectedStudents.value = []
    await loadLetters()
  } catch (err) {
    showError(err)
  }
}

async function resend() {
  if (selectedLetters.value.length === 0) {
    error.value = '请选择要重发的信件'
    return
  }
  try {
    await letterApi.resend(selectedLetters.value)
    message.value = '重发任务已提交'
    selectedLetters.value = []
    await loadLetters()
  } catch (err) {
    showError(err)
  }
}

function openEdit(row: StudentLetter) {
  editingLetter.value = row
  editContent.value = row.content || ''
  editOpen.value = true
}

async function saveEdit() {
  if (!editingLetter.value) return
  try {
    await letterApi.update(editingLetter.value.id, editContent.value)
    editOpen.value = false
    message.value = '信件内容已更新'
    await loadLetters()
  } catch (err) {
    showError(err)
  }
}

onMounted(async () => {
  try {
    await loadBasics()
    await Promise.all([loadStudents(), loadLetters()])
  } catch (err) {
    showError(err)
  }
})
</script>

<template>
  <section class="page">
    <MessageBanner :message="message" type="success" />
    <MessageBanner :message="error" type="error" />

    <div class="split-grid">
      <section class="panel">
        <div class="section-title">
          <h2>选择发送对象</h2>
          <p class="muted">辅导员角色可批量发送，其他角色会收到后端权限提示。</p>
        </div>
        <form class="filters" style="margin-top: 14px" @submit.prevent="loadStudents">
          <label>
            姓名
            <input v-model.trim="studentQuery.name" />
          </label>
          <label>
            学号
            <input v-model.trim="studentQuery.studentNo" />
          </label>
          <label>
            班级
            <select v-model="studentQuery.classId">
              <option value="">全部</option>
              <option v-for="klass in classes" :key="klass.id" :value="klass.id">{{ klass.name }}</option>
            </select>
          </label>
          <button class="button ghost" type="submit">查询学生</button>
        </form>
        <div class="table-wrap" style="margin-top: 12px">
          <table>
            <thead>
              <tr>
                <th><input type="checkbox" :checked="allSelected" @change="toggleAllStudents" /></th>
                <th>学号</th>
                <th>姓名</th>
                <th>班级ID</th>
                <th>状态</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="student in students" :key="student.id">
                <td><input v-model="selectedStudents" type="checkbox" :value="student.id" /></td>
                <td>{{ student.studentNo }}</td>
                <td>{{ student.name }}</td>
                <td>{{ student.classId || '-' }}</td>
                <td><StatusBadge :value="student.status" /></td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section class="panel">
        <div class="section-title">
          <h2>发送设置</h2>
          <p class="muted">可选填统一个性化内容，后端会按学生生成快照。</p>
        </div>
        <form class="form-grid wide" style="margin-top: 14px" @submit.prevent="sendLetters">
          <label>
            模板
            <select v-model="sendForm.templateId" required>
              <option value="">请选择</option>
              <option v-for="template in templates" :key="template.id" :value="template.id">{{ template.name }}</option>
            </select>
          </label>
          <label style="grid-column: 1 / -1">
            统一个性化 HTML
            <textarea v-model="sendForm.customContent" />
          </label>
          <div class="actions">
            <button class="button primary" type="submit">发送给 {{ selectedStudents.length }} 名学生</button>
          </div>
        </form>
      </section>
    </div>

    <section class="panel">
      <div class="toolbar">
        <div class="section-title">
          <h2>信件记录</h2>
          <p class="muted">查看发送状态、查阅时间，并对已选信件重发。</p>
        </div>
        <button class="button ghost" @click="resend">重发选中</button>
      </div>
      <form class="filters" style="margin-top: 14px" @submit.prevent="loadLetters">
        <label>
          学生ID
          <input v-model.trim="letterQuery.studentId" />
        </label>
        <label>
          状态
          <select v-model="letterQuery.status">
            <option value="">全部</option>
            <option value="SENT">已发送</option>
            <option value="READ">已查阅</option>
            <option value="FAILED">发送失败</option>
          </select>
        </label>
        <button class="button ghost" type="submit">查询</button>
      </form>
      <div class="table-wrap" style="margin-top: 12px">
        <table>
          <thead>
            <tr>
              <th>选择</th>
              <th>ID</th>
              <th>学生</th>
              <th>家长</th>
              <th>状态</th>
              <th>发送时间</th>
              <th>查阅时间</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in letters" :key="row.id">
              <td><input v-model="selectedLetters" type="checkbox" :value="row.id" /></td>
              <td>{{ row.id }}</td>
              <td>{{ row.studentName || row.studentId }}</td>
              <td>{{ row.parentName || row.parentId || '-' }}</td>
              <td><StatusBadge :value="row.status" /></td>
              <td>{{ formatDateTime(row.sendTime) }}</td>
              <td>{{ formatDateTime(row.readTime) }}</td>
              <td><button class="button link" @click="openEdit(row)">编辑内容</button></td>
            </tr>
          </tbody>
        </table>
      </div>
      <DataPager
        :page="letterQuery.page"
        :size="letterQuery.size"
        :total="total"
        @change="
          (page) => {
            letterQuery.page = page
            loadLetters()
          }
        "
      />
    </section>

    <ModalPanel :open="editOpen" title="编辑信件内容" @close="editOpen = false">
      <form class="form-grid wide" @submit.prevent="saveEdit">
        <label style="grid-column: 1 / -1">
          内容 HTML
          <textarea v-model="editContent" rows="14" />
        </label>
        <div class="actions">
          <button class="button primary" type="submit">保存</button>
        </div>
      </form>
    </ModalPanel>
  </section>
</template>
