import mongoose from "mongoose";

// ── Schemas ───────────────────────────────────────────────────────────────────

const employeeSchema = new mongoose.Schema(
  {
    employeeId: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, default: "", trim: true },
    department: { type: String, default: "", trim: true },
    designation: { type: String, default: "", trim: true },
    joiningDate: { type: Date },
    status: { type: String, enum: ["active", "inactive", "terminated"], default: "active" }
  },
  { timestamps: true }
);

// Add more schemas here as modules grow (attendance, payroll, leave, etc.)

const schemas = {
  Employee: employeeSchema
};

// ── Model factory ─────────────────────────────────────────────────────────────

/**
 * Returns Mongoose models using tenant-prefixed collection names.
 * e.g. slug "acme-corp" → collection "acme_corp_employees"
 *
 * Usage: const { Employee } = getTenantModels("acme-corp");
 */
export function getTenantModels(tenantSlug) {
  const prefix = tenantSlug.replace(/-/g, "_");

  const Employee = getModel(`${prefix}_employees`, schemas.Employee);

  return { Employee };
}

function getModel(collectionName, schema) {
  // Reuse existing model if already compiled to avoid OverwriteModelError
  return mongoose.models[collectionName] ||
    mongoose.model(collectionName, schema, collectionName);
}
