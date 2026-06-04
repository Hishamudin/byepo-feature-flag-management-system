import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api";
import { getApiError, isValidEmail } from "../utils";

const Signup = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    organizationName: ""
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const updateForm = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!form.name.trim()) {
      setError("Name is required");
      return;
    }

    if (!isValidEmail(form.email)) {
      setError("Enter a valid email address");
      return;
    }

    if (form.password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    if (!form.organizationName.trim()) {
      setError("Organization name is required");
      return;
    }

    setLoading(true);

    try {
      const { data } = await api.post("/admin/signup", {
        ...form,
        name: form.name.trim(),
        email: form.email.trim(),
        organizationName: form.organizationName.trim()
      });
      localStorage.setItem("adminToken", data.token);
      localStorage.setItem("adminUser", JSON.stringify(data.user));
      navigate("/dashboard");
    } catch (err) {
      setError(getApiError(err, "Unable to sign up"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-panel">
        <div className="brand">Tenant Console</div>
        <h1>Create Admin Account</h1>
        <p>Join an organization created by the super admin.</p>
        <form onSubmit={handleSubmit} className="form">
          <label>
            Name
            <input value={form.name} onChange={(event) => updateForm("name", event.target.value)} required />
          </label>
          <label>
            Email
            <input
              type="email"
              value={form.email}
              onChange={(event) => updateForm("email", event.target.value)}
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={form.password}
              onChange={(event) => updateForm("password", event.target.value)}
              required
            />
          </label>
          <label>
            Organization Name
            <input
              value={form.organizationName}
              onChange={(event) => updateForm("organizationName", event.target.value)}
              placeholder="Zoho"
              required
            />
          </label>
          {error && <div className="error">{error}</div>}
          <button type="submit" disabled={loading} className={loading ? "is-loading" : ""}>
            {loading ? "Creating account" : "Create account"}
          </button>
        </form>
        <p className="switch-link">
          Already registered? <Link to="/login">Sign in</Link>
        </p>
      </section>
    </main>
  );
};

export default Signup;
