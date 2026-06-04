import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import { formatDate, getApiError } from "../utils";

const Dashboard = () => {
  const navigate = useNavigate();
  const [organizations, setOrganizations] = useState([]);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  const loadOrganizations = async () => {
    try {
      const { data } = await api.get("/organizations");
      setOrganizations(data);
    } catch (err) {
      setError(getApiError(err, "Unable to load organizations"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrganizations();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("superAdminToken");
    localStorage.removeItem("superAdminUser");
    navigate("/login");
  };

  const handleCreate = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!name.trim()) {
      setError("Organization name is required");
      return;
    }

    setCreating(true);

    try {
      await api.post("/organizations", { name: name.trim() });
      setName("");
      setSuccess("Organization created");
      await loadOrganizations();
    } catch (err) {
      setError(getApiError(err, "Unable to create organization"));
    } finally {
      setCreating(false);
    }
  };

  return (
    <main className="dashboard">
      <header className="topbar">
        <div>
          <span className="eyebrow">Super Admin</span>
          <h1>Organizations</h1>
          <p>Provision tenants and keep the system catalog tidy.</p>
        </div>
        <button className="secondary" onClick={handleLogout}>
          Logout
        </button>
      </header>

      <section className="layout">
        <form className="panel form" onSubmit={handleCreate}>
          <h2>Create Organization</h2>
          <label>
            Organization Name
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Zoho"
              required
            />
          </label>
          {error && <div className="error">{error}</div>}
          {success && <div className="success">{success}</div>}
          <button type="submit" disabled={creating} className={creating ? "is-loading" : ""}>
            {creating ? "Creating" : "Create organization"}
          </button>
        </form>

        <section className="panel">
          <div className="section-head">
            <h2>All Organizations</h2>
            <span>{organizations.length} total</span>
          </div>
          {loading ? (
            <div className="empty-state">Loading organizations...</div>
          ) : organizations.length === 0 ? (
            <div className="empty-state">
              <strong>No organizations yet</strong>
              <span>Create the first tenant to allow admins to sign up.</span>
            </div>
          ) : (
            <div className="table">
              {organizations.map((organization) => (
                <div className="row" key={organization._id}>
                  <strong>{organization.name}</strong>
                  <span>{formatDate(organization.createdAt)}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </section>
    </main>
  );
};

export default Dashboard;
