import type { Metadata } from "next";
import { AdminNav, SiteHeader } from "@/components/shells";
import { requireDesk } from "@/server/session";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireDesk();
  return (
    <>
      <SiteHeader user={user} />
      <div className="desk">
        <AdminNav />
        <div className="desk-main" id="main">
          {children}
        </div>
      </div>
    </>
  );
}
