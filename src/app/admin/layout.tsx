import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { AdminSidebar } from "./components";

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
        <div className="flex min-h-screen">
            <AdminSidebar userName={session.user.name || "Admin"} userEmail={session.user.email || ""} />
            <main className="flex-1 ml-64 p-8">
                {children}
            </main>
        </div>
    );
}
