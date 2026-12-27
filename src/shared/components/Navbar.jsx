import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../features/auth/context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { LogInIcon, LogOutIcon, MoonIcon, SunIcon } from './Icons.jsx';

export default function Navbar() {
  const { isAuthenticated, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="mobile-navbar">
      <Link to="/" className="wordmark">
        SocialPost
      </Link>

      <div className="mobile-navbar__actions">
        <button
          type="button"
          className="btn-icon"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
        >
          {theme === 'light' ? <MoonIcon size={20} /> : <SunIcon size={20} />}
        </button>

        {isAuthenticated ? (
          <button
            type="button"
            className="btn-icon"
            onClick={handleLogout}
            aria-label="Log out"
            title="Log out"
          >
            <LogOutIcon size={20} />
          </button>
        ) : (
          <Link
            to="/login"
            className="btn-icon"
            aria-label="Log in"
            title="Log in"
          >
            <LogInIcon size={20} />
          </Link>
        )}
      </div>
    </header>
  );
}
