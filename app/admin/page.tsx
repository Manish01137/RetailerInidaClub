import { isAuthed } from "@/lib/auth";
import AdminLogin from "@/components/AdminLogin";
import AdminDashboard from "@/components/AdminDashboard";

export const dynamic = "force-dynamic";

export default function AdminPage() {
  if (!isAuthed()) {
    return <AdminLogin />;
  }
  return <AdminDashboard />;
}
