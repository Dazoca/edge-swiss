import { notFound } from "next/navigation";
import { currentAdmin } from "@/lib/admin-auth";
import { AdminSessionKeeper } from "@/components/admin/AdminSession";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

/** Server-side gate for every /admin page (middleware also checks). */
export default async function SecureAdminLayout({ children }: { children: React.ReactNode }) {
  if (!(await currentAdmin())) notFound();
  return (
    <>
      <AdminSessionKeeper />
      {children}
    </>
  );
}
