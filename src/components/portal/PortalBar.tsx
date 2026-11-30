import Link from "next/link";
import { portalSignOut } from "@/app/portal/auth-actions";
import { roleLabel, type Viewer } from "@/lib/portal/access";

export function PortalBar({ viewer }: { viewer: Viewer }) {
  const role = viewer.isAdmin ? "admin" : viewer.profile?.role;
  return (
    <div className="border-b border-line bg-surface">
      <div className="mx-auto flex max-w-[1000px] flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm">
        <div className="flex items-center gap-3">
          <Link href="/portal" className="font-bold uppercase tracking-[2px]">Portal</Link>
          <span className="text-muted">
            {viewer.name}
            {role ? ` · ${roleLabel[role]}` : ""}
          </span>
        </div>
        <div className="flex items-center gap-4">
          {viewer.isAdmin && (
            <>
              <Link href="/admin" className="font-semibold underline underline-offset-2 hover:text-gold-ink">Staff dashboard</Link>
              <Link href="/admin/accounts" className="underline underline-offset-2 hover:text-gold-ink">Approve accounts</Link>
            </>
          )}
          <form action={portalSignOut}>
            <button className="underline underline-offset-2 hover:text-gold-ink">Log out</button>
          </form>
        </div>
      </div>
    </div>
  );
}
