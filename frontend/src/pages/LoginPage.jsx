import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const api_url = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

function LoginPage() {
  const [is_register, set_is_register] = useState(false);
  const [name, set_name] = useState('');
  const [email, set_email] = useState('');
  const [password, set_password] = useState('');
  const [phone, set_phone] = useState('');
  const [loading, set_loading] = useState(false);
  const [error_msg, set_error_msg] = useState('');
  const [success_msg, set_success_msg] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();

  async function handle_submit(e) {
    e.preventDefault();
    set_error_msg('');
    set_success_msg('');
    set_loading(true);

    try {
      if (is_register) {
        const response = await fetch(`${api_url}/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, password, phone })
        });
        const data = await response.json();

        if (!response.ok) {
          set_error_msg(data.message || 'Registration failed.');
          return;
        }

        set_success_msg('Registration successful! Please log in.');
        set_is_register(false);
        set_password('');
      } else {
        const response = await fetch(`${api_url}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password })
        });
        const data = await response.json();

        if (!response.ok) {
          set_error_msg(data.message || 'Invalid email or password.');
          return;
        }

        login(data.user, data.token);
        if (data.user.role === 'doctor') {
          navigate('/doctor');
        } else {
          navigate('/my-appointments');
        }
      }
    } catch (err) {
      set_error_msg('Unable to connect to the server. Please try again.');
    } finally {
      set_loading(false);
    }
  }

  return (
    <div className="page_container">
      <div className="auth_card">
        <h2>{is_register ? 'Patient Registration' : 'MediSlot Login'}</h2>
        <p className="subtitle">
          {is_register
            ? 'Create a patient account to book clinic appointments'
            : 'Sign in to manage your clinic appointments'}
        </p>

        <div className="auth_tabs">
          <button
            type="button"
            className={!is_register ? 'tab_active' : ''}
            onClick={() => {
              set_is_register(false);
              set_error_msg('');
              set_success_msg('');
            }}
          >
            Login
          </button>
          <button
            type="button"
            className={is_register ? 'tab_active' : ''}
            onClick={() => {
              set_is_register(true);
              set_error_msg('');
              set_success_msg('');
            }}
          >
            Register
          </button>
        </div>

        {error_msg && <div className="alert_error">{error_msg}</div>}
        {success_msg && <div className="alert_success">{success_msg}</div>}

        <form onSubmit={handle_submit} className="form_stack">
          {is_register && (
            <div className="form_group">
              <label htmlFor="name_input">Full Name</label>
              <input
                id="name_input"
                type="text"
                value={name}
                onChange={(e) => set_name(e.target.value)}
                placeholder="Enter your full name"
                required
              />
            </div>
          )}

          <div className="form_group">
            <label htmlFor="email_input">Email</label>
            <input
              id="email_input"
              type="email"
              value={email}
              onChange={(e) => set_email(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>

          <div className="form_group">
            <label htmlFor="password_input">Password</label>
            <input
              id="password_input"
              type="password"
              value={password}
              onChange={(e) => set_password(e.target.value)}
              placeholder="Minimum 6 characters"
              required
            />
          </div>

          {is_register && (
            <div className="form_group">
              <label htmlFor="phone_input">Phone (10 digits)</label>
              <input
                id="phone_input"
                type="text"
                value={phone}
                onChange={(e) => set_phone(e.target.value)}
                placeholder="9876543210"
                pattern="[0-9]{10}"
                required
              />
            </div>
          )}

          <button type="submit" className="btn_primary" disabled={loading}>
            {loading
              ? 'Please wait...'
              : is_register
              ? 'Register as Patient'
              : 'Login'}
          </button>
        </form>

        <div className="demo_box">
          <strong>Seeded Demo Accounts:</strong>
          <div>Patient: patient@medislot.com / patient123</div>
          <div>Doctor: doctor@medislot.com / doctor123</div>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
