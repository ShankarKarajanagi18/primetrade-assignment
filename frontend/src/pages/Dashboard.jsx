import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { taskAPI, adminAPI } from '../services/api';
import Navbar from '../components/Navbar';

const StatCard = ({ label, value, color }) => (
  <div className="card" style={{ flex: 1, minWidth: '130px' }}>
    <div style={{ fontSize: '.75rem', color: 'var(--txt-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.05em', marginBottom: '.5rem' }}>{label}</div>
    <div style={{ fontSize: '2.2rem', fontWeight: 800, color: color || 'var(--txt)', fontFamily: 'var(--mono)' }}>{value ?? '—'}</div>
  </div>
);

const Dashboard = () => {
  const { user }      = useAuth();
  const navigate      = useNavigate();
  const [data, setData] = useState(null);
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const [taskRes, statsRes] = await Promise.all([
          taskAPI.list({ limit: 5 }),
          user?.role === 'admin' ? adminAPI.stats() : Promise.resolve(null),
        ]);
        setTasks(taskRes.data.data.tasks);
        if (statsRes) setData(statsRes.data.data);
      } catch (_) {}
    };
    load();
  }, [user]);

  const statusColor = s => s === 'completed' ? 'var(--ok)' : s === 'in-progress' ? 'var(--accent-h)' : 'var(--warn)';

  // Compute user-side counts
  const pending    = tasks.filter(t => t.status === 'pending').length;
  const inProgress = tasks.filter(t => t.status === 'in-progress').length;
  const completed  = tasks.filter(t => t.status === 'completed').length;

  return (
    <div style={{ minHeight: '100vh' }}>
      <Navbar />
      <main style={{ maxWidth: '900px', margin: '0 auto', padding: '2rem 1.5rem' }}>
        {/* Greeting */}
        <div style={{ marginBottom: '2rem' }}>
          <h2 style={{ fontSize: '1.6rem', fontWeight: 800 }}>
            Hey, {user?.name?.split(' ')[0]} 👋
          </h2>
          <p style={{ color: 'var(--txt-muted)', marginTop: '.3rem', fontSize: '.9rem' }}>
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>

        {/* Stats row */}
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '2rem' }}>
          {user?.role === 'admin' && data ? (
            <>
              <StatCard label="Total Users"  value={data.totalUsers}  color="var(--accent-h)" />
              <StatCard label="Total Tasks"  value={data.totalTasks} />
              {data.tasksByStatus?.map(s => (
                <StatCard key={s._id} label={s._id} value={s.count} color={statusColor(s._id)} />
              ))}
            </>
          ) : (
            <>
              <StatCard label="Recent Tasks"  value={tasks.length} />
              <StatCard label="Pending"    value={pending}    color="var(--warn)" />
              <StatCard label="In Progress" value={inProgress} color="var(--accent-h)" />
              <StatCard label="Completed"  value={completed}  color="var(--ok)" />
            </>
          )}
        </div>

        {/* Recent tasks */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h3 style={{ fontWeight: 700 }}>Recent Tasks</h3>
          <button className="btn-primary" style={{ fontSize: '.82rem', padding: '.45rem 1rem' }} onClick={() => navigate('/tasks')}>
            View All →
          </button>
        </div>

        {tasks.length === 0 ? (
          <div className="empty-state card">
            <span>📋</span>
            <p>No tasks yet. Head to the Tasks page to create your first one.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '.75rem' }}>
            {tasks.map(task => (
              <div key={task._id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
                onClick={() => navigate('/tasks')}>
                <div>
                  <div style={{ fontWeight: 600, marginBottom: '.25rem' }}>{task.title}</div>
                  <div style={{ fontSize: '.8rem', color: 'var(--txt-muted)' }}>{task.description?.slice(0, 60) || 'No description'}</div>
                </div>
                <div style={{ display: 'flex', gap: '.5rem', flexShrink: 0, marginLeft: '1rem' }}>
                  <span className={`tag tag-${task.priority}`}>{task.priority}</span>
                  <span className={`tag tag-${task.status.replace('-', '')}`}>{task.status}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default Dashboard;
