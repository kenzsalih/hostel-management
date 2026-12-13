import React, { useCallback, useEffect, useState } from 'react';
import { createUserByRole, listUsers } from '../services/auth.service';

const ManageUsers = () => {
  const [formData, setFormData] = useState({ username: '', email: '', password: '', role: 'student' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [createdUser, setCreatedUser] = useState(null);

  const [users, setUsers] = useState([]);
  const [roleFilter, setRoleFilter] = useState('');
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [listError, setListError] = useState('');

  const fetchUsers = useCallback(async (role = roleFilter) => {
    setLoadingUsers(true);
    setListError('');
    try {
      const data = await listUsers(role);
      setUsers(data);
    } catch (err) {
      setListError(err.message || 'Failed to load users.');
    } finally {
      setLoadingUsers(false);
    }
  }, [roleFilter]);

  useEffect(() => {
    fetchUsers(roleFilter);
  }, [fetchUsers, roleFilter]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    setCreatedUser(null);

    if (!formData.username || !formData.email || !formData.role) {
      setError('username, email, and role are required.');
      return;
    }

    setSubmitting(true);

    try {
      const requestBody = {
        name: formData.username,
        username: formData.username,
        email: formData.email,
        role: formData.role,
      };
      if (formData.password) {
        requestBody.password = formData.password;
      }

      const payload = await createUserByRole(requestBody);

      setSuccess(payload?.message || 'User created successfully.');
      setCreatedUser(payload?.user || null);
      setFormData({ username: '', email: '', password: '', role: 'student' });
      await fetchUsers(roleFilter);
    } catch (err) {
      setError(err.message || 'Failed to create user.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="panel">
      <h1>Manage Users</h1>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      <form className="form-grid" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="username">Username</label>
          <input id="username" name="username" value={formData.username} onChange={handleChange} required />
        </div>

        <div className="form-group">
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" value={formData.email} onChange={handleChange} required />
        </div>

        <div className="form-group">
          <label htmlFor="password">Password (optional)</label>
          <input
            id="password"
            name="password"
            type="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Leave blank to email OTP"
          />
        </div>

        <div className="form-group">
          <label htmlFor="role">Role</label>
          <select id="role" name="role" value={formData.role} onChange={handleChange}>
            <option value="student">student</option>
            <option value="mess_secretary">mess_secretary</option>
            <option value="cook">cook</option>
            <option value="warden">warden</option>
          </select>
        </div>

        <button className="btn btn-primary create-user-btn" type="submit" disabled={submitting}>
          {submitting ? 'Creating...' : 'Create User'}
        </button>
      </form>

      {createdUser && (
        <div className="result-block">
          <h3>Created User</h3>
          <p>Username: {createdUser.username}</p>
          <p>Role: {createdUser.role}</p>
        </div>
      )}

      <div style={{ marginTop: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h2>Existing Users ({users.length})</h2>
          <div className="form-group" style={{ marginBottom: 0, minWidth: '180px' }}>
            <select
              aria-label="Filter users by role"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
            >
              <option value="">All roles</option>
              <option value="student">student</option>
              <option value="mess_secretary">mess_secretary</option>
              <option value="cook">cook</option>
              <option value="warden">warden</option>
            </select>
          </div>
        </div>

        {listError && <div className="error-message">{listError}</div>}

        {loadingUsers ? (
          <p className="muted">Loading users...</p>
        ) : users.length === 0 ? (
          <p className="muted">No users found.</p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Username</th>
                  <th>Role</th>
                  <th>Email</th>
                  <th>Roll Number</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td>{u.name || '-'}</td>
                    <td>{u.username}</td>
                    <td>{u.role}</td>
                    <td>{u.email || '-'}</td>
                    <td>{u.rollNumber || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
};

export default ManageUsers;
