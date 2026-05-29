import mongoose from "mongoose";

const tenantModuleSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Tenant",
      required: true
    },
    moduleKey: {
      type: String,
      required: true,
      lowercase: true,
      trim: true
    },
    enabled: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

tenantModuleSchema.index({ tenantId: 1, moduleKey: 1 }, { unique: true });

export default mongoose.models.TenantModule ||
  mongoose.model("TenantModule", tenantModuleSchema);
