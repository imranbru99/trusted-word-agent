export type AppRole = "ADMIN" | "STAFF" | "USER";

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  phone: string;
  cardName: string;
  role: AppRole;
  permissions: string[];
};

export const PRODUCT = "Trusted Word";

export const DESCRIPTION =
  "Trusted Word is a private one-word log. Each day stores one mood word. A trusted adult name is stored as text on the same card and is never emailed or notified.";
