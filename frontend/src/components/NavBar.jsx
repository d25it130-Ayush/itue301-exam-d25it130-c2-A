import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { customer, token, role, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/', { replace: true });
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link className="brand" to={token ? (role === 'agent' ? '/agent' : '/my-parcels') : '/'}>
          SwiftParcel
        </Link>

        {token ? (
          <nav aria-label="Primary">
            <ul className="nav-links">
              {role !== 'agent' && (
                <>
                  <li>
                    <Link
                      className="nav-link"
                      to="/book"
                      aria-current={pathname === '/book' ? 'page' : undefined}
                    >
                      Book Parcel
                    </Link>
                  </li>
                  <li>
                    <Link
                      className="nav-link"
                      to="/my-parcels"
                      aria-current={pathname === '/my-parcels' ? 'page' : undefined}
                    >
                      My Parcels
                    </Link>
                  </li>
                </>
              )}
              {role === 'agent' && (
                <li>
                  <Link
                    className="nav-link"
                    to="/agent"
                    aria-current={pathname === '/agent' ? 'page' : undefined}
                  >
                    Agent Panel
                  </Link>
                </li>
              )}
            </ul>
          </nav>
        ) : null}

        {token ? (
          <div className="nav-user">
            <span>{customer?.name || customer?.email}</span>
            <span className="role-pill">{role}</span>
            <button type="button" className="btn btn-logout" onClick={handleLogout}>
              Logout
            </button>
          </div>
        ) : (
          <nav aria-label="Primary">
            <Link
              className="nav-link"
              to="/"
              aria-current={pathname === '/' ? 'page' : undefined}
            >
              Sign In
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
}
