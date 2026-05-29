const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const { loadEnvConfig } = require("@next/env");

loadEnvConfig(process.cwd());

const userSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    password: {
      type: String,
      required: true
    },
    role: {
      type: String,
      enum: ["developer", "company_admin"],
      required: true
    },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active"
    }
  },
  { timestamps: true }
);

const User = mongoose.models.User || mongoose.model("User", userSchema);

async function main() {
  const mongoUri = process.env.MONGODB_URI;
  const name = process.env.DEVELOPER_NAME || "Developer";
  const email = process.env.DEVELOPER_EMAIL || "developer@example.com";
  const plainPassword = process.env.DEVELOPER_PASSWORD || "Developer@123";

  if (!mongoUri) {
    throw new Error("Please define MONGODB_URI before running npm run seed.");
  }

  await mongoose.connect(mongoUri);

  const existingUser = await User.findOne({ email: email.toLowerCase() });

  if (existingUser) {
    console.log(`Developer user already exists: ${email}`);
    await mongoose.disconnect();
    return;
  }

  const password = await bcrypt.hash(plainPassword, 12);

  await User.create({
    tenantId: null,
    name,
    email,
    password,
    role: "developer",
    status: "active"
  });

  console.log(`Developer user created: ${email}`);
  console.log("Use the password from DEVELOPER_PASSWORD to log in.");
  await mongoose.disconnect();
}

main().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect();
  process.exit(1);
});
