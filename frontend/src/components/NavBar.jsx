import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function NavBar() {
  const { user, token, role, logout } = useAuth();
  const navigate = useNavigate();

  function handle_logout() {
    logout();
    navigate('/');
  }

  return (
    <nav className="navbar">
      <div className="navbar_brand">
        <Link to={token ? (role === 'doctor' ? '/doctor' : '/my-appointments') : '/'}>
          MediSlot Clinic
        </Link>
      </div>

      <div className="navbar_links">
        {!token && <Link to="/">Login</Link>}

        {token && role === 'patient' && (
          <>
            <Link to="/book">Book Appointment</Link>
            <Link to="/my-appointments">My Appointments</Link>
          </>
        )}

        {token && role === 'doctor' && <Link to="/doctor">Doctor Panel</Link>}

        {token && (
          <div className="navbar_user">
            <span className="user_badge">
              {user?.name} ({role})
            </span>
            <button type="button" className="btn_logout" onClick={handle_logout}>
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}

export default NavBar;
