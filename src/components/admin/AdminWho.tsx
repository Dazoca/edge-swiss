import { currentAdmin } from "@/lib/admin-auth";
import { SignOutButton } from "@/components/admin/AdminSession";

/** Signed-in admin email + sign out, for the admin page headers. */
export async function AdminWho() {
  const a = await currentAdmin();
  if (!a) return null;
  return (
    <span className="flex items-center gap-3" data-admin-email={a.email}>
      <span className="font-mono text-[10px] tracking-[0.04em] text-ink">{a.email}</span>
      <SignOutButton />
    </span>
  );
}
