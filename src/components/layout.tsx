import Link from "next/link";

export function Navbar() {
    return (
        <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border">
            <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
                <Link href="/" className="flex items-center gap-2">
                    <span className="text-xl font-bold">
                        <span className="text-primary">Lazy</span>
                        <span className="text-foreground">Dev</span>
                    </span>
                </Link>

                <div className="flex items-center gap-6">
                    <Link href="/" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                        Beranda
                    </Link>
                    <Link href="/#categories" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                        Kategori
                    </Link>
                    <Link href="/#tools" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                        Tools
                    </Link>
                    <Link
                        href="/login"
                        className="px-4 py-2 bg-primary/10 text-primary text-sm font-medium rounded-lg hover:bg-primary/20 transition-colors"
                    >
                        Login
                    </Link>
                </div>
            </div>
        </nav>
    );
}

export function Footer() {
    return (
        <footer className="border-t border-border bg-sidebar">
            <div className="max-w-7xl mx-auto px-6 py-12">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div>
                        <span className="text-xl font-bold">
                            <span className="text-primary">Lazy</span>
                            <span className="text-foreground">Dev</span>
                        </span>
                        <p className="text-muted-foreground text-sm mt-3 max-w-xs">
                            Platform terkurasi untuk menemukan dan membandingkan tools otomatisasi terbaik.
                        </p>
                    </div>
                    <div>
                        <h3 className="text-sm font-semibold text-foreground mb-3">Navigasi</h3>
                        <div className="flex flex-col gap-2">
                            <Link href="/" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Beranda</Link>
                            <Link href="/#categories" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Kategori</Link>
                            <Link href="/#tools" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Tools</Link>
                        </div>
                    </div>
                    <div>
                        <h3 className="text-sm font-semibold text-foreground mb-3">Info</h3>
                        <div className="flex flex-col gap-2">
                            <span className="text-sm text-muted-foreground">Dibangun dengan Next.js & Prisma</span>
                            <span className="text-sm text-muted-foreground">© 2026 LazyDev</span>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
}
