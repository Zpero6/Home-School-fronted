<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import DataPager from '@/components/DataPager.vue'
import MessageBanner from '@/components/MessageBanner.vue'
import ModalPanel from '@/components/ModalPanel.vue'
import StatusBadge from '@/components/StatusBadge.vue'
import { templateApi } from '@/api/modules'
import type { Id, LetterTemplate } from '@/types'
import { formatDateTime } from '@/utils/format'

const mode = ref<'mine' | 'shared'>('mine')
const rows = ref<LetterTemplate[]>([])
const total = ref(0)
const query = reactive({ page: 1, size: 10, name: '' })
const modalOpen = ref(false)
const editingId = ref<Id | null>(null)
const form = reactive({ name: '', content: '', backgroundUrl: '', logoUrl: '' })
const message = ref('')
const error = ref('')

function showError(err: unknown) {
  error.value = err instanceof Error ? err.message : '操作失败'
}

async function load() {
  error.value = ''
  try {
    const data = mode.value === 'mine' ? await templateApi.mine(query) : await templateApi.shared(query)
    rows.value = data.records || []
    total.value = data.total || 0
  } catch (err) {
    showError(err)
  }
}

function switchMode(next: 'mine' | 'shared') {
  mode.value = next
  query.page = 1
  load()
}

function openForm(row?: LetterTemplate) {
  editingId.value = row?.id || null
  form.name = row?.name || ''
  form.content = row?.content || ''
  form.backgroundUrl = row?.backgroundUrl || ''
  form.logoUrl = row?.logoUrl || ''
  modalOpen.value = true
}

async function save() {
  try {
    if (editingId.value) await templateApi.update(editingId.value, form)
    else await templateApi.create(form)
    modalOpen.value = false
    message.value = '模板已保存'
    await load()
  } catch (err) {
    showError(err)
  }
}

async function remove(id: Id) {
  if (!window.confirm('确认删除该模板？')) return
  try {
    await templateApi.remove(id)
    await load()
  } catch (err) {
    showError(err)
  }
}

async function share(row: LetterTemplate) {
  try {
    await templateApi.share(row.id, row.isShared === 1 ? 0 : 1)
    await load()
  } catch (err) {
    showError(err)
  }
}

async function copy(id: Id) {
  try {
    await templateApi.copy(id)
    message.value = '共享模板已复制到我的模板'
  } catch (err) {
    showError(err)
  }
}

onMounted(load)
</script>

<template>
  <section class="page">
    <MessageBanner :message="message" type="success" />
    <MessageBanner :message="error" type="error" />
    <section class="panel">
      <div class="toolbar">
        <div class="section-title">
          <h2>信件模板</h2>
          <p class="muted">模板内容以 HTML 保存，发送时生成信件快照。</p>
        </div>
        <button class="button primary" @click="openForm()">新增模板</button>
      </div>

      <div class="tabs" style="margin-top: 14px">
        <button class="button" :class="{ active: mode === 'mine' }" @click="switchMode('mine')">我的模板</button>
        <button class="button" :class="{ active: mode === 'shared' }" @click="switchMode('shared')">共享模板</button>
      </div>

      <form class="filters" style="margin-top: 14px" @submit.prevent="load">
        <label>
          模板名称
          <input v-model.trim="query.name" />
        </label>
        <button class="button ghost" type="submit">查询</button>
      </form>

      <div class="table-wrap" style="margin-top: 12px">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>名称</th>
              <th>共享</th>
              <th>创建人</th>
              <th>更新时间</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in rows" :key="row.id">
              <td>{{ row.id }}</td>
              <td>{{ row.name }}</td>
              <td><StatusBadge :value="row.isShared" /></td>
              <td>{{ row.creatorType || '-' }} / {{ row.creatorId || '-' }}</td>
              <td>{{ formatDateTime(row.updateTime || row.createTime) }}</td>
              <td class="actions">
                <button v-if="mode === 'mine'" class="button link" @click="openForm(row)">编辑</button>
                <button v-if="mode === 'mine'" class="button link" @click="share(row)">
                  {{ row.isShared === 1 ? '取消共享' : '共享' }}
                </button>
                <button v-if="mode === 'mine'" class="button link" @click="remove(row.id)">删除</button>
                <button v-else class="button link" @click="copy(row.id)">复制</button>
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
            load()
          }
        "
      />
    </section>

    <ModalPanel :open="modalOpen" title="模板编辑" @close="modalOpen = false">
      <form class="form-grid wide" @submit.prevent="save">
        <label>
          模板名称
          <input v-model.trim="form.name" required />
        </label>
        <label>
          背景图 URL
          <input v-model.trim="form.backgroundUrl" />
        </label>
        <label>
          Logo URL
          <input v-model.trim="form.logoUrl" />
        </label>
        <label style="grid-column: 1 / -1">
          模板 HTML
          <textarea v-model="form.content" required rows="12" />
        </label>
        <div class="actions">
          <button class="button primary" type="submit">保存</button>
        </div>
      </form>
    </ModalPanel>
  </section>
</template>
