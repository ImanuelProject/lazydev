import Link from "next/link";
import { notFound } from "next/navigation";
import { PageLayout, Breadcrumb, PricingBadge } from "@/components/ui";
import { getComparisonBySlug } from "@/features/comparisons/services";
import type { Metadata } from "next";
import type { ComparisonWithTools, FeatureRow, ProsAndCons } from "@/types";

interface Props {
    params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params;
    const comparison = await getComparisonBySlug(slug) as ComparisonWithTools | null;
    if (!comparison) return { title: "Komparasi tidak ditemukan" };
    return {
        title: `${comparison.toolA.name} vs ${comparison.toolB.name} — Perbandingan | LazyDev`,
        description: comparison.summaryText.slice(0, 160),
    };
}

export default async function ComparePage({ params }: Props) {
    const { slug } = await params;
    const comparison = await getComparisonBySlug(slug) as ComparisonWithTools | null;

    if (!comparison) notFound();

    const { toolA, toolB } = comparison;
    const features = (comparison.featureComparison || []) as unknown as FeatureRow[];

    return (
        <PageLayout>
            <div className="pt-24 pb-16 px-6">
                <div className="max-w-5xl mx-auto">
                    <Breadcrumb items={[
                        { label: "Beranda", href: "/" },
                        { label: "Komparasi" },
                    ]} />

                    {/* Header */}
                    <div className="text-center mb-12">
                        <h1 className="text-3xl font-bold text-foreground mb-2">
                            <Link href={`/tools/${toolA.slug}`} className="hover:text-primary transition-colors">{toolA.name}</Link>
                            {" "}
                            <span className="text-muted">vs</span>
                            {" "}
                            <Link href={`/tools/${toolB.slug}`} className="hover:text-primary transition-colors">{toolB.name}</Link>
                        </h1>
                        <p className="text-muted-foreground max-w-2xl mx-auto">{comparison.summaryText}</p>
                    </div>

                    {/* Overview Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
                        <ToolOverviewCard tool={toolA} />
                        <ToolOverviewCard tool={toolB} />
                    </div>

                    {/* Feature Comparison Table */}
                    {features.length > 0 && (
                        <div className="bg-card border border-border rounded-2xl overflow-hidden mb-10">
                            <div className="px-6 py-4 border-b border-border">
                                <h2 className="text-lg font-bold text-foreground">Perbandingan Fitur</h2>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[720px]">
                                <thead>
                                    <tr className="border-b border-border">
                                        <th className="text-left text-xs font-medium text-muted-foreground px-6 py-3 uppercase tracking-wider">Fitur</th>
                                        <th className="text-center text-xs font-medium text-primary px-6 py-3 uppercase tracking-wider">{toolA.name}</th>
                                        <th className="text-center text-xs font-medium text-accent px-6 py-3 uppercase tracking-wider">{toolB.name}</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {features.map((row, i) => (
                                        <tr key={i} className="border-b border-border/50 hover:bg-card-hover transition-colors">
                                            <td className="px-6 py-4 text-sm text-foreground font-medium">{row.feature}</td>
                                            <td className="px-6 py-4 text-sm text-center text-muted-foreground">{row.toolA}</td>
                                            <td className="px-6 py-4 text-sm text-center text-muted-foreground">{row.toolB}</td>
                                        </tr>
                                    ))}
                                </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* Pros & Cons Side by Side */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
                        <ProsConsCard name={toolA.name} data={toolA.prosAndCons as ProsAndCons | null} />
                        <ProsConsCard name={toolB.name} data={toolB.prosAndCons as ProsAndCons | null} />
                    </div>

                    {/* Verdict */}
                    {comparison.verdict && (
                        <div className="bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/20 rounded-2xl p-8">
                            <h2 className="text-lg font-bold text-foreground mb-3 flex items-center gap-2">
                                <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                Verdict
                            </h2>
                            <p className="text-muted-foreground leading-relaxed">{comparison.verdict}</p>
                        </div>
                    )}
                </div>
            </div>
        </PageLayout>
    );
}

// ============================================
// Sub-components (page-specific)
// ============================================

function ToolOverviewCard({ tool }: { tool: ComparisonWithTools["toolA"] }) {
    return (
        <Link href={`/tools/${tool.slug}`}
            className="bg-card border border-border rounded-2xl p-6 hover:border-primary/40 transition-colors group">
            <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold">
                    {tool.name.charAt(0)}
                </div>
                <div>
                    <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">{tool.name}</h3>
                    <PricingBadge model={tool.pricingModel} />
                </div>
            </div>
            <p className="text-sm text-muted-foreground line-clamp-2">{tool.shortDescription}</p>
        </Link>
    );
}

function ProsConsCard({ name, data }: { name: string; data: ProsAndCons | null }) {
    if (!data || (!data.pros?.length && !data.cons?.length)) return null;

    return (
        <div className="bg-card border border-border rounded-2xl p-6">
            <h3 className="font-semibold text-foreground mb-4">{name}</h3>
            {data.pros && data.pros.length > 0 && (
                <div className="mb-4">
                    <p className="text-xs font-bold text-success mb-2">Kelebihan</p>
                    <ul className="space-y-1.5">
                        {data.pros.map((p, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                                <span className="w-1.5 h-1.5 bg-success rounded-full mt-1.5 shrink-0" />
                                {p}
                            </li>
                        ))}
                    </ul>
                </div>
            )}
            {data.cons && data.cons.length > 0 && (
                <div>
                    <p className="text-xs font-bold text-danger mb-2">Kekurangan</p>
                    <ul className="space-y-1.5">
                        {data.cons.map((c, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                                <span className="w-1.5 h-1.5 bg-danger rounded-full mt-1.5 shrink-0" />
                                {c}
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}
