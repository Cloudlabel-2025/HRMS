"use client";

import { useState } from "react";
import { FiArrowRight, FiLock, FiMail } from "react-icons/fi";

export default function LoginForm({
  tenantSlug = null,
  emailPlaceholder = "developer@company.com",
  submitLabel = "Sign in"
}) {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  function updateField(event) {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ ...form, tenantSlug })
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Login failed.");
        return;
      }

      window.location.href = data.redirectTo;
    } catch {
      setError("Unable to connect. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <>
      {error ? (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      ) : null}

      <form onSubmit={handleSubmit} method="post">
        <div className="mb-3">
          <label className="form-label" htmlFor="email">
            Email address
          </label>
          <div className="input-shell">
            <FiMail aria-hidden="true" />
            <input
              className="form-control"
              id="email"
              name="email"
              type="email"
              suppressHydrationWarning
              value={form.email}
              onChange={updateField}
              autoComplete="email"
              placeholder={emailPlaceholder}
              required
            />
          </div>
        </div>

        <div className="mb-4">
          <label className="form-label" htmlFor="password">
            Password
          </label>
          <div className="input-shell">
            <FiLock aria-hidden="true" />
            <input
              className="form-control"
              id="password"
              name="password"
              type="password"
              suppressHydrationWarning
              value={form.password}
              onChange={updateField}
              autoComplete="current-password"
              placeholder="Enter password"
              required
            />
          </div>
        </div>

        <button
          className="btn btn-primary w-100 auth-submit"
          type="submit"
          disabled={isLoading}
          suppressHydrationWarning
        >
          <span>{isLoading ? "Signing in..." : submitLabel}</span>
          <FiArrowRight aria-hidden="true" />
        </button>
      </form>
    </>
  );
}
