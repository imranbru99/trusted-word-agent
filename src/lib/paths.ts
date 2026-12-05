export function safeNext(value: string, fallback = "/today") {
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("://") || value.includes("\\")) {
    return fallback;
  }
  const path = value.split("?")[0] || fallback;
  if (!path.startsWith("/")) return fallback;
  return path;
}

export function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export const FORM_ERRORS: Record<string, string> = {
  word: "Use one ordinary word made of letters.",
  day: "That day already has a word. Open it and edit the word.",
  future: "A word can be stored for today or an earlier day.",
  owner: "Choose an account on this install.",
  auth: "Those details do not match a Trusted Word account.",
  paused: "This account is paused. An admin can open it again.",
  email: "That email is already on this desk.",
  emailform: "Enter a valid email address.",
  password: "Use at least 8 characters.",
  match: "The two passwords do not match.",
  name: "Enter a name.",
  card: "Store the name as plain text, without an email address.",
  phone: "The phone field is too long or uses unsupported characters.",
  required: "Fill in the required fields.",
  long: "The optional sentence is limited to 400 characters.",
  role: "Choose a role that exists on this desk.",
  self: "You cannot remove your own account.",
  last: "The last admin account stays in place.",
};
