<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import DataPager from '@/components/DataPager.vue'
import MessageBanner from '@/components/MessageBanner.vue'
import ModalPanel from '@/components/ModalPanel.vue'
import StatusBadge from '@/components/StatusBadge.vue'
import { basicApi, parentAccountApi, studentApi } from '@/api/modules'
import type {
  ClassInfo,
  College,
  Id,
  ParentAccount,
  Student,
  StudentAward,
  StudentCadre,
  StudentParent,
  StudentScore,
} from '@/types'
import { formatDateTime, toDateTimeInput } from '@/utils/format'

type DetailTab = 'parents' | 'accounts' | 'scores' | 'awards' | 'cadres'

const students = ref<Student[]>([])
const colleges = ref<College[]>([])
const classes = ref<ClassInfo[]>([])
const statuses = ref<Array<{ label: string; value: string }>>([])
const selected = ref<Student | null>(null)
const tab = ref<DetailTab>('parents')
const total = ref(0)
const message = ref('')
const error = ref('')

const query = reactive({ page: 1, size: 10, name: '', studentNo: '', collegeId: '', classId: '', status: '' })
const studentModal = ref(false)
const studentEditingId = ref<Id | null>(null)
const studentForm = reactive({
  studentNo: '',
  name: '',
  idCard: '',
  collegeId: '',
  classId: '',
  counselorId: '',
  enrollmentYear: '',
  status: 'ACTIVE',
})

const parentRows = ref<StudentParent[]>([])
const accountRows = ref<ParentAccount[]>([])
const scoreRows = ref<StudentScore[]>([])
const awardRows = ref<StudentAward[]>([])
const cadreRows = ref<StudentCadre[]>([])

const simpleModal = ref(false)
const simpleTitle = ref('')
const simpleType = ref<DetailTab>('parents')
const editingDetailId = ref<Id | null>(null)

const parentForm = reactive({ name: '', relation: '', phone: '', isDefault: 0, sourceType: 'MANUAL' })
const accountForm = reactive({ username: '', phone: '', password: '', status: 'ACTIVE' })
const scoreForm = reactive({ courseName: '', score: 0, academicYear: '', semester: 1 })
const awardForm = reactive({ awardName: '', awardLevel: '', awardTime: '' })
const cadreForm = reactive({ positionName: '', startTime: '', endTime: '' })

function showError(err: unknown) {
  error.value = err instanceof Error ? err.message : '操作失败'
}

async function loadBasics() {
  const [collegeList, classList, statusList] = await Promise.all([
    basicApi.colleges(),
    basicApi.classes(),
    basicApi.statuses(),
  ])
  colleges.value = collegeList
  classes.value = classList
  statuses.value = statusList
}

async function loadStudents() {
  try {
    const data = await studentApi.list(query)
    students.value = data.records || []
    total.value = data.total || 0
  } catch (err) {
    showError(err)
  }
}

async function refreshDetail() {
  if (!selected.value) return
  try {
    const studentId = selected.value.id
    const [parents, accounts, scores, awards, cadres] = await Promise.all([
      studentApi.parents(studentId),
      parentAccountApi.list({ page: 1, size: 50, studentId }),
      studentApi.scores(studentId),
      studentApi.awards(studentId),
      studentApi.cadres(studentId),
    ])
    parentRows.value = parents
    accountRows.value = accounts.records || []
    scoreRows.value = scores
    awardRows.value = awards
    cadreRows.value = cadres
  } catch (err) {
    showError(err)
  }
}

async function selectStudent(row: Student) {
  selected.value = row
  await refreshDetail()
}

function openStudent(row?: Student) {
  studentEditingId.value = row?.id || null
  studentForm.studentNo = row?.studentNo || ''
  studentForm.name = row?.name || ''
  studentForm.idCard = row?.idCard || ''
  studentForm.collegeId = row?.collegeId ? String(row.collegeId) : ''
  studentForm.classId = row?.classId ? String(row.classId) : ''
  studentForm.counselorId = row?.counselorId ? String(row.counselorId) : ''
  studentForm.enrollmentYear = row?.enrollmentYear || ''
  studentForm.status = row?.status || 'ACTIVE'
  studentModal.value = true
}

async function saveStudent() {
  try {
    const payload = {
      studentNo: studentForm.studentNo,
      name: studentForm.name,
      idCard: studentForm.idCard,
      collegeId: studentForm.collegeId ? Number(studentForm.collegeId) : undefined,
      classId: studentForm.classId ? Number(studentForm.classId) : undefined,
      counselorId: studentForm.counselorId ? Number(studentForm.counselorId) : undefined,
      enrollmentYear: studentForm.enrollmentYear,
      status: studentForm.status,
    }
    if (studentEditingId.value) await studentApi.update(studentEditingId.value, payload)
    else await studentApi.create(payload)
    studentModal.value = false
    message.value = '学生信息已保存'
    await loadStudents()
  } catch (err) {
    showError(err)
  }
}

