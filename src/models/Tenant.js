import mongoose from "mongoose";

const tenantSchema = new mongoose.Schema(
  {
    appName: {
      type: String,
      required: true,
      trim: true
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    companyName: {
      type: String,
      required: true,
      trim: true
    },
    companyEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true
    },
    phone: {
      type: String,
      trim: true,
      default: ""
    },
    industry: {
      type: String,
      trim: true,
      default: ""
    },
    primaryColor: {
      type: String,
      default: "#2563EB"
    },
    logo: {
      type: String,
      default: ""
    },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active"
    },
    createdByDeveloperId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    }
  },
  { timestamps: true }
);

export default mongoose.models.Tenant || mongoose.model("Tenant", tenantSchema);
