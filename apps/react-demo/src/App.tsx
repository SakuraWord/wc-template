import React, { useState, useMemo } from 'react';
import { WcButton, WcInput, WcTable } from '@wc/react';
import type { TableColumn } from '@wc/core';

interface UserRow {
  id: number;
  name: string;
  age: number;
  email: string;
}

export default function App() {
  const [columns, setColumns] = useState<TableColumn[]>([
    { field: 'id', title: 'ID', width: 60 },
    { field: 'name', title: '姓名' },
    { field: 'age', title: '年龄', width: 80 },
    { field: 'email', title: '邮箱' },
  ]);

  function onColumnToggle(e: CustomEvent<{ field: string; hidden: boolean }>) {
    const { field, hidden } = e.detail;
    setColumns((prev) => prev.map((c) => (c.field === field ? { ...c, hidden } : c)));
  }

  const [data, setData] = useState<UserRow[]>([
    { id: 1, name: '张三', age: 28, email: 'zhangsan@example.com' },
    { id: 2, name: '李四', age: 34, email: 'lisi@example.com' },
  ]);
  const nextId = React.useRef(3);

  const [keyword, setKeyword] = useState('');
  const filteredData = useMemo(() => {
    if (!keyword) return data;
    return data.filter(r => r.name.includes(keyword));
  }, [data, keyword]);

  const [form, setForm] = useState({ name: '', age: 0, email: '' });
  const [editingId, setEditingId] = useState<number | null>(null);
  const editing = editingId !== null;

  function openCreate() {
    setEditingId(null);
    setForm({ name: '', age: 0, email: '' });
  }

  function onRowClick(e: CustomEvent<UserRow>) {
    const row = e.detail;
    setEditingId(row.id);
    setForm({ name: row.name, age: row.age, email: row.email });
  }

  function submitForm(e: React.FormEvent) {
    e.preventDefault();
    if (editingId === null) {
      setData(prev => [...prev, { id: nextId.current++, ...form }]);
    } else {
      setData(prev => prev.map(r => r.id === editingId ? { id: editingId, ...form } : r));
    }
    resetForm();
  }

  function deleteRow() {
    if (editingId === null) return;
    setData(prev => prev.filter(r => r.id !== editingId));
    resetForm();
  }

  function resetForm() {
    setEditingId(null);
    setForm({ name: '', age: 0, email: '' });
  }

  return (
    <div className="container">
      <h1>WC React CRUD Demo</h1>

      <div className="toolbar">
        <WcInput
          value={keyword}
          onWcInput={(e: CustomEvent<string>) => setKeyword(e.detail)}
          placeholder="搜索姓名"
        />
        <WcButton variant="primary" onWcClick={openCreate}>新增</WcButton>
      </div>

      <WcTable
        columns={columns}
        data={filteredData}
        rowKey="id"
        onWcRowClick={onRowClick}
        onWcColumnToggle={onColumnToggle}
      />

      <h2>{editing ? '编辑' : '新增'}用户</h2>
      <form className="form" onSubmit={submitForm}>
        <div className="field">
          <label>姓名</label>
          <WcInput
            value={form.name}
            onWcInput={(e: CustomEvent<string>) => setForm(prev => ({ ...prev, name: e.detail }))}
            placeholder="请输入姓名"
          />
        </div>
        <div className="field">
          <label>年龄</label>
          <WcInput
            type="number"
            value={String(form.age)}
            onWcInput={(e: CustomEvent<string>) => setForm(prev => ({ ...prev, age: Number(e.detail) || 0 }))}
            placeholder="请输入年龄"
          />
        </div>
        <div className="field">
          <label>邮箱</label>
          <WcInput
            value={form.email}
            onWcInput={(e: CustomEvent<string>) => setForm(prev => ({ ...prev, email: e.detail }))}
            placeholder="请输入邮箱"
          />
        </div>
        <div className="actions">
          <WcButton type="submit" variant="primary">{editing ? '更新' : '创建'}</WcButton>
          <WcButton variant="default" onWcClick={resetForm}>取消</WcButton>
          {editing && <WcButton variant="danger" onWcClick={deleteRow}>删除</WcButton>}
        </div>
      </form>
    </div>
  );
}
