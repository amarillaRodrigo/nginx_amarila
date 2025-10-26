import React, { useEffect, useState } from 'react'
import { createTask, deleteTask, listTasks, Task, updateTask } from './api'

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [form, setForm] = useState({ titulo: '', descripcion: '' })

  async function refresh() {
    try {
      setLoading(true)
      const data = await listTasks()
      setTasks(data)
      setError(null)
    } catch (e: any) {
      setError(e.message || 'Error')
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => { refresh() }, [])

  async function onCreate(e: React.FormEvent) {
    e.preventDefault()
    if (!form.titulo.trim()) return
    try {
      await createTask({
        titulo: form.titulo.trim(),
        descripcion: form.descripcion.trim() || null
      })
      setForm({ titulo: '', descripcion: '' })
      refresh()
    } catch (e: any) { setError(e.message || 'Error al crear') }
  }

  async function toggle(id: number, estado: Task['estado']) {
    try {
      await updateTask(id, { estado: estado === 'pendiente' ? 'completada' : 'pendiente' })
      refresh()
    } catch (e: any) { setError(e.message || 'Error al cambiar estado') }
  }

  async function onEdit(id: number) {
    const titulo = prompt('Nuevo título:')
    if (titulo === null) return
    try {
      await updateTask(id, { titulo })
      refresh()
    } catch (e: any) { setError(e.message || 'Error al editar') }
  }

  async function onDelete(id: number) {
    if (!confirm('¿Eliminar tarea?')) return
    try {
      await deleteTask(id)
      refresh()
    } catch (e: any) { setError(e.message || 'Error al eliminar') }
  }

  return (
    <div className="wrap">
      <header className="header">
        <div>
          <h1 className="title">Gestor de Tareas</h1>
          <p className="sub">Minimal · Pastel · Sobrio</p>
        </div>
        <span className="badge">{tasks.length} tareas</span>
      </header>

      <section className="card">
        <form className="form" onSubmit={onCreate}>
          <input
            className="input"
            placeholder="Título de la tarea"
            value={form.titulo}
            onChange={e => setForm(f => ({ ...f, titulo: e.target.value }))}
            required
          />
          <textarea
            className="textarea"
            placeholder="Descripción (opcional)"
            value={form.descripcion}
            onChange={e => setForm(f => ({ ...f, descripcion: e.target.value }))}
          />
          <div className="row">
            <button type="submit" className="btn btn-primary">Crear</button>
            <button type="button" className="btn btn-ghost" onClick={() => setForm({ titulo: '', descripcion: '' })}>
              Limpiar
            </button>
          </div>
        </form>

        {loading && <div className="info">Cargando…</div>}
        {error && <div className="error">{String(error)}</div>}
      </section>

      <ul className="list">
        {tasks.map(t => (
          <li key={t.id} className="item">
            <div className="item-head">
              <h3 className="item-title">{t.titulo}</h3>
              <div className="state">
                <span className="state-dot" />
                <span>{t.estado === 'pendiente' ? 'Pendiente' : 'Completada'}</span>
              </div>
            </div>
            {t.descripcion && <p className="item-desc">{t.descripcion}</p>}
            <div className="actions">
              <button className="btn btn-ghost" onClick={() => toggle(t.id, t.estado)}>
                {t.estado === 'pendiente' ? 'Marcar como completada' : 'Marcar como pendiente'}
              </button>
              <button className="btn btn-ghost" onClick={() => onEdit(t.id)}>Editar</button>
              <button className="btn btn-danger" onClick={() => onDelete(t.id)}>Eliminar</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
