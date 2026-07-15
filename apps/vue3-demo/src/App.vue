<template>
  <div class="container">
    <h1>WC Vue3 CRUD Demo</h1>

    <div class="toolbar">
      <wc-input v-model="keyword" placeholder="搜索姓名" @wc-enter="onSearch" />
      <wc-button @wc-click="openCreate" variant="primary">新增</wc-button>
    </div>

    <wc-table
      :columns="columns"
      :data="filteredData"
      row-key="id"
      @wc-row-click="onRowClick"
      @wc-column-toggle="onColumnToggle"
    />

    <h2>{{ editing ? '编辑' : '新增' }}用户</h2>
    <form class="form" @submit.prevent="submitForm">
      <div class="field">
        <label>姓名</label>
        <wc-input v-model="form.name" placeholder="请输入姓名" />
      </div>
      <div class="field">
        <label>年龄</label>
        <wc-input v-model="form.age" type="number" placeholder="请输入年龄" />
      </div>
      <div class="field">
        <label>邮箱</label>
        <wc-input v-model="form.email" placeholder="请输入邮箱" />
      </div>
      <div class="actions">
        <wc-button type="submit" variant="primary">{{ editing ? '更新' : '创建' }}</wc-button>
        <wc-button variant="default" @wc-click="resetForm">取消</wc-button>
        <wc-button v-if="editing" variant="danger" @wc-click="deleteRow">删除</wc-button>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { TableColumn } from '@wc/core';

interface UserRow {
  id: number;
  name: string;
  age: number;
  email: string;
}

const columns = ref<TableColumn[]>([
  { field: 'id', title: 'ID', width: 60 },
  { field: 'name', title: '姓名' },
  { field: 'age', title: '年龄', width: 80 },
  { field: 'email', title: '邮箱' },
]);

function onColumnToggle(e: CustomEvent<{ field: string; hidden: boolean }>) {
  const { field, hidden } = e.detail;
  const col = columns.value.find(c => c.field === field);
  if (col) col.hidden = hidden;
}

let nextId = 3;
const data = ref<UserRow[]>([
  { id: 1, name: '张三', age: 28, email: 'zhangsan@example.com' },
  { id: 2, name: '李四', age: 34, email: 'lisi@example.com' },
]);

const keyword = ref('');
const filteredData = computed(() => {
  if (!keyword.value) return data.value;
  return data.value.filter(r => r.name.includes(keyword.value));
});

const form = ref<Omit<UserRow, 'id'>>({ name: '', age: 0, email: '' });
const editingId = ref<number | null>(null);
const editing = computed(() => editingId.value !== null);

function openCreate() {
  editingId.value = null;
  form.value = { name: '', age: 0, email: '' };
}

function onRowClick(row: UserRow) {
  editingId.value = row.id;
  form.value = { name: row.name, age: row.age, email: row.email };
}

function onSearch() {
  // v-model 已经过滤
}

function submitForm() {
  if (editingId.value === null) {
    data.value.push({ id: nextId++, ...form.value });
  } else {
    const idx = data.value.findIndex(r => r.id === editingId.value);
    if (idx !== -1) data.value[idx] = { id: editingId.value, ...form.value };
  }
  resetForm();
}

function deleteRow() {
  if (editingId.value === null) return;
  data.value = data.value.filter(r => r.id !== editingId.value);
  resetForm();
}

function resetForm() {
  editingId.value = null;
  form.value = { name: '', age: 0, email: '' };
}
</script>

<style>
body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; margin: 0; background: #f5f5f5; }
.container { max-width: 960px; margin: 0 auto; padding: 24px; }
h1 { color: #1677ff; font-size: 22px; }
h2 { font-size: 15px; color: #333; margin-top: 24px; margin-bottom: 8px; }
.toolbar { display: flex; gap: 12px; margin-bottom: 16px; align-items: center; }
.toolbar wc-input { max-width: 240px; }
.form {
  background: #fff;
  padding: 16px;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.08);
}
.field { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; }
.field label { width: 60px; color: #666; }
.field wc-input { flex: 1; }
.actions { display: flex; gap: 12px; margin-top: 16px; }
</style>
