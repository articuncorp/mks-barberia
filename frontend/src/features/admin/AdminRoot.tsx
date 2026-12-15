import { RequireOwner } from "@/app/RequireOwner";
import { AdminLayout } from "./AdminLayout";

export function AdminRoot() {
  return (
    <RequireOwner>
      <AdminLayout />
    </RequireOwner>
  );
}
