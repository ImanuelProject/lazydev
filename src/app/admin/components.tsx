"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { useState } from "react";

const navItems = [
    {
        label: "Dashboard",
        href: "/admin",
        icon: (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                    d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
        ),
    },
    {
        label: "Tools",
        href: "/admin/tools",
        icon: (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                    d="M11.42 15.17l-5.1-5.1m0 0L3.5 12.9a2.25 2.25 0 003.18 3.18l2.82-2.82m0 0L15.17 7.75M14.5 2.5l2 2m2-2l-2 2m2 2l-2 2m-2-2l2-2M3.5 21.5l2-2m-2 2l2-2m-2-2l2-2m2 2l-2 2" />
            </svg>
        ),
    },
    {
        label: "Categories",
        href: "/admin/categories",
        icon: (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                    d="M2.25 7.125C2.25 6.504 2.754 6 3.375 6h6c.621 0 1.125.504 1.125 1.125v3.75c0 .621-.504 1.125-1.125 1.125h-6A1.125 1.125 0 012.25 10.875v-3.75zM14.25 8.625c0-.621.504-1.125 1.125-1.125h5.25c.621 0 1.125.504 1.125 1.125v8.25c0 .621-.504 1.125-1.125 1.125h-5.25a1.125 1.125 0 01-1.125-1.125v-8.25zM3.75 16.125c0-.621.504-1.125 1.125-1.125h5.25c.621 0 1.125.504 1.125 1.125v2.25c0 .621-.504 1.125-1.125 1.125h-5.25a1.125 1.125 0 01-1.125-1.125v-2.25z" />
            </svg>
        ),
    },
    {
        label: "Comparisons",
        href: "/admin/comparisons",
        icon: (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                    d="M7.5 21L3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5" />
            </svg>
        ),
    },
];

export function AdminSidebar({
    userName,
    userEmail,
    isOpen,
    onClose,
}: {
    userName: string;
    userEmail: string;
    isOpen?: boolean;
    onClose?: () => void;
}) {
    const pathname = usePathname();

    return (
        <>
            {/* Overlay (mobile) */}
            <div
                className={`fixed inset-0 bg-black/60 z-30 md:hidden ${isOpen ? "block" : "hidden"}`}
                onClick={onClose}
            />
            <aside
                className={`fixed top-0 left-0 h-screen w-64 bg-sidebar border-r border-border flex flex-col z-40
                transform transition-transform duration-200 md:translate-x-0 ${isOpen ? "translate-x-0" : "-translate-x-full"} md:static md:block`}
            >
            {/* Logo */}
            <div className="px-6 py-5 border-b border-border">
                <Link href="/" className="flex items-center gap-2">
                    <span className="text-xl font-bold">
                        <span className="text-primary">Lazy</span>
                        <span className="text-foreground">Dev</span>
                    </span>
                    <span className="text-xs text-muted bg-primary/10 px-2 py-0.5 rounded-full">Admin</span>
                </Link>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-3 py-4 space-y-1">
                {navItems.map((item) => {
                    const isActive =
                        item.href === "/admin"
                            ? pathname === "/admin"
                            : pathname.startsWith(item.href);

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150 ${isActive
                                ? "bg-primary/10 text-primary"
                                : "text-muted-foreground hover:bg-sidebar-hover hover:text-foreground"
                                }`}
                            onClick={onClose}
                        >
                            {item.icon}
                            {item.label}
                        </Link>
                    );
                })}
            </nav>

            {/* User info + Logout */}
            <div className="px-3 py-4 border-t border-border">
                <div className="flex items-center gap-3 px-3 py-2 mb-2">
                    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary text-sm font-bold">
                        {userName.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">{userName}</p>
                        <p className="text-xs text-muted truncate">{userEmail}</p>
                    </div>
                </div>
                <button
                    onClick={() => signOut({ callbackUrl: "/login" })}
                    className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium
            text-muted-foreground hover:bg-danger/10 hover:text-danger transition-colors duration-150 cursor-pointer"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                            d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
                    </svg>
                    Logout
                </button>
            </div>
            </aside>
        </>
    );
}

export function AdminShell({
    userName,
    userEmail,
    children,
}: {
    userName: string;
    userEmail: string;
    children: React.ReactNode;
}) {
    const [open, setOpen] = useState(false);

    return (
        <div className="flex min-h-screen">
            <AdminSidebar
                userName={userName}
                userEmail={userEmail}
                isOpen={open}
                onClose={() => setOpen(false)}
            />

            <div className="flex-1 md:ml-64">
                {/* Mobile top bar */}
                <div className="md:hidden sticky top-0 z-20 bg-background/90 backdrop-blur border-b border-border px-4 h-14 flex items-center gap-3">
                    <button
                        className="p-2 rounded-lg bg-input border border-input-border text-foreground"
                        onClick={() => setOpen(true)}
                        aria-label="Open menu"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                        </svg>
                    </button>
                    <span className="text-sm font-semibold">Admin Panel</span>
                </div>

                <main className="p-4 md:p-8">
                    {children}
                </main>
            </div>
        </div>
    );
}
