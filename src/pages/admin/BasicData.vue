<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import DataPager from '@/components/DataPager.vue'
import MessageBanner from '@/components/MessageBanner.vue'
import ModalPanel from '@/components/ModalPanel.vue'
import { basicApi, classApi, collegeApi } from '@/api/modules'
import type { ClassInfo, College, Counselor, Id } from '@/types'

const colleges = ref<College[]>([])
const collegeRows = ref<College[]>([])
const classRows = ref<ClassInfo[]>([])
const counselors = ref<Counselor[]>([])
const error = ref('')
const message = ref('')

const collegeQuery = reactive({ page: 1, size: 10, name: '' })
const classQuery = reactive({ page: 1, size: 10, name: '', collegeId: '', grade: '' })
const collegeTotal = ref(0)
const classTotal = ref(0)

const collegeModal = ref(false)
const classModal = ref(false)
const editingCollegeId = ref<Id | null>(null)
const editingClassId = ref<Id | null>(null)
const collegeForm = reactive({ name: '' })
const classForm = reactive({ name: '', collegeId: '', counselorId: '', grade: '' })

function showError(err: unknown) {
  error.value = err instanceof Error ? err.message : '操作失败'
}

async function loadBasics() {
  colleges.value = await basicApi.colleges()
  counselors.value = await basicApi.counselors()
}

async function loadColleges() {
  const data = await collegeApi.list(collegeQuery)
  collegeRows.value = data.records || []
  collegeTotal.value = data.total || 0
}

async function loadClasses() {
  const data = await classApi.list(classQuery)
  classRows.value = data.records || []
  classTotal.value = data.total || 0
}

async function refresh() {
  error.value = ''
  try {
    await Promise.all([loadBasics(), loadColleges(), loadClasses()])
  } catch (err) {
    showError(err)
  }
}

function openCollege(row?: College) {
  editingCollegeId.value = row?.id || null
  collegeForm.name = row?.name || ''
  collegeModal.value = true
}

async function saveCollege() {
  try {
    if (editingCollegeId.value) await collegeApi.update(editingCollegeId.value, collegeForm)
    else await collegeApi.create(collegeForm)
    collegeModal.value = false
    message.value = '学院已保存'
    await refresh()
  } catch (err) {
    showError(err)
  }
}

function openClass(row?: ClassInfo) {
  editingClassId.value = row?.id || null
  classForm.name = row?.name || ''
  classForm.collegeId = row?.collegeId ? String(row.collegeId) : ''
  classForm.counselorId = row?.counselorId ? String(row.counselorId) : ''
  classForm.grade = row?.grade || ''
  classModal.value = true
}

async function saveClass() {
  try {
    const payload = {
      name: classForm.name,
      collegeId: Number(classForm.collegeId),
      counselorId: classForm.counselorId ? Number(classForm.counselorId) : undefined,
      grade: classForm.grade,
    }
    if (editingClassId.value) await classApi.update(editingClassId.value, payload)
    else await classApi.create(payload)
    classModal.value = false
    message.value = '班级已保存'
    await refresh()
  } catch (err) {
    showError(err)
  }
}

async function removeCollege(id: Id) {
  if (!window.confirm('确认删除该学院？')) return
  try {
    await collegeApi.remove(id)
    await refresh()
  } catch (err) {
    showError(err)
  }
}

async function removeClass(id: Id) {
  if (!window.confirm('确认删除该班级？')) return
  try {
    await classApi.remove(id)
    await refresh()
  } catch (err) {
    showError(err)
  }
}

onMounted(refresh)
</script>

<template>
  <section class="page">
    <MessageBanner :message="message" type="success" />
    <MessageBanner :message="error" type="error" />

    <div class="split-grid">
      <section class="panel">
        <div class="toolbar">
          <div class="section-title">
            <h2>学院管理</h2>
            <p class="muted">学校角色可增删改查。</p>
          </div>
          <button class="button primary" @click="openCollege()">新增学院</button>
        </div>
        <form class="filters" @submit.prevent="loadColleges">
          <label>
            学院名称
            <input v-model.trim="collegeQuery.name" />
          </label>
          <button class="button ghost" type="submit">查询</button>
        </form>
        <div class="table-wrap" style="margin-top: 12px">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>名称</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in collegeRows" :key="row.id">
                <td>{{ row.id }}</td>
                <td>{{ row.name }}</td>
                <td class="actions">
                  <button class="button link" @click="openCollege(row)">编辑</button>
                  <button class="button link" @click="removeCollege(row.id)">删除</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <DataPager
          :page="collegeQuery.page"
          :size="collegeQuery.size"
          :total="collegeTotal"
          @change="
            (page) => {
              collegeQuery.page = page
              loadColleges()
            }
          "
        />
      </section>

      <section class="panel">
        <div class="toolbar">
          <div class="section-title">
            <h2>班级管理</h2>
            <p class="muted">维护年级、学院和辅导员归属。</p>
          </div>
          <button class="button primary" @click="openClass()">新增班级</button>
        </div>
        <form class="filters" @submit.prevent="loadClasses">
          <label>
            班级
            <input v-model.trim="classQuery.name" />
          </label>
          <label>
            学院
            <select v-model="classQuery.collegeId">
              <option value="">全部</option>
              <option v-for="college in colleges" :key="college.id" :value="college.id">{{ college.name }}</option>
            </select>
          </label>
          <label>
            年级
            <input v-model.trim="classQuery.grade" />
          </label>
          <button class="button ghost" type="submit">查询</button>
        </form>
        <div class="table-wrap" style="margin-top: 12px">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>班级</th>
                <th>学院ID</th>
                <th>年级</th>
                <th>辅导员ID</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in classRows" :key="row.id">
                <td>{{ row.id }}</td>
                <td>{{ row.name }}</td>
                <td>{{ row.collegeId || '-' }}</td>
                <td>{{ row.grade || '-' }}</td>
                <td>{{ row.counselorId || '-' }}</td>
                <td class="actions">
                  <button class="button link" @click="openClass(row)">编辑</button>
                  <button class="button link" @click="removeClass(row.id)">删除</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <DataPager
          :page="classQuery.page"
          :size="classQuery.size"
          :total="classTotal"
          @change="
            (page) => {
              classQuery.page = page
              loadClasses()
            }
          "
        />
      </section>
    </div>

    <ModalPanel :open="collegeModal" title="学院信息" @close="collegeModal = false">
      <form class="form-grid" @submit.prevent="saveCollege">
        <label>
          学院名称
          <input v-model.trim="collegeForm.name" required />
        </label>
        <div class="actions">
          <button class="button primary" type="submit">保存</button>
        </div>
      </form>
    </ModalPanel>

    <ModalPanel :open="classModal" title="班级信息" @close="classModal = false">
      <form class="form-grid" @submit.prevent="saveClass">
        <label>
          班级名称
          <input v-model.trim="classForm.name" required />
        </label>
        <label>
          学院
          <select v-model="classForm.collegeId" required>
            <option value="">请选择</option>
            <option v-for="college in colleges" :key="college.id" :value="college.id">{{ college.name }}</option>
          </select>
        </label>
        <label>
          辅导员
          <select v-model="classForm.counselorId">
            <option value="">未指定</option>
            <option v-for="counselor in counselors" :key="counselor.id" :value="counselor.id">
              {{ counselor.realName || counselor.username || counselor.id }}
            </option>
          </select>
        </label>
        <label>
          年级
          <input v-model.trim="classForm.grade" />
        </label>
        <div class="actions">
          <button class="button primary" type="submit">保存</button>
        </div>
      </form>
    </ModalPanel>
  </section>
</template>
