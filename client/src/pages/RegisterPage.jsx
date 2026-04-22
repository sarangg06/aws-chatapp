import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const RegisterPage = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmpassword, setConfirmpassword] = useState('');
  const [pic, setPic] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { setUser } = useAuth();

  const submitHandler = async (e) => {
    e.preventDefault();
    if (!name || !email || !password || !confirmpassword) {
      toast.error('Please Fill all the Fields');
      return;
    }
    if (password !== confirmpassword) {
      toast.error('Passwords Do Not Match');
      return;
    }

    try {
      setLoading(true);
      const formData = new FormData();
      formData.append('name', name);
      formData.append('email', email);
      formData.append('password', password);
      if (pic) {
        formData.append('avatar', pic);
      }

      const { data } = await api.post('/auth/register', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      toast.success('Registration Successful');
      localStorage.setItem('userInfo', JSON.stringify(data));
      setUser(data);
      navigate('/chats');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error Occurred!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', padding: '20px' }}>
      <div className="clay-box" style={{ width: '100%', maxWidth: '500px', padding: '40px', textAlign: 'center' }}>
        <h2 style={{ marginBottom: '30px', fontSize: '24px', fontWeight: 'bold' }}>Create Account</h2>
        <form onSubmit={submitHandler} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <input
              type="text"
              className="clay-input"
              placeholder="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div>
            <input
              type="email"
              className="clay-input"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <input
              type="password"
              className="clay-input"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <div>
            <input
              type="password"
              className="clay-input"
              placeholder="Confirm Password"
              value={confirmpassword}
              onChange={(e) => setConfirmpassword(e.target.value)}
              required
            />
          </div>
          <div>
            <label style={{ display: 'block', textAlign: 'left', marginBottom: '8px', fontSize: '14px', color: 'var(--text-color)' }}>
              Profile Picture (Optional)
            </label>
            <input
              type="file"
              className="clay-input"
              accept="image/*"
              onChange={(e) => setPic(e.target.files[0])}
            />
          </div>
          <button type="submit" className="clay-btn" style={{ width: '100%', padding: '12px', marginTop: '10px' }} disabled={loading}>
            {loading ? 'Loading...' : 'Register'}
          </button>
        </form>
        <p style={{ marginTop: '20px', fontSize: '14px' }}>
          Already have an account? <Link to="/" style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: 'bold' }}>Log in</Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
