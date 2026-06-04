import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import { getApiError, isValidEmail } from "../utils";

const Login = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "superadmin@system.com", password: "admin123" });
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
      const { data } = await api.post("/superadmin/login", form);
      localStorage.setItem("superAdminToken", data.token);
      localStorage.setItem("superAdminUser", JSON.stringify(data.user));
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
        <div className="brand">Feature Control</div>
        <h1>Super Admin Login</h1>
        <p>Manage tenant organizations from one control center.</p>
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
      </section>
    </main>
  );
};

export default Login;
