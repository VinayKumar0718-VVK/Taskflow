import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      navigate("/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Invalid email or password. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-visual">
        <div className="auth-visual-brand">
          <div className="sidebar-brand-mark">T</div>
          <div className="sidebar-brand-text">TaskFlow</div>
        </div>

        <div className="auth-visual-quote">
          <div className="auth-visual-quote-text">
            "The to-do list that finally keeps up with the team."
          </div>
          <div className="auth-visual-quote-meta">
            Plan work, assign tasks, and track progress in one board.
          </div>
        </div>

        <div className="auth-visual-board">
          <div className="auth-chip">
            <div className="auth-chip-title">To Do</div>
            <div className="auth-chip-bar" style={{ width: "80%" }} />
            <div className="auth-chip-bar" style={{ width: "60%" }} />
          </div>
          <div className="auth-chip">
            <div className="auth-chip-title">In Progress</div>
            <div className="auth-chip-bar" style={{ width: "70%" }} />
          </div>
          <div className="auth-chip">
            <div className="auth-chip-title">Done</div>
            <div className="auth-chip-bar" style={{ width: "90%" }} />
            <div className="auth-chip-bar" style={{ width: "50%" }} />
          </div>
        </div>
      </div>

      <div className="auth-form-side">
        <div className="auth-form-box">
          <div className="auth-form-title">Welcome back</div>
          <div className="auth-form-subtitle">Sign in to continue to TaskFlow</div>

          {error && <div className="alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="field-group">
              <label className="field-label">Email</label>
              <input
                className="field-input"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                required
              />
            </div>

            <div className="field-group">
              <label className="field-label">Password</label>
              <input
                className="field-input"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>

            <button type="submit" className="btn btn-accent btn-block" disabled={loading}>
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <div className="auth-form-footer">
            Don't have an account? <Link to="/register">Create one</Link>
          </div>

          <div className="demo-creds">
            Demo: register a new account, or use<br />
            admin@taskflow.com / admin123 (after seeding)
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
