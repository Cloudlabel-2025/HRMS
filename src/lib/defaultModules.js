import Module from "@/models/Module";

export const defaultModules = [
  {
    key: "employees",
    name: "Employees",
    description: "Employee profiles, employment data, and employee records.",
    icon: "people",
    isCore: true
  },
  {
    key: "attendance",
    name: "Attendance",
    description: "Clock-in, clock-out, shifts, and attendance reports.",
    icon: "clock"
  },
  {
    key: "leave",
    name: "Leave",
    description: "Leave types, balances, requests, and approvals.",
    icon: "calendar"
  },
  {
    key: "payroll",
    name: "Payroll",
    description: "Salary structures, payroll runs, and payslips.",
    icon: "wallet"
  },
  {
    key: "documents",
    name: "Documents",
    description: "Employee files, company letters, and HR documents.",
    icon: "file"
  },
  {
    key: "reports",
    name: "Reports",
    description: "Operational HR reports and export-ready insights.",
    icon: "chart"
  },
  {
    key: "recruitment",
    name: "Recruitment",
    description: "Jobs, candidates, interview pipeline, and offers.",
    icon: "briefcase"
  },
  {
    key: "performance",
    name: "Performance",
    description: "Goals, reviews, feedback, and appraisals.",
    icon: "target"
  },
  {
    key: "assets",
    name: "Assets",
    description: "Company assets assigned to employees.",
    icon: "box"
  }
];

export async function ensureDefaultModules() {
  await Promise.all(
    defaultModules.map((moduleItem) =>
      Module.updateOne(
        { key: moduleItem.key },
        { $setOnInsert: { ...moduleItem, status: "active" } },
        { upsert: true }
      )
    )
  );
}
