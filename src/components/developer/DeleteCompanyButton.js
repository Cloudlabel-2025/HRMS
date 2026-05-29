"use client";

import { useState } from "react";
import { FiTrash2 } from "react-icons/fi";

export default function DeleteCompanyButton({ appId, companyName }) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState("");

  async function handleDelete() {
    const confirmed = window.confirm(
      `Delete ${companyName}? This will remove the company, its admins, and module assignments.`
    );

    if (!confirmed) {
      return;
    }

    setError("");
    setIsDeleting(true);

    try {
      const response = await fetch(`/api/developer/apps?id=${appId}`, {
        method: "DELETE"
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Unable to delete company.");
        return;
      }

      window.location.href = "/developer/apps";
    } catch {
      setError("Unable to connect. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="delete-action">
      {error ? (
        <div className="text-danger small mb-2" role="alert">
          {error}
        </div>
      ) : null}
      <button
        className="btn btn-outline-danger"
        type="button"
        onClick={handleDelete}
        disabled={isDeleting}
      >
        <FiTrash2 aria-hidden="true" />
        {isDeleting ? "Deleting..." : "Delete Company"}
      </button>
    </div>
  );
}
