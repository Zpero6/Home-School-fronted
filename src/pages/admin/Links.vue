<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import MessageBanner from '@/components/MessageBanner.vue'
import ModalPanel from '@/components/ModalPanel.vue'
import { linkApi } from '@/api/modules'
import type { ExternalLink, Id } from '@/types'

const rows = ref<ExternalLink[]>([])
const query = reactive({ title: '' })
const form = reactive({ title: '', url: '', sort: 0 })
const editingId = ref<Id | null>(null)
const modalOpen = ref(false)
const message = ref('')
const error = ref('')

function showError(err: unknown) {
  error.value = err instanceof Error ? err.message : '操作失败'
}

async function load() {
  try {
    rows.value = await linkApi.list(query)
  } catch (err) {
    showError(err)
  }
}

function openForm(row?: ExternalLink) {
  editingId.value = row?.id || null
  form.title = row?.title || ''
  form.url = row?.url || ''
  form.sort = row?.sort || 0
  modalOpen.value = true
}

async function save() {
  try {
    if (editingId.value) await linkApi.update(editingId.value, form)
    else await linkApi.create(form)
    modalOpen.value = false
    message.value = '外链已保存'
    await load()
  } catch (err) {
    showError(err)
  }
}

async function remove(id: Id) {
  if (!window.confirm('确认删除该外链？')) return
  try {
    await linkApi.remove(id)
    await load()
  } catch (err) {
    showError(err)
  }
}

async function saveSort() {
  try {
    await linkApi.sort(rows.value.map((row) => ({ id: row.id, sort: Number(row.sort || 0) })))
    message.value = '排序已保存'
    await load()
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
          <h2>外部链接</h2>
          <p class="muted">学校角色维护，家长端同步展示。</p>
        </div>
        <div class="actions">
          <button class="button ghost" @click="saveSort">保存排序</button>
          <button class="button primary" @click="openForm()">新增链接</button>
        </div>
      </div>
      <form class="filters" style="margin-top: 14px" @submit.prevent="load">
        <label>
          标题
          <input v-model.trim="query.title" />
        </label>
        <button class="button ghost" type="submit">查询</button>
      </form>
      <div class="table-wrap" style="margin-top: 12px">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>标题</th>
              <th>地址</th>
              <th>排序</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in rows" :key="row.id">
              <td>{{ row.id }}</td>
              <td>{{ row.title }}</td>
              <td><a class="subtle-link" :href="row.url" target="_blank">{{ row.url }}</a></td>
              <td><input v-model.number="row.sort" style="width: 90px" /></td>
              <td class="actions">
                <button class="button link" @click="openForm(row)">编辑</button>
                <button class="button link" @click="remove(row.id)">删除</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <ModalPanel :open="modalOpen" title="外链信息" @close="modalOpen = false">
      <form class="form-grid" @submit.prevent="save">
        <label>
          标题
          <input v-model.trim="form.title" required />
        </label>
        <label>
          URL
          <input v-model.trim="form.url" required type="url" />
        </label>
        <label>
          排序
          <input v-model.number="form.sort" type="number" />
        </label>
        <div class="actions">
          <button class="button primary" type="submit">保存</button>
        </div>
      </form>
    </ModalPanel>
  </section>
</template>
