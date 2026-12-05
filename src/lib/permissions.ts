export const PERMISSIONS = [
  {
    key: "words.read.own",
    name: "Read own words",
    description: "View the signed-in person mood words and filed cards.",
  },
  {
    key: "words.write.own",
    name: "Edit own words",
    description: "Add, update, and remove the signed-in person mood words.",
  },
  {
    key: "words.read.all",
    name: "Read every word log",
    description: "View mood words and cards for every account on this install.",
  },
  {
    key: "words.write.all",
    name: "Edit every word log",
    description: "Add, update, and remove mood words for any account.",
  },
  {
    key: "users.read",
    name: "Read accounts",
    description: "View accounts on this install.",
  },
  {
    key: "users.write",
    name: "Edit accounts",
    description: "Create accounts and update names and contact details.",
  },
  {
    key: "users.delete",
    name: "Delete accounts",
    description: "Remove an account and its word log. Admins only.",
  },
  {
    key: "roles.write",
    name: "Edit roles",
    description: "Change which permissions a role holds. Admins only.",
  },
  {
    key: "jobs.read",
    name: "Read jobs",
    description: "View the TRUST_WORD queue.",
  },
  {
    key: "jobs.process",
    name: "Process jobs",
    description: "Run due TRUST_WORD jobs and queue a word day.",
  },
  {
    key: "settings.write",
    name: "Edit settings",
    description: "Change house settings, including the wordEnabled flag.",
  },
  {
    key: "blog.write",
    name: "Edit the journal",
    description: "Publish and edit journal posts.",
  },
  {
    key: "content.write",
    name: "Edit site content",
    description: "Edit pricing, quotes, and paper descriptions.",
  },
  {
    key: "notices.read",
    name: "Read all notices",
    description: "View in-app notices across accounts.",
  },
  {
    key: "audit.read",
    name: "Read the audit log",
    description: "View the audit trail.",
  },
  {
    key: "export.words",
    name: "Export every word log",
    description: "Download a CSV of every mood word. The file has date and word only.",
  },
  {
    key: "messages.read",
    name: "Read contact messages",
    description: "View messages saved from the public contact form.",
  },
] as const;

export type PermissionKey = (typeof PERMISSIONS)[number]["key"];

export const STAFF_EXCLUDED: PermissionKey[] = ["users.delete", "roles.write"];

export const USER_PERMISSIONS: PermissionKey[] = ["words.read.own", "words.write.own"];

export function can(user: { role: string; permissions: string[] }, permission: string) {
  return user.role === "ADMIN" || user.permissions.includes(permission);
}

export function isDeskRole(role: string) {
  return role === "ADMIN" || role === "STAFF";
}

export function isAdmin(user: { role: string }) {
  return user.role === "ADMIN";
}
