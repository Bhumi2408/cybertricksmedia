import { redirect } from "next/navigation";
import { getAdmin } from "@/server/auth";
import AdminShell from "../_components/AdminShell";

export const dynamic = "force-dynamic";

/* Every admin page needs a login */
export default async function PanelLayout({ children }) {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return <AdminShell user={admin.u}>{children}</AdminShell>;
}
