import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/authContext";
import { loginUser, loginWithGoogle } from "../../firebase/auth";
import { Icon, Flower } from "../icons/Icons";
import "../../css/AuthForm.css";

const Login = () => {
  const { setCurrentUser } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const cred = await loginUser(email, password);
      setCurrentUser(cred.user);
      navigate("/");
    } catch {
      setError("Invalid email or password. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError("");
    try {
      const cred = await loginWithGoogle();
      setCurrentUser(cred.user);
      navigate("/");
    } catch {
      setError("Google login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-shell">
      <div className="page-gradient-bg" aria-hidden="true" />
      <div className="auth-card auth-card-split">
        {/* Left decorative panel */}
        <aside className="auth-side" aria-hidden="true">
          <div className="auth-side-flower">
            <Flower className="auth-side-flower-svg" />
          </div>
          <div className="auth-side-content">
            <Icon name="spark" className="auth-side-spark" />
            <h2 className="auth-side-title">
              A little
              <br />
              closer to
              <br />
              your
              <br />
              neighbours.
            </h2>
            <p className="auth-side-text">
              Good plans start here, from a quick coffee to a neighborhood
              get-together.
            </p>
          </div>
        </aside>

        {/* Right form panel */}
        <div className="auth-card-body">
          <header className="auth-head">
            <h1>Welcome back.</h1>
            <p className="muted">
              Sign in to keep track of your plans and share what’s happening.
            </p>
          </header>

          {error && (
            <div className="auth-error" role="alert">
              <Icon name="close" className="icon" /> {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-form" noValidate>
            <div className="auth-field">
              <label htmlFor="login-email">Email address</label>
              <input
                id="login-email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
                disabled={loading}
              />
            </div>

            <div className="auth-field">
              <label htmlFor="login-password">Password</label>
              <div className="auth-password">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                  disabled={loading}
                />
                <button
                  type="button"
                  className="auth-toggle"
                  onClick={() => setShowPassword((v) => !v)}
                  disabled={loading}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <div className="auth-row">
              <Link to="/forgot-password" className="auth-link">
                Forgot password?
              </Link>
            </div>

            <button
              type="submit"
              className="btn-primary auth-submit"
              disabled={loading}
            >
              {loading ? "Signing in…" : "Sign in"}
              {!loading && <Icon name="right" className="icon" />}
            </button>

            <div className="auth-divider" aria-hidden="true">
              <span>or</span>
            </div>

            <button
              type="button"
              className="btn-secondary auth-google"
              onClick={handleGoogleLogin}
              disabled={loading}
            >
              <span aria-hidden="true">G</span> Sign in with Google
            </button>
          </form>

          <footer className="auth-foot">
            New to Common Ground? <Link to="/register">Create an account</Link>
          </footer>
        </div>
      </div>
    </main>
  );
};

export default Login;
