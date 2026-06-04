import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api";
import { getApiError, isValidEmail } from "../utils";

const Login = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!isValidEmail(form.email)) {
      setError("Enter a valid email address");
      return;
    }

    if (!form.password.trim()) {
      setError("Password is required");
      return;
    }

    setLoading(true);

    try {
      const { data } = await api.post("/admin/login", form);
      localStorage.setItem("adminToken", data.token);
      localStorage.setItem("adminUser", JSON.stringify(data.user));
      navigate("/dashboard");
    } catch (err) {
      setError(getApiError(err, "Unable to log in"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-panel">
        <div className="brand">Tenant Console</div>
        <h1>Admin Login</h1>
        <p>Manage feature flags for your organization.</p>
        <form onSubmit={handleSubmit} className="form">
          <label>
            Email
            <input
              type="email"
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              required
            />
          </label>
          {error && <div className="error">{error}</div>}
          <button type="submit" disabled={loading} className={loading ? "is-loading" : ""}>
            {loading ? "Signing in" : "Sign in"}
          </button>
        </form>
        <p className="switch-link">
          Need an account? <Link to="/signup">Sign up</Link>
        </p>
      </section>
    </main>
  );
};

export default Login;
