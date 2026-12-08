import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Top navigation bar for SwiftParcel.
 * Uses React Router Link for all internal navigation and conditionally renders
 * links based on authentication state and user role.
 */
export default function NavBar() {
  const { customer, token, role, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path) => (location.pathname === path ? 'nav-link active' : 'nav-link');

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <div className="navbar-brand">
          <span className="brand-badge">SP</span>
          <span className="brand-name">SwiftParcel</span>
        </div>

        <nav className="navbar-links" aria-label="Main navigation">
          {!token && (
            <Link to="/" className={isActive('/')}>
              Login
            </Link>
          )}

          {token && (
            <>
              <Link to="/book" className={isActive('/book')}>
                Book Parcel
              </Link>
              <Link to="/my-parcels" className={isActive('/my-parcels')}>
                My Parcels
              </Link>
              {role === 'agent' && (
                <Link to="/agent" className={isActive('/agent')}>
                  Agent Panel
                </Link>
              )}
            </>
          )}
        </nav>

        {token && (
          <div className="navbar-user">
            <span className="user-pill">
              {customer?.name || customer?.email || 'User'} ({role})
            </span>
            <button type="button" className="btn btn-outline-light btn-sm" onClick={handleLogout}>
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
