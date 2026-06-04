import axios from "axios";
import { useState } from "react";
import { getApiError, isValidFeatureKey } from "./utils";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api"
});

const App = () => {
  const [form, setForm] = useState({ organizationName: "", featureKey: "" });
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setResult(null);
    setError("");

    const organizationName = form.organizationName.trim();
    const featureKey = form.featureKey.trim();

    if (!organizationName) {
      setError("Organization name is required");
      return;
    }

    if (!featureKey) {
      setError("Feature key is required");
      return;
    }

    if (!isValidFeatureKey(featureKey)) {
      setError("Use only letters, numbers, underscores, dots, or hyphens");
      return;
    }

    setLoading(true);

    try {
      const { data } = await api.post("/check-feature", { organizationName, featureKey });
      setResult(data.enabled);
    } catch (err) {
      setError(getApiError(err, "Unable to check feature"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="page">
      <section className="checker">
        <div className="brand">Feature Checker</div>
        <h1>Check Feature Availability</h1>
        <p>Enter an organization and feature key to see whether the flag is enabled.</p>

        <form onSubmit={handleSubmit} className="form">
          <label>
            Organization Name
            <input
              value={form.organizationName}
              onChange={(event) => setForm({ ...form, organizationName: event.target.value })}
              placeholder="Zoho"
              required
            />
          </label>
          <label>
            Feature Key
            <input
              value={form.featureKey}
              onChange={(event) => setForm({ ...form, featureKey: event.target.value })}
              placeholder="dark_mode"
              required
            />
          </label>
          <button type="submit" disabled={loading} className={loading ? "is-loading" : ""}>
            {loading ? "Checking" : "Check Feature"}
          </button>
        </form>

        {error && <div className="error">{error}</div>}
        {result !== null && (
          <div className={result ? "result enabled" : "result disabled"}>
            {result ? "Feature Enabled" : "Feature Disabled"}
          </div>
        )}
      </section>
    </main>
  );
};

export default App;
