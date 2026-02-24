import Link from "next/link";
import { Navbar, Footer } from "@/components/layout";
import type { ToolCardData, PricingModel } from "@/types";

// ============================================
// PricingBadge
// ============================================

const PRICING_STYLES: Record<string, string> = {
    FREE: "bg-success/10 text-success",
    FREEMIUM: "bg-primary/10 text-primary",
    PAID: "bg-warning/10 text-warning",
    OPEN_SOURCE: "bg-accent/10 text-accent",
};

export function PricingBadge({ model }: { model: PricingModel | string }) {
    return (
        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${PRICING_STYLES[model] || "bg-muted/10 text-muted"}`}>
            {model}
        </span>
    );
}

// ============================================
// ToolCard
// ============================================

export function ToolCard({
    tool,
    highlightCategory,
}: {
    tool: ToolCardData;
    highlightCategory?: string;
}) {
    return (
        <Link
            href={`/tools/${tool.slug}`}
            className="group bg-card border border-border rounded-xl p-6 hover:border-primary/40 hover:bg-card-hover transition-all duration-200"
        >
            <div className="flex items-start justify-between mb-4">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold text-sm">
                    {tool.name.charAt(0)}
                </div>
                <PricingBadge model={tool.pricingModel} />
            </div>

            <h3 className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors mb-1">
                {tool.name}
            </h3>
            <p className="text-xs text-muted-foreground line-clamp-2">
                {tool.shortDescription}
            </p>

            <div className="flex flex-wrap gap-1.5 mt-4">
                {tool.categories.map((c) => (
                    <span
                        key={c.id}
                        className={`text-xs px-2 py-0.5 rounded border text-muted-foreground ${highlightCategory && c.slug === highlightCategory
                                ? "bg-primary/10 border-primary/30 text-primary"
                                : "bg-background border-border"
                            }`}
                    >
                        {c.name}
                    </span>
                ))}
            </div>
        </Link>
    );
}

// ============================================
// Breadcrumb
// ============================================

type BreadcrumbItem = {
    label: string;
    href?: string;
};

export function Breadcrumb({ items }: { items: BreadcrumbItem[] }) {
    return (
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-8">
            {items.map((item, i) => (
                <span key={i} className="flex items-center gap-2">
                    {i > 0 && <span>/</span>}
                    {item.href ? (
                        <Link href={item.href} className="hover:text-foreground transition-colors">
                            {item.label}
                        </Link>
                    ) : (
                        <span className="text-foreground">{item.label}</span>
                    )}
                </span>
            ))}
        </div>
    );
}

// ============================================
// PageLayout
// ============================================

export function PageLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="min-h-screen">
            <Navbar />
            {children}
            <Footer />
        </div>
    );
}
