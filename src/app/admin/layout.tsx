import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { AdminShell } from "./components";

export default async function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const session = await auth();

    if (!session?.user) {
        redirect("/login");
    }

    const role = (session.user as unknown as { role: string }).role;
    if (role !== "ADMIN") {
        redirect("/");
    }

    return (
        <AdminShell userName={session.user.name || "Admin"} userEmail={session.user.email || ""}>
            {children}
        </AdminShell>
    );
}
