import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const sha256 = async (message) => {
  const msgBuffer = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
};

export const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async () => {
    if (!username || !password) {
      setErrorMsg('Kérjük, töltse ki az összes mezőt!');
      return;
    }
    try {
      setLoading(true);
      setErrorMsg('');

      const saltResponse = await axios.get(
        `https://localhost:7087/api/Login/GetSalt?username=${username}`
      );
      const salt = saltResponse.data;

      const hashedPassword = await sha256(password + salt);

      const loginResponse = await axios.post(
        'https://localhost:7087/api/Login/Login',
        { loginName: username, hash: hashedPassword }
      );

      const receivedToken = loginResponse.data;

      localStorage.setItem('token', receivedToken);

      navigate('/dashboard');
    } catch (error) {
      console.error('Hitelesítés sikertelen:', error);
      setErrorMsg('Sikertelen bejelentkezés vagy hálózati hiba!');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleLogin();
  };

  return (
    <div className="row justify-content-center mt-5">
      <div className="col-md-4">
        <div className="card shadow">
          <div className="card-body p-4">
            <h2 className="card-title mb-4 text-center">
              <i className="bi bi-person-lock me-2"></i>Bejelentkezés
            </h2>

            {errorMsg && (
              <div className="alert alert-danger" role="alert">
                <i className="bi bi-exclamation-triangle-fill me-2"></i>
                {errorMsg}
              </div>
            )}

            <div className="mb-3">
              <label htmlFor="username" className="form-label">
                Felhasználónév
              </label>
              <div className="input-group">
                <span className="input-group-text">
                  <i className="bi bi-person"></i>
                </span>
                <input
                  id="username"
                  type="text"
                  className="form-control"
                  placeholder="Felhasználónév"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  onKeyDown={handleKeyDown}
                  autoFocus
                />
              </div>
            </div>

            <div className="mb-4">
              <label htmlFor="password" className="form-label">
                Jelszó
              </label>
              <div className="input-group">
                <span className="input-group-text">
                  <i className="bi bi-key"></i>
                </span>
                <input
                  id="password"
                  type="password"
                  className="form-control"
                  placeholder="Jelszó"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyDown={handleKeyDown}
                />
              </div>
            </div>

            <button
              className="btn btn-primary w-100"
              onClick={handleLogin}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span
                    className="spinner-border spinner-border-sm me-2"
                    role="status"
                    aria-hidden="true"
                  ></span>
                  Bejelentkezés...
                </>
              ) : (
                <>
                  <i className="bi bi-box-arrow-in-right me-2"></i>
                  Bejelentkezés
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