async function removeStudent(id: Id) {
  if (!window.confirm('确认删除该学生？')) return
  try {
    await studentApi.remove(id)
    if (selected.value?.id === id) selected.value = null
    await loadStudents()
  } catch (err) {
    showError(err)
  }
}

async function exportStudents() {
  try {
    await studentApi.export(query)
  } catch (err) {
    showError(err)
  }
}

function openDetail(type: DetailTab, row?: StudentParent | ParentAccount | StudentScore | StudentAward | StudentCadre) {
  simpleType.value = type
  simpleTitle.value =
    type === 'parents'
      ? '家长联系人'
      : type === 'accounts'
        ? '家长账号'
        : type === 'scores'
          ? '成绩'
          : type === 'awards'
            ? '获奖记录'
            : '班干部记录'
  editingDetailId.value = row?.id || null

  if (type === 'parents') {
    const item = row as StudentParent | undefined
    parentForm.name = item?.name || ''
    parentForm.relation = item?.relation || ''
    parentForm.phone = item?.phone || ''
    parentForm.isDefault = item?.isDefault || 0
    parentForm.sourceType = item?.sourceType || 'MANUAL'
  }
  if (type === 'accounts') {
    const item = row as ParentAccount | undefined
    accountForm.username = item?.username || ''
    accountForm.phone = item?.phone || ''
    accountForm.password = ''
    accountForm.status = item?.status || 'ACTIVE'
  }
  if (type === 'scores') {
    const item = row as StudentScore | undefined
    scoreForm.courseName = item?.courseName || ''
    scoreForm.score = item?.score || 0
    scoreForm.academicYear = item?.academicYear || ''
    scoreForm.semester = item?.semester || 1
  }
  if (type === 'awards') {
    const item = row as StudentAward | undefined
    awardForm.awardName = item?.awardName || ''
    awardForm.awardLevel = item?.awardLevel || ''
    awardForm.awardTime = toDateTimeInput(item?.awardTime)
  }
  if (type === 'cadres') {
    const item = row as StudentCadre | undefined
    cadreForm.positionName = item?.positionName || ''
    cadreForm.startTime = toDateTimeInput(item?.startTime)
    cadreForm.endTime = toDateTimeInput(item?.endTime)
  }
  simpleModal.value = true
}

async function saveDetail() {
  if (!selected.value) return
  try {
    const studentId = selected.value.id
    if (simpleType.value === 'parents') {
      if (editingDetailId.value) await studentApi.updateParent(editingDetailId.value, parentForm)
      else await studentApi.createParent(studentId, parentForm)
    }
    if (simpleType.value === 'accounts') {
      const payload = { ...accountForm, studentId }
      if (editingDetailId.value) await parentAccountApi.update(editingDetailId.value, payload)
      else await parentAccountApi.create(payload)
    }
    if (simpleType.value === 'scores') {
      if (editingDetailId.value) await studentApi.updateScore(editingDetailId.value, scoreForm)
      else await studentApi.createScore(studentId, scoreForm)
    }
    if (simpleType.value === 'awards') {
      if (editingDetailId.value) await studentApi.updateAward(editingDetailId.value, awardForm)
      else await studentApi.createAward(studentId, awardForm)
    }
    if (simpleType.value === 'cadres') {
      if (editingDetailId.value) await studentApi.updateCadre(editingDetailId.value, cadreForm)
      else await studentApi.createCadre(studentId, cadreForm)
    }
    simpleModal.value = false
    message.value = '详情已保存'
    await refreshDetail()
  } catch (err) {
    showError(err)
  }
}

async function removeDetail(type: DetailTab, id: Id) {
  if (!window.confirm('确认删除该记录？')) return
  try {
    if (type === 'parents') await studentApi.removeParent(id)
    if (type === 'accounts') await parentAccountApi.remove(id)
    if (type === 'scores') await studentApi.removeScore(id)
    if (type === 'awards') await studentApi.removeAward(id)
    if (type === 'cadres') await studentApi.removeCadre(id)
    await refreshDetail()
  } catch (err) {
    showError(err)
  }
}

async function setDefaultParent(id: Id) {
  try {
    await studentApi.setDefaultParent(id)
    await refreshDetail()
  } catch (err) {
    showError(err)
  }
}

async function importScores(event: Event) {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return
  try {
    const result = await studentApi.importScores(file)
    message.value = `成绩导入完成：成功 ${result.successCount || 0}，失败 ${result.failCount || 0}`
    await refreshDetail()
  } catch (err) {
    showError(err)
  } finally {
    target.value = ''
  }
}

