import { useEffect, useState, useCallback } from 'react';
import { taskAPI } from '../services/api';
import Navbar from '../components/Navbar';
import TaskModal from '../components/TaskModal';
import Toast from '../components/Toast';
import { useToast } from '../hooks/useToast';

const Tasks = () => {
  const { toast, show } = useToast();
  const [tasks, setTasks]       = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading]   = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editTask, setEditTask]   = useState(null);
  const [saving, setSaving]       = useState(false);
  const [deleteId, setDeleteId]   = useState(null);

  // Filters
  const [filters, setFilters] = useState({ status: '', priority: '', page: 1, limit: 10 });

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== ''));
      const res = await taskAPI.list(params);
      setTasks(res.data.data.tasks);
      setPagination(res.data.data.pagination);
    } catch (err) {
      show(err.response?.data?.message || 'Failed to load tasks', 'error');
    } finally {
      setLoading(false);
    }
  }, [filters]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  const openCreate = () => { setEditTask(null); setModalOpen(true); };
  const openEdit   = (t) => { setEditTask(t);   setModalOpen(true); };

  const handleSubmit = async (data) => {
    setSaving(true);
    try {
      if (editTask) {
        await taskAPI.update(editTask._id, data);
        show('Task updated!');
      } else {
        await taskAPI.create(data);
        show('Task created!');
      }
      setModalOpen(false);
      fetchTasks();
    } catch (err) {
      show(err.response?.data?.message || 'Operation failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    setDeleteId(id);
    try {
      await taskAPI.delete(id);
      show('Task deleted');
      fetchTasks();
    } catch (err) {
      show(err.response?.data?.message || 'Delete failed', 'error');
    } finally {
      setDeleteId(null);
    }
  };

  const setFilter = (k, v) => setFilters(f => ({ ...f, [k]: v, page: 1 }));
  const changePage = (p)   => setFilters(f => ({ ...f, page: p }));

  const statusClass = s => s === 'completed' ? 'tag-completed' : s === 'in-progress' ? 'tag-inprogress' : 'tag-pending';

  return (
    <div style={{ minHeight: '100vh' }}>
      <Navbar />
      <Toast toast={toast} />
      <TaskModal open={modalOpen} onClose={() => setModalOpen(false)} onSubmit={handleSubmit} task={editTask} loading={saving} />

      <main style={{ maxWidth: '960px', margin: '0 auto', padding: '2rem 1.5rem' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Tasks</h2>
            <p style={{ color: 'var(--txt-muted)', fontSize: '.85rem', marginTop: '.2rem' }}>
              {pagination.total ?? '—'} total
            </p>
          </div>
          <button className="btn-primary" onClick={openCreate}>+ New Task</button>
        </div>

        {/* Filters */}
        <div style={{ display: 'flex', gap: '.75rem', marginBottom: '1.4rem', flexWrap: 'wrap' }}>
          <select value={filters.status} onChange={e => setFilter('status', e.target.value)} style={{ width: 'auto', minWidth: '140px' }}>
            <option value="">All statuses</option>
            <option value="pending">Pending</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
          <select value={filters.priority} onChange={e => setFilter('priority', e.target.value)} style={{ width: 'auto', minWidth: '140px' }}>
            <option value="">All priorities</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>

        {/* Task list */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--txt-muted)' }}>
            <span className="spinner" style={{ width: 26, height: 26 }} />
          </div>
        ) : tasks.length === 0 ? (
          <div className="empty-state card">
            <span>✅</span>
            <p>No tasks found. Create your first one!</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '.7rem' }}>
            {tasks.map(task => (
              <div key={task._id} className="card fade-in" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, marginBottom: '.25rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {task.title}
                  </div>
                  {task.description && (
                    <div style={{ fontSize: '.82rem', color: 'var(--txt-muted)', marginBottom: '.5rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {task.description}
                    </div>
                  )}
                  <div style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
                    <span className={`tag ${statusClass(task.status)}`}>{task.status}</span>
                    <span className={`tag tag-${task.priority}`}>{task.priority}</span>
                    {task.dueDate && (
                      <span style={{ fontSize: '.72rem', color: 'var(--txt-muted)', fontFamily: 'var(--mono)' }}>
                        Due {new Date(task.dueDate).toLocaleDateString()}
                      </span>
                    )}
                    {task.user?.name && (
                      <span style={{ fontSize: '.72rem', color: 'var(--txt-muted)' }}>
                        · {task.user.name}
                      </span>
                    )}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '.5rem', flexShrink: 0 }}>
                  <button className="btn-ghost" style={{ padding: '.35rem .75rem', fontSize: '.8rem' }} onClick={() => openEdit(task)}>
                    Edit
                  </button>
                  <button className="btn-danger" onClick={() => handleDelete(task._id)} disabled={deleteId === task._id}>
                    {deleteId === task._id ? <span className="spinner" style={{ width: 13, height: 13 }} /> : 'Delete'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div style={{ display: 'flex', justifyContent: 'center', gap: '.5rem', marginTop: '1.5rem' }}>
            <button className="btn-ghost" disabled={filters.page <= 1} onClick={() => changePage(filters.page - 1)}>← Prev</button>
            <span style={{ display: 'flex', alignItems: 'center', padding: '0 .8rem', fontSize: '.85rem', color: 'var(--txt-muted)' }}>
              {filters.page} / {pagination.pages}
            </span>
            <button className="btn-ghost" disabled={filters.page >= pagination.pages} onClick={() => changePage(filters.page + 1)}>Next →</button>
          </div>
        )}
      </main>
    </div>
  );
};

export default Tasks;
