import { useState } from 'react';
import api from './api';
import './App.css';

function App() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<'CANDIDATE' | 'RECRUITER'>('CANDIDATE');
  const [response, setResponse] = useState<any>(null);
  const [user, setUser] = useState<any>(null);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/auth/register', { name, email, password, role });
      setResponse({ type: 'success', data: res.data });
      localStorage.setItem('token', res.data.token);
      setUser(res.data.user);
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || err.message;
      setResponse({ type: 'error', message: errorMsg, details: err.response?.data });
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/auth/login', { email, password });
      setResponse({ type: 'success', data: res.data });
      localStorage.setItem('token', res.data.token);
      setUser(res.data.user);
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || err.message;
      setResponse({ type: 'error', message: errorMsg, details: err.response?.data });
    }
  };

  const fetchMe = async () => {
    try {
      const res = await api.get('/auth/me');
      setUser(res.data);
      setResponse({ type: 'success', message: 'User fetched successfully' });
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || err.message;
      setResponse({ type: 'error', message: errorMsg, details: err.response?.data });
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setResponse({ type: 'success', message: 'Logged out' });
  };

  return (
    <div className="container">
      <h1>TalentAI Auth Test</h1>

      {user ? (
        <div className="card">
          <h2>Welcome, {user.name} ({user.role})</h2>
          <p>Email: {user.email}</p>
          <button onClick={fetchMe}>Refresh My Data</button>
          <button onClick={logout} className="secondary">Logout</button>
        </div>
      ) : (
        <div className="forms">
          <div className="card">
            <h2>Register</h2>
            <form onSubmit={handleRegister}>
              <input type="text" placeholder="Name" value={name} onChange={e => setName(e.target.value)} required />
              <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required />
              <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} required />
              <select value={role} onChange={e => setRole(e.target.value as any)}>
                <option value="CANDIDATE">Candidate</option>
                <option value="RECRUITER">Recruiter</option>
              </select>
              <button type="submit">Register</button>
            </form>
          </div>

          <div className="card">
            <h2>Login</h2>
            <form onSubmit={handleLogin}>
              <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required />
              <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} required />
              <button type="submit">Login</button>
            </form>
          </div>
        </div>
      )}

      {response && (
        <div className={`alert ${response.type === 'error' ? 'alert-error' : 'alert-success'}`}>
          <strong>{response.type === 'error' ? 'Erreur :' : 'Succès :'}</strong> {response.message}
          {response.details && (
            <div className="response-container">
              <pre>{JSON.stringify(response.details, null, 2)}</pre>
            </div>
          )}
        </div>
      )}

    </div>
  );
}

export default App;