onMounted(async () => {
  try {
    await loadBasics()
    await loadStudents()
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
        <div class="toolbar">
          <div class="section-title">
            <h2>学生列表</h2>
            <p class="muted">点击行查看学生关联信息。</p>
          </div>
          <div class="actions">
            <button class="button ghost" @click="exportStudents">导出</button>
            <button class="button primary" @click="openStudent()">新增学生</button>
          </div>
        </div>
        <form class="filters" style="margin-top: 14px" @submit.prevent="loadStudents">
          <label>
            姓名
            <input v-model.trim="query.name" />
          </label>
          <label>
            学号
            <input v-model.trim="query.studentNo" />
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
            状态
            <select v-model="query.status">
              <option value="">全部</option>
              <option v-for="item in statuses" :key="item.value" :value="item.value">{{ item.label }}</option>
            </select>
          </label>
          <button class="button ghost" type="submit">查询</button>
        </form>
        <div class="table-wrap" style="margin-top: 12px">
          <table>
            <thead>
              <tr>
                <th>学号</th>
                <th>姓名</th>
                <th>学院ID</th>
                <th>班级ID</th>
                <th>入学年</th>
                <th>状态</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in students" :key="row.id" @click="selectStudent(row)">
                <td>{{ row.studentNo }}</td>
                <td>{{ row.name }}</td>
                <td>{{ row.collegeId || '-' }}</td>
                <td>{{ row.classId || '-' }}</td>
                <td>{{ row.enrollmentYear || '-' }}</td>
                <td><StatusBadge :value="row.status" /></td>
                <td class="actions" @click.stop>
                  <button class="button link" @click="openStudent(row)">编辑</button>
                  <button class="button link" @click="removeStudent(row.id)">删除</button>
                </td>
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
              loadStudents()
            }
          "
        />
      </section>

      <aside class="panel detail-panel">
        <template v-if="selected">
          <div class="section-title">
            <h2>{{ selected.name }}</h2>
            <p class="muted">{{ selected.studentNo }} · 学生ID {{ selected.id }}</p>
          </div>
          <div class="tabs">
            <button class="button" :class="{ active: tab === 'parents' }" @click="tab = 'parents'">联系人</button>
            <button class="button" :class="{ active: tab === 'accounts' }" @click="tab = 'accounts'">账号</button>
            <button class="button" :class="{ active: tab === 'scores' }" @click="tab = 'scores'">成绩</button>
            <button class="button" :class="{ active: tab === 'awards' }" @click="tab = 'awards'">获奖</button>
            <button class="button" :class="{ active: tab === 'cadres' }" @click="tab = 'cadres'">班干部</button>
          </div>

          <div v-if="tab === 'parents'">
            <button class="button primary" @click="openDetail('parents')">新增联系人</button>
            <div class="table-wrap" style="margin-top: 10px">
              <table>
                <tbody>
                  <tr v-for="row in parentRows" :key="row.id">
                    <td>{{ row.name }} / {{ row.relation || '-' }} / {{ row.phone || '-' }}</td>
                    <td><StatusBadge :value="row.isDefault" /></td>
                    <td class="actions">
                      <button class="button link" @click="setDefaultParent(row.id)">默认</button>
                      <button class="button link" @click="openDetail('parents', row)">编辑</button>
                      <button class="button link" @click="removeDetail('parents', row.id)">删除</button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div v-if="tab === 'accounts'">
            <button class="button primary" @click="openDetail('accounts')">新增账号</button>
            <div class="table-wrap" style="margin-top: 10px">
              <table>
                <tbody>
                  <tr v-for="row in accountRows" :key="row.id">
                    <td>{{ row.username }} / {{ row.phone || '-' }}</td>
                    <td>{{ formatDateTime(row.lastLoginTime) }}</td>
                    <td class="actions">
                      <button class="button link" @click="openDetail('accounts', row)">编辑</button>
                      <button class="button link" @click="removeDetail('accounts', row.id)">删除</button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div v-if="tab === 'scores'">
            <div class="actions">
              <button class="button primary" @click="openDetail('scores')">新增成绩</button>
              <label class="button ghost" style="display: inline-flex">
                导入 Excel
                <input hidden type="file" accept=".xlsx,.xls" @change="importScores" />
              </label>
            </div>
            <div class="table-wrap" style="margin-top: 10px">
              <table>
                <tbody>
                  <tr v-for="row in scoreRows" :key="row.id">
                    <td>{{ row.courseName }} / {{ row.score }} / {{ row.academicYear || '-' }} 第{{ row.semester }}学期</td>
                    <td class="actions">
                      <button class="button link" @click="openDetail('scores', row)">编辑</button>
                      <button class="button link" @click="removeDetail('scores', row.id)">删除</button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div v-if="tab === 'awards'">
            <button class="button primary" @click="openDetail('awards')">新增获奖</button>
            <div class="table-wrap" style="margin-top: 10px">
              <table>
                <tbody>
                  <tr v-for="row in awardRows" :key="row.id">
                    <td>{{ row.awardName }} / {{ row.awardLevel || '-' }} / {{ formatDateTime(row.awardTime) }}</td>
                    <td class="actions">
                      <button class="button link" @click="openDetail('awards', row)">编辑</button>
                      <button class="button link" @click="removeDetail('awards', row.id)">删除</button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div v-if="tab === 'cadres'">
            <button class="button primary" @click="openDetail('cadres')">新增班干部</button>
            <div class="table-wrap" style="margin-top: 10px">
              <table>
                <tbody>
                  <tr v-for="row in cadreRows" :key="row.id">
                    <td>{{ row.positionName }} / {{ formatDateTime(row.startTime) }} - {{ formatDateTime(row.endTime) }}</td>
                    <td class="actions">
                      <button class="button link" @click="openDetail('cadres', row)">编辑</button>
                      <button class="button link" @click="removeDetail('cadres', row.id)">删除</button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </template>
        <div v-else class="empty">
          <strong>选择学生</strong>
          <p>从左侧列表点选一名学生后查看关联信息。</p>
        </div>
      </aside>
    </div>

    <ModalPanel :open="studentModal" title="学生信息" @close="studentModal = false">
      <form class="form-grid" @submit.prevent="saveStudent">
        <label>
          学号
          <input v-model.trim="studentForm.studentNo" required />
        </label>
        <label>
          姓名
          <input v-model.trim="studentForm.name" required />
        </label>
        <label>
          身份证号
          <input v-model.trim="studentForm.idCard" />
        </label>
        <label>
          学院
          <select v-model="studentForm.collegeId">
            <option value="">请选择</option>
            <option v-for="college in colleges" :key="college.id" :value="college.id">{{ college.name }}</option>
          </select>
        </label>
        <label>
          班级
          <select v-model="studentForm.classId">
            <option value="">请选择</option>
            <option v-for="klass in classes" :key="klass.id" :value="klass.id">{{ klass.name }}</option>
          </select>
        </label>
        <label>
          辅导员ID
          <input v-model.trim="studentForm.counselorId" />
        </label>
        <label>
          入学年
          <input v-model.trim="studentForm.enrollmentYear" />
        </label>
        <label>
          状态
          <select v-model="studentForm.status">
            <option v-for="item in statuses" :key="item.value" :value="item.value">{{ item.label }}</option>
          </select>
        </label>
        <div class="actions">
          <button class="button primary" type="submit">保存</button>
        </div>
      </form>
    </ModalPanel>

    <ModalPanel :open="simpleModal" :title="simpleTitle" @close="simpleModal = false">
      <form class="form-grid" @submit.prevent="saveDetail">
        <template v-if="simpleType === 'parents'">
          <label>姓名 <input v-model.trim="parentForm.name" required /></label>
          <label>关系 <input v-model.trim="parentForm.relation" /></label>
          <label>手机号 <input v-model.trim="parentForm.phone" /></label>
          <label>默认 <select v-model.number="parentForm.isDefault"><option :value="0">否</option><option :value="1">是</option></select></label>
        </template>
        <template v-if="simpleType === 'accounts'">
          <label>用户名 <input v-model.trim="accountForm.username" required /></label>
          <label>手机号 <input v-model.trim="accountForm.phone" /></label>
          <label>密码 <input v-model="accountForm.password" type="password" /></label>
          <label>状态 <input v-model.trim="accountForm.status" /></label>
        </template>
        <template v-if="simpleType === 'scores'">
          <label>课程 <input v-model.trim="scoreForm.courseName" required /></label>
          <label>分数 <input v-model.number="scoreForm.score" required type="number" step="0.01" /></label>
          <label>学年 <input v-model.trim="scoreForm.academicYear" /></label>
          <label>学期 <input v-model.number="scoreForm.semester" type="number" /></label>
        </template>
        <template v-if="simpleType === 'awards'">
          <label>奖项 <input v-model.trim="awardForm.awardName" required /></label>
          <label>级别 <input v-model.trim="awardForm.awardLevel" /></label>
          <label>获奖时间 <input v-model="awardForm.awardTime" type="datetime-local" /></label>
        </template>
        <template v-if="simpleType === 'cadres'">
          <label>职务 <input v-model.trim="cadreForm.positionName" required /></label>
          <label>开始时间 <input v-model="cadreForm.startTime" type="datetime-local" /></label>
          <label>结束时间 <input v-model="cadreForm.endTime" type="datetime-local" /></label>
        </template>
        <div class="actions">
          <button class="button primary" type="submit">保存</button>
        </div>
      </form>
    </ModalPanel>
  </section>
</template>
