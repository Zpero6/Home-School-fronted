<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import MessageBanner from '@/components/MessageBanner.vue'
import ModalPanel from '@/components/ModalPanel.vue'
import { systemConfigApi } from '@/api/modules'
import type { SystemConfig } from '@/types'
import { formatDateTime } from '@/utils/format'

const rows = ref<SystemConfig[]>([])
const query = reactive({ configKey: '' })
const form = reactive({ configKey: '', configValue: '', description: '' })
const modalOpen = ref(false)
const message = ref('')
const error = ref('')

function showError(err: unknown) {
  error.value = err instanceof Error ? err.message : '操作失败'
}

async function load() {
  try {
    rows.value = await systemConfigApi.list(query)
  } catch (err) {
    showError(err)
  }
}

function openForm(row?: SystemConfig) {
  form.configKey = row?.configKey || ''
  form.configValue = row?.configValue || ''
  form.description = row?.description || ''
  modalOpen.value = true
}

async function save() {
  try {
    await systemConfigApi.save(form.configKey, {
      configValue: form.configValue,
      description: form.description,
    })
    modalOpen.value = false
    message.value = '配置已保存'
    await load()
  } catch (err) {
    showError(err)
  }
}

async function remove(key: string) {
  if (!window.confirm(`确认删除配置 ${key}？`)) return
  try {
    await systemConfigApi.remove(key)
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
          <h2>系统配置</h2>
          <p class="muted">用于维护背景图、Logo、H5 地址等 key-value 配置。</p>
        </div>
        <button class="button primary" @click="openForm()">新增配置</button>
      </div>
      <form class="filters" style="margin-top: 14px" @submit.prevent="load">
        <label>
          配置 Key
          <input v-model.trim="query.configKey" />
        </label>
        <button class="button ghost" type="submit">查询</button>
      </form>
      <div class="table-wrap" style="margin-top: 12px">
        <table>
          <thead>
            <tr>
              <th>Key</th>
              <th>Value</th>
              <th>说明</th>
              <th>更新时间</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in rows" :key="row.configKey">
              <td>{{ row.configKey }}</td>
              <td>{{ row.configValue }}</td>
              <td>{{ row.description || '-' }}</td>
              <td>{{ formatDateTime(row.updateTime || row.createTime) }}</td>
              <td class="actions">
                <button class="button link" @click="openForm(row)">编辑</button>
                <button class="button link" @click="remove(row.configKey)">删除</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <ModalPanel :open="modalOpen" title="系统配置" @close="modalOpen = false">
      <form class="form-grid wide" @submit.prevent="save">
        <label>
          配置 Key
          <input v-model.trim="form.configKey" required />
        </label>
        <label>
          配置值
          <input v-model.trim="form.configValue" required />
        </label>
        <label style="grid-column: 1 / -1">
          说明
          <textarea v-model.trim="form.description" />
        </label>
        <div class="actions">
          <button class="button primary" type="submit">保存</button>
        </div>
      </form>
    </ModalPanel>
  </section>
</template>
