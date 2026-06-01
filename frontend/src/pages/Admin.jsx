import { useEffect, useState, useCallback } from 'react';
import { adminAPI } from '../services/api';
import Navbar from '../components/Navbar';
import Toast from '../components/Toast';
import { useToast } from '../hooks/useToast';

const Admin = () => {
  const { toast, show } = useToast();
  const [stats, setStats]   = useState(null);
  const [users, setUsers]   = useState([]);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [sRes, uRes] = await Promise.all([adminAPI.stats(), adminAPI.users()]);
      setStats(sRes.data.data);
      setUsers(uRes.data.data.users);
    } catch (err) {
      show(err.response?.data?.message || 'Failed to load admin data', 'error');
    } finally {
      setLoading(false);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { load(); }, [load]);

  const changeRole = async (id, role) => {
    try {
      await adminAPI.updateRole(id, role);
      show(`Role updated to ${role}`);
      load();
    } catch (err) {
      show(err.response?.data?.message || 'Failed to update role', 'error');
    }
  };

  const toggleStatus = async (id, isActive) => {
    try {
      await adminAPI.toggleStatus(id);
      show(`User ${isActive ? 'deactivated' : 'activated'}`);
      load();
    } catch (err) {
      show(err.response?.data?.message || 'Failed to toggle status', 'error');
    }
  };

  const deleteUser = async (id) => {
    if (!window.confirm('Permanently delete this user and all their tasks?')) return;
    try {
      await adminAPI.deleteUser(id);
      show('User deleted');
      load();
    } catch (err) {
      show(err.response?.data?.message || 'Delete failed', 'error');
    }
  };

  return (
    <div style={{ minHeight: '100vh' }}>
      <Navbar />
      <Toast toast={toast} />

      <main style={{ maxWidth: '1000px', margin: '0 auto', padding: '2rem 1.5rem' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '1.5rem' }}>Admin Panel</h2>

        {/* Stats */}
        {stats && (
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '2rem' }}>
            {[
              { label: 'Total Users', value: stats.totalUsers, color: 'var(--accent-h)' },
              { label: 'Total Tasks', value: stats.totalTasks },
              ...stats.tasksByStatus.map(s => ({ label: s._id, value: s.count })),
            ].map(s => (
              <div key={s.label} className="card" style={{ flex: 1, minWidth: '110px' }}>
                <div style={{ fontSize: '.72rem', color: 'var(--txt-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.05em', marginBottom: '.4rem' }}>{s.label}</div>
                <div style={{ fontSize: '2rem', fontWeight: 800, color: s.color || 'var(--txt)', fontFamily: 'var(--mono)' }}>{s.value}</div>
              </div>
            ))}
          </div>
        )}

        {/* Users table */}
        <div style={{ marginBottom: '1rem', fontWeight: 700 }}>All Users</div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '2rem' }}>
            <span className="spinner" style={{ width: 26, height: 26 }} />
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '.875rem' }}>
              <thead>
                <tr style={{ borderBottom: '1.5px solid var(--border)', textAlign: 'left' }}>
                  {['Name', 'Email', 'Role', 'Status', 'Joined', 'Actions'].map(h => (
                    <th key={h} style={{ padding: '.6rem .8rem', color: 'var(--txt-muted)', fontWeight: 600, fontSize: '.75rem', textTransform: 'uppercase', letterSpacing: '.05em' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u._id} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '.7rem .8rem', fontWeight: 600 }}>{u.name}</td>
                    <td style={{ padding: '.7rem .8rem', color: 'var(--txt-muted)', fontFamily: 'var(--mono)', fontSize: '.8rem' }}>{u.email}</td>
                    <td style={{ padding: '.7rem .8rem' }}>
                      <select
                        value={u.role}
                        onChange={e => changeRole(u._id, e.target.value)}
                        style={{ width: 'auto', padding: '.25rem .5rem', fontSize: '.8rem', borderRadius: '6px' }}
                      >
                        <option value="user">user</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                    <td style={{ padding: '.7rem .8rem' }}>
                      <span style={{
                        display: 'inline-block', padding: '.15rem .55rem', borderRadius: '5px', fontSize: '.72rem', fontWeight: 600,
                        background: u.isActive ? 'rgba(34,197,94,.12)' : 'rgba(239,68,68,.12)',
                        color: u.isActive ? 'var(--ok)' : 'var(--danger)',
                        border: `1px solid ${u.isActive ? 'rgba(34,197,94,.3)' : 'rgba(239,68,68,.3)'}`,
                      }}>
                        {u.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td style={{ padding: '.7rem .8rem', color: 'var(--txt-muted)', fontSize: '.8rem' }}>
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    <td style={{ padding: '.7rem .8rem' }}>
                      <div style={{ display: 'flex', gap: '.4rem' }}>
                        <button className="btn-ghost" style={{ padding: '.3rem .65rem', fontSize: '.78rem' }} onClick={() => toggleStatus(u._id, u.isActive)}>
                          {u.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                        <button className="btn-danger" onClick={() => deleteUser(u._id)}>Del</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
};

export default Admin;
