import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Register = () => {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("USER");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await register(fullName, email, password, role);
      navigate("/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not create account. Please check your details."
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
            "Every project starts the same way — a list, and someone willing to start it."
          </div>
          <div className="auth-visual-quote-meta">
            Create your account and set up your first board in under a minute.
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
          </div>
        </div>
      </div>

      <div className="auth-form-side">
        <div className="auth-form-box">
          <div className="auth-form-title">Create your account</div>
          <div className="auth-form-subtitle">Start organizing your team's work</div>

          {error && <div className="alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="field-group">
              <label className="field-label">Full name</label>
              <input
                className="field-input"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Vinay Kumar"
                required
              />
            </div>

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
                placeholder="At least 6 characters"
                minLength={6}
                required
              />
            </div>

            <div className="field-group">
              <label className="field-label">Account type</label>
              <select className="field-select" value={role} onChange={(e) => setRole(e.target.value)}>
                <option value="USER">Team member</option>
                <option value="ADMIN">Admin (manage all tasks)</option>
              </select>
            </div>

            <button type="submit" className="btn btn-accent btn-block" disabled={loading}>
              {loading ? "Creating account..." : "Create account"}
            </button>
          </form>

          <div className="auth-form-footer">
            Already have an account? <Link to="/login">Sign in</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
