import { useCallback, useEffect, useMemo, useState } from 'react'

const api = '/api/app/tasks'
const today = new Date().toISOString().slice(0, 10)

async function request(url, options) {
  const response = await fetch(url, { ...options, headers: { 'Content-Type': 'application/json', ...options?.headers } })
  if (!response.ok) {
    let message = 'Something went wrong. Please try again.'
    try {
      const body = await response.json()
      message = body.error?.message || body.message || message
    } catch { /* Keep the fallback message for non-JSON responses. */ }
    throw new Error(message)
  }
  if (response.status === 204) return null
  const body = await response.json()
  return body?.result ?? body
}

function formatDue(date) {
  if (!date) return null
  const parsed = new Date(`${date}T12:00:00`)
  const formatted = parsed.toLocaleDateString('en', { month: 'short', day: 'numeric' })
  if (date < today) return { label: `Overdue · ${formatted}`, tone: 'overdue' }
  if (date === today) return { label: 'Today', tone: 'today' }
  return { label: formatted, tone: '' }
}

function Icon({ name, size = 18 }) {
  const common = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }
  const paths = {
    plus: <><path d="M12 5v14M5 12h14" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
    close: <><path d="m18 6-12 12M6 6l12 12" /></>,
    trash: <><path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6" /></>,
    edit: <><path d="m15 5 4 4M4 20l4-.8L19 8a2.1 2.1 0 0 0-3-3L5 16l-1 4Z" /></>,
  }
  return <svg {...common}>{paths[name]}</svg>
}

