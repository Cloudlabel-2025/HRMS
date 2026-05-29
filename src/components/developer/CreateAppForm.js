"use client";

import { useState } from "react";

export default function CreateAppForm({ modules }) {
  const [form, setForm] = useState({
    appName: "",
    companyName: "",
    companyEmail: "",
    phone: "",
    industry: "",
    primaryColor: "#2563EB",
    status: "active",
    adminName: "",
    adminEmail: "",
    adminPassword: ""
  });
  const [enabledModules, setEnabledModules] = useState(
    modules.filter((moduleItem) => moduleItem.isCore).map((moduleItem) => moduleItem.key)
  );
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  function updateField(event) {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value
    }));
  }

  function toggleModule(moduleKey) {
    setEnabledModules((current) =>
      current.includes(moduleKey)
        ? current.filter((key) => key !== moduleKey)
        : [...current, moduleKey]
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setIsSaving(true);

    try {
      const response = await fetch("/api/developer/apps", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, enabledModules })
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Unable to create HRM app.");
        return;
      }

      window.location.href = `/developer/apps/${data.appId}`;
    } catch {
      setError("Unable to connect. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      {error ? (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      ) : null}

      <div className="panel mb-4">
        <h2 className="h5 mb-3">Workspace Details</h2>
        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label" htmlFor="appName">
              App name
            </label>
            <input
              className="form-control"
              id="appName"
              name="appName"
              value={form.appName}
              onChange={updateField}
              placeholder="Acme HRM"
              required
            />
          </div>
          <div className="col-md-6">
            <label className="form-label" htmlFor="companyName">
              Company name
            </label>
            <input
              className="form-control"
              id="companyName"
              name="companyName"
              value={form.companyName}
              onChange={updateField}
              placeholder="Acme Pvt Ltd"
              required
            />
          </div>
          <div className="col-md-6">
            <label className="form-label" htmlFor="companyEmail">
              Company email
            </label>
            <input
              className="form-control"
              id="companyEmail"
              name="companyEmail"
              type="email"
              value={form.companyEmail}
              onChange={updateField}
              placeholder="hr@company.com"
              required
            />
          </div>
          <div className="col-md-6">
            <label className="form-label" htmlFor="phone">
              Phone
            </label>
            <input
              className="form-control"
              id="phone"
              name="phone"
              value={form.phone}
              onChange={updateField}
              placeholder="+91 98765 43210"
            />
          </div>
          <div className="col-md-4">
            <label className="form-label" htmlFor="industry">
              Industry
            </label>
            <input
              className="form-control"
              id="industry"
              name="industry"
              value={form.industry}
              onChange={updateField}
              placeholder="IT Services"
            />
          </div>
          <div className="col-md-4">
            <label className="form-label" htmlFor="primaryColor">
              Primary color
            </label>
            <input
              className="form-control form-control-color w-100"
              id="primaryColor"
              name="primaryColor"
              type="color"
              value={form.primaryColor}
              onChange={updateField}
            />
          </div>
          <div className="col-md-4">
            <label className="form-label" htmlFor="status">
              Status
            </label>
            <select
              className="form-select"
              id="status"
              name="status"
              value={form.status}
              onChange={updateField}
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>
      </div>

      <div className="panel mb-4">
        <h2 className="h5 mb-3">Enabled Modules</h2>
        <div className="module-grid">
          {modules.map((moduleItem) => (
            <label className="module-option" key={moduleItem.key}>
              <input
                type="checkbox"
                checked={enabledModules.includes(moduleItem.key)}
                onChange={() => toggleModule(moduleItem.key)}
              />
              <span>
                <strong>{moduleItem.name}</strong>
                <small>{moduleItem.description}</small>
              </span>
            </label>
          ))}
        </div>
      </div>

      <div className="panel mb-4">
        <h2 className="h5 mb-3">Company Admin</h2>
        <div className="row g-3">
          <div className="col-md-4">
            <label className="form-label" htmlFor="adminName">
              Admin name
            </label>
            <input
              className="form-control"
              id="adminName"
              name="adminName"
              value={form.adminName}
              onChange={updateField}
              required
            />
          </div>
          <div className="col-md-4">
            <label className="form-label" htmlFor="adminEmail">
              Admin email
            </label>
            <input
              className="form-control"
              id="adminEmail"
              name="adminEmail"
              type="email"
              value={form.adminEmail}
              onChange={updateField}
              required
            />
          </div>
          <div className="col-md-4">
            <label className="form-label" htmlFor="adminPassword">
              Temporary password
            </label>
            <input
              className="form-control"
              id="adminPassword"
              name="adminPassword"
              type="password"
              value={form.adminPassword}
              onChange={updateField}
              required
            />
          </div>
        </div>
      </div>

      <div className="d-flex justify-content-end gap-2">
        <button className="btn btn-primary" type="submit" disabled={isSaving}>
          {isSaving ? "Creating..." : "Create HRM App"}
        </button>
      </div>
    </form>
  );
}
