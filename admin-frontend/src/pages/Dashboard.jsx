import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import { getApiError, isValidFeatureKey } from "../utils";

const Dashboard = () => {
  const navigate = useNavigate();
  const [features, setFeatures] = useState([]);
  const [form, setForm] = useState({ featureKey: "", enabled: false });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const user = JSON.parse(localStorage.getItem("adminUser") || "{}");

  const loadFeatures = async () => {
    try {
      const { data } = await api.get("/features");
      setFeatures(data);
    } catch (err) {
      setError(getApiError(err, "Unable to load feature flags"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFeatures();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminUser");
    navigate("/login");
  };

  const handleCreate = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    const featureKey = form.featureKey.trim();

    if (!featureKey) {
      setError("Feature key is required");
      return;
    }

    if (!isValidFeatureKey(featureKey)) {
      setError("Use only letters, numbers, underscores, dots, or hyphens");
      return;
    }

    setSaving(true);

    try {
      await api.post("/features", { ...form, featureKey });
      setForm({ featureKey: "", enabled: false });
      setSuccess("Feature flag created");
      await loadFeatures();
    } catch (err) {
      setError(getApiError(err, "Unable to create feature flag"));
    } finally {
      setSaving(false);
    }
  };

  const updateFeature = async (feature, updates) => {
    setError("");
    setSuccess("");

    if (updates.featureKey !== undefined) {
      const nextKey = updates.featureKey.trim();

      if (!nextKey) {
        setError("Feature key cannot be empty");
        loadFeatures();
        return;
      }

      if (!isValidFeatureKey(nextKey)) {
        setError("Use only letters, numbers, underscores, dots, or hyphens");
        loadFeatures();
        return;
      }

      updates.featureKey = nextKey;
    }

    try {
      await api.put(`/features/${feature._id}`, { ...feature, ...updates });
      setSuccess("Feature flag updated");
      loadFeatures();
    } catch (err) {
      setError(getApiError(err, "Unable to update feature flag"));
    }
  };

  const deleteFeature = async (id) => {
    setError("");
    setSuccess("");

    try {
      await api.delete(`/features/${id}`);
      setSuccess("Feature flag deleted");
      loadFeatures();
    } catch (err) {
      setError(getApiError(err, "Unable to delete feature flag"));
    }
  };

  return (
    <main className="dashboard">
      <header className="topbar">
        <div>
          <span className="eyebrow">Organization Admin</span>
          <h1>Feature Flags</h1>
          <p>{user.name ? `Signed in as ${user.name}` : "Manage tenant feature access"}</p>
        </div>
        <button className="secondary" onClick={handleLogout}>
          Logout
        </button>
      </header>

      <section className="layout">
        <form className="panel form" onSubmit={handleCreate}>
          <h2>Create Feature Flag</h2>
          <label>
            Feature Key
            <input
              value={form.featureKey}
              onChange={(event) => setForm({ ...form, featureKey: event.target.value })}
              placeholder="dark_mode"
              required
            />
          </label>
          <label className="checkbox">
            <input
              type="checkbox"
              checked={form.enabled}
              onChange={(event) => setForm({ ...form, enabled: event.target.checked })}
            />
            Enabled
          </label>
          {error && <div className="error">{error}</div>}
          {success && <div className="success">{success}</div>}
          <button type="submit" disabled={saving} className={saving ? "is-loading" : ""}>
            {saving ? "Creating" : "Create flag"}
          </button>
        </form>

        <section className="panel">
          <div className="section-head">
            <h2>Flags</h2>
            <span>{features.length} total</span>
          </div>
          {loading ? (
            <div className="empty-state">Loading feature flags...</div>
          ) : features.length === 0 ? (
            <div className="empty-state">
              <strong>No flags yet</strong>
              <span>Create a feature key like dark_mode to start managing rollout state.</span>
            </div>
          ) : (
            <div className="flag-list">
              {features.map((feature) => (
                <article className="flag-row" key={feature._id}>
                  <input
                    value={feature.featureKey}
                    onChange={(event) =>
                      setFeatures((current) =>
                        current.map((item) =>
                          item._id === feature._id ? { ...item, featureKey: event.target.value } : item
                        )
                      )
                    }
                    onBlur={(event) => updateFeature(feature, { featureKey: event.target.value })}
                  />
                  <label className="switch">
                    <input
                      type="checkbox"
                      checked={feature.enabled}
                      onChange={(event) => updateFeature(feature, { enabled: event.target.checked })}
                    />
                    <span>{feature.enabled ? "Enabled" : "Disabled"}</span>
                  </label>
                  <button className="danger" onClick={() => deleteFeature(feature._id)}>
                    Delete
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>
      </section>
    </main>
  );
};

export default Dashboard;