export default function App() {
  const [tasks, setTasks] = useState([])
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [dialog, setDialog] = useState(null)
  const [saving, setSaving] = useState(false)

  const loadTasks = useCallback(async () => {
    try { setTasks(await request(api)); setError('') }
    catch (err) { setError(err.message) }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { loadTasks() }, [loadTasks])

  const activeCount = tasks.filter(task => !task.isCompleted).length
  const completedCount = tasks.length - activeCount
  const visibleTasks = useMemo(() => tasks.filter(task => {
    const matchesFilter = filter === 'all' || (filter === 'active' && !task.isCompleted) || (filter === 'completed' && task.isCompleted)
    const text = `${task.title} ${task.notes}`.toLowerCase()
    return matchesFilter && text.includes(query.toLowerCase())
  }), [tasks, filter, query])

  async function saveTask(values) {
    setSaving(true)
    try {
      if (dialog.task) await request(`${api}/${dialog.task.id}`, { method: 'PUT', body: JSON.stringify({ ...values, isCompleted: dialog.task.isCompleted }) })
      else await request(api, { method: 'POST', body: JSON.stringify(values) })
      setDialog(null)
      await loadTasks()
    } catch (err) { setError(err.message) }
    finally { setSaving(false) }
  }

  async function toggleTask(task) {
    try { await request(`${api}/${task.id}/set-completed?completed=${!task.isCompleted}`, { method: 'POST' }); await loadTasks() }
    catch (err) { setError(err.message) }
  }

  async function deleteTask(task) {
    if (!window.confirm(`Delete “${task.title}”?`)) return
    try { await request(`${api}/${task.id}`, { method: 'DELETE' }); await loadTasks() }
    catch (err) { setError(err.message) }
  }

  const navItems = [['all', 'All tasks', tasks.length], ['active', 'In progress', activeCount], ['completed', 'Completed', completedCount]]

  return <div className="app-shell">
    <aside className="sidebar">
      <a className="brand" href="#top" aria-label="Daymark home"><span className="brand-mark"><span /></span><span>daymark</span></a>
      <div className="workspace-label">WORKSPACE</div>
      <nav className="nav-list" aria-label="Task filters">
        {navItems.map(([key, label, count]) => <button key={key} className={`nav-item ${filter === key ? 'selected' : ''}`} onClick={() => setFilter(key)}>
          <span className={`nav-dot ${key}`} /> <span>{label}</span><span className="nav-count">{count}</span>
        </button>)}
      </nav>
      <div className="sidebar-bottom"><div className="sidebar-rule" /><div className="profile"><div className="avatar">Y</div><div><strong>Your space</strong><span>Personal workspace</span></div><span className="profile-menu">···</span></div></div>
    </aside>

    <main className="main" id="top">
      <header className="topbar"><div className="breadcrumb">Workspace <span>/</span> <strong>My tasks</strong></div><div className="top-date">{new Date().toLocaleDateString('en', { weekday: 'short', month: 'long', day: 'numeric' })}</div></header>
      <div className="content">
        <section className="page-heading"><div><div className="eyebrow">YOUR PERSONAL SPACE</div><h1>My tasks<span className="heading-period">.</span></h1><p>A little progress each day adds up to big results.</p></div><button className="primary-button" onClick={() => setDialog({ task: null })}><Icon name="plus" /> New task</button></section>

        <section className="summary-row" aria-label="Task summary"><div className="summary-card"><span className="summary-icon total"><span className="mini-lines" /></span><div><span className="summary-label">Total tasks</span><strong>{tasks.length}</strong></div><span className="summary-caption">in your list</span></div><div className="summary-card"><span className="summary-icon active"><span /></span><div><span className="summary-label">In progress</span><strong>{activeCount}</strong></div><span className="summary-caption">to keep moving</span></div><div className="summary-card"><span className="summary-icon done">✓</span><div><span className="summary-label">Completed</span><strong>{completedCount}</strong></div><span className="summary-caption">nice work</span></div></section>

        <section className="task-section"><div className="task-toolbar"><div className="section-title"><h2>Task list</h2><span className="task-total">{visibleTasks.length}</span></div><label className="search-box"><Icon name="search" size={17} /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search tasks" aria-label="Search tasks" />{query && <button aria-label="Clear search" onClick={() => setQuery('')}><Icon name="close" size={14} /></button>}</label></div>
          <div className="filter-row">{[['all', 'All'], ['active', 'In progress'], ['completed', 'Completed']].map(([key, label]) => <button key={key} onClick={() => setFilter(key)} className={`filter-chip ${filter === key ? 'active' : ''}`}>{label}</button>)}</div>
          {error && <div className="error-banner" role="alert"><span>{error}</span><button onClick={() => setError('')} aria-label="Dismiss error"><Icon name="close" size={16} /></button></div>}
          {loading ? <div className="loading-state"><span className="spinner" /> Loading your tasks…</div> : visibleTasks.length ? <div className="task-list">{visibleTasks.map(task => {
            const due = formatDue(task.dueDate)
            return <article className={`task-row ${task.isCompleted ? 'is-complete' : ''}`} key={task.id}>
              <button className={`task-check ${task.isCompleted ? 'checked' : ''}`} aria-label={task.isCompleted ? `Mark ${task.title} as active` : `Complete ${task.title}`} onClick={() => toggleTask(task)}>{task.isCompleted && <span>✓</span>}</button>
              <div className="task-copy"><div className="task-name">{task.title}</div>{task.notes && <div className="task-notes">{task.notes}</div>}</div>
              <div className="task-meta">{due && <span className={`due-date ${due.tone}`}><Icon name="calendar" size={14} />{due.label}</span>}<span className={`status-pill ${task.isCompleted ? 'complete' : 'in-progress'}`}><i />{task.isCompleted ? 'Completed' : 'In progress'}</span></div>
              <div className="task-actions"><button aria-label={`Edit ${task.title}`} title="Edit task" onClick={() => setDialog({ task })}><Icon name="edit" size={16} /></button><button aria-label={`Delete ${task.title}`} title="Delete task" onClick={() => deleteTask(task)}><Icon name="trash" size={16} /></button></div>
            </article>
          })}</div> : <div className="empty-state"><div className="empty-art"><span className="empty-check">✓</span><span className="empty-spark">✦</span></div><h3>{query ? 'No matching tasks' : filter === 'completed' ? 'Nothing completed yet' : filter === 'active' ? 'You’re all caught up' : 'A clear space to begin'}</h3><p>{query ? 'Try a different search, or clear the search field.' : filter === 'completed' ? 'Completed tasks will find their home here.' : filter === 'active' ? 'Enjoy the breathing room, or add something new.' : 'Add a task and make today count.'}</p>{!query && filter !== 'completed' && <button className="text-action" onClick={() => setDialog({ task: null })}><Icon name="plus" size={16} /> Create your first task</button>}</div>}
        </section>
        <footer className="footer-note"><span className="footer-spark">✳</span> One thing at a time. You’ve got this.</footer>
      </div>
    </main>
    {dialog && <TaskDialog task={dialog.task} saving={saving} onClose={() => !saving && setDialog(null)} onSave={saveTask} />}
  </div>
}

function TaskDialog({ task, saving, onClose, onSave }) {
  const [title, setTitle] = useState(task?.title ?? '')
  const [notes, setNotes] = useState(task?.notes ?? '')
  const [dueDate, setDueDate] = useState(task?.dueDate ?? '')
  const [validation, setValidation] = useState('')

  function submit(event) {
    event.preventDefault()
    if (!title.trim()) { setValidation('Give your task a title to get started.'); return }
    if (title.trim().length > 120) { setValidation('Keep the title under 120 characters.'); return }
    if (notes.length > 1000) { setValidation('Keep notes under 1,000 characters.'); return }
    setValidation('')
    onSave({ title: title.trim(), notes: notes.trim(), dueDate: dueDate || null })
  }

  return <div className="modal-backdrop" onMouseDown={event => event.target === event.currentTarget && onClose()}><section className="task-modal" role="dialog" aria-modal="true" aria-labelledby="dialog-title"><div className="modal-header"><div><div className="eyebrow">MAKE IT HAPPEN</div><h2 id="dialog-title">{task ? 'Edit task' : 'New task'}</h2></div><button className="modal-close" onClick={onClose} aria-label="Close"><Icon name="close" /></button></div><form onSubmit={submit}><label className="field-label" htmlFor="task-title">Task name <span>Required</span></label><input autoFocus id="task-title" className="text-input" maxLength={120} placeholder="What needs to get done?" value={title} onChange={event => setTitle(event.target.value)} /><label className="field-label" htmlFor="task-notes">Notes <span>Optional</span></label><textarea id="task-notes" className="text-input notes-input" maxLength={1000} placeholder="Add a few details to help you get started…" value={notes} onChange={event => setNotes(event.target.value)} /><div className="field-footer"><span>Keep the context close.</span><span>{notes.length}/1000</span></div><label className="field-label date-label" htmlFor="task-date">Due date <span>Optional</span></label><div className="date-input-wrap"><Icon name="calendar" size={17} /><input id="task-date" type="date" min={today} value={dueDate} onChange={event => setDueDate(event.target.value)} /></div>{validation && <div className="form-error" role="alert">{validation}</div>}<div className="modal-footer"><button type="button" className="secondary-button" onClick={onClose} disabled={saving}>Cancel</button><button className="primary-button" type="submit" disabled={saving}>{saving ? 'Saving…' : task ? 'Save changes' : <><Icon name="plus" size={17} /> Add task</>}</button></div></form></section></div>
}
