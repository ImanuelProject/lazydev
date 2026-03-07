import Link from "next/link";
import { notFound } from "next/navigation";
import { PageLayout, Breadcrumb, PricingBadge } from "@/components/ui";
import { getToolBySlug } from "@/features/tools/services";
import type { Metadata } from "next";
import type { ProsAndCons, ToolWithAll } from "@/types";

interface Props {
    params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params;
    const tool = await getToolBySlug(slug);
    if (!tool) return { title: "Tool tidak ditemukan" };
    return {
        title: `${tool.name} — Review & Perbandingan | LazyDev`,
        description: tool.shortDescription,
    };
}

export default async function ToolDetailPage({ params }: Props) {
    const { slug } = await params;
    const tool = await getToolBySlug(slug) as ToolWithAll | null;

    if (!tool) notFound();

    const prosAndCons = tool.prosAndCons as ProsAndCons | null;

    const comparisons = [
        ...tool.comparisonsAsA.map((c) => ({
            slug: c.slug,
            otherTool: c.toolB.name,
        })),
        ...tool.comparisonsAsB.map((c) => ({
            slug: c.slug,
            otherTool: c.toolA.name,
        })),
    ];

    return (
        <PageLayout>
            <div className="pt-24 pb-16 px-6">
                <div className="max-w-4xl mx-auto">
                    <Breadcrumb items={[
                        { label: "Beranda", href: "/" },
                        { label: tool.name },
                    ]} />

                    {/* Header */}
                    <div className="bg-card border border-border rounded-2xl p-8 mb-6">
                        <div className="flex flex-col sm:flex-row items-start gap-5">
                            <div className="w-16 h-16 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-bold text-2xl shrink-0">
                                {tool.name.charAt(0)}
                            </div>
                            <div className="flex-1">
                                <div className="flex items-center gap-3 mb-2">
                                    <h1 className="text-2xl font-bold text-foreground">{tool.name}</h1>
                                    <PricingBadge model={tool.pricingModel} />
                                </div>
                                <p className="text-muted-foreground">{tool.shortDescription}</p>
                                <div className="flex flex-wrap gap-2 mt-4">
                                    {tool.categories.map((c) => (
                                        <Link key={c.id} href={`/categories/${c.slug}`}
                                            className="text-xs bg-primary/10 text-primary px-2.5 py-1 rounded-full hover:bg-primary/20 transition-colors">
                                            {c.name}
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Description */}
                    <div className="bg-card border border-border rounded-2xl p-8 mb-6">
                        <h2 className="text-lg font-bold text-foreground mb-4">Deskripsi</h2>
                        <div className="text-muted-foreground leading-relaxed whitespace-pre-line">
                            {tool.fullDescription}
                        </div>
                    </div>

                    {/* Pros & Cons */}
                    {prosAndCons && (prosAndCons.pros?.length || prosAndCons.cons?.length) ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                            {prosAndCons.pros && prosAndCons.pros.length > 0 && (
                                <div className="bg-card border border-border rounded-2xl p-6">
                                    <h3 className="text-sm font-bold text-success flex items-center gap-2 mb-4">
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                        </svg>
                                        Kelebihan
                                    </h3>
                                    <ul className="space-y-2.5">
                                        {prosAndCons.pros.map((pro, i) => (
                                            <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                                                <span className="w-1.5 h-1.5 bg-success rounded-full mt-1.5 shrink-0" />
                                                {pro}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                            {prosAndCons.cons && prosAndCons.cons.length > 0 && (
                                <div className="bg-card border border-border rounded-2xl p-6">
                                    <h3 className="text-sm font-bold text-danger flex items-center gap-2 mb-4">
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                        Kekurangan
                                    </h3>
                                    <ul className="space-y-2.5">
                                        {prosAndCons.cons.map((con, i) => (
                                            <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                                                <span className="w-1.5 h-1.5 bg-danger rounded-full mt-1.5 shrink-0" />
                                                {con}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>
                    ) : null}

                    {/* Info Links */}
                    <div className="bg-card border border-border rounded-2xl p-8 mb-6">
                        <h2 className="text-lg font-bold text-foreground mb-4">Info</h2>
                        <div className="space-y-3">
                            <div className="flex items-center gap-3">
                                <span className="text-sm text-muted-foreground w-20">Website</span>
                                <a href={tool.websiteUrl} target="_blank" rel="noopener noreferrer"
                                    className="text-sm text-primary hover:text-primary-hover transition-colors">
                                    {tool.websiteUrl} ↗
                                </a>
                            </div>
                            {tool.githubUrl && (
                                <div className="flex items-center gap-3">
                                    <span className="text-sm text-muted-foreground w-20">GitHub</span>
                                    <a href={tool.githubUrl} target="_blank" rel="noopener noreferrer"
                                        className="text-sm text-primary hover:text-primary-hover transition-colors">
                                        {tool.githubUrl} ↗
                                    </a>
                                </div>
                            )}
                            {tool.tags.length > 0 && (
                                <div className="flex items-center gap-3">
                                    <span className="text-sm text-muted-foreground w-20">Tags</span>
                                    <div className="flex flex-wrap gap-1.5">
                                        {tool.tags.map((tag) => (
                                            <span key={tag} className="text-xs bg-input px-2 py-0.5 rounded border border-input-border text-muted-foreground">
                                                {tag}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Comparisons */}
                    {comparisons.length > 0 && (
                        <div className="bg-card border border-border rounded-2xl p-8">
                            <h2 className="text-lg font-bold text-foreground mb-4">Bandingkan</h2>
                            <div className="space-y-3">
                                {comparisons.map((comp) => (
                                    <Link
                                        key={comp.slug}
                                        href={`/compare/${comp.slug}`}
                                        className="flex items-center justify-between p-4 bg-input rounded-xl hover:bg-card-hover border border-transparent hover:border-border transition-all group"
                                    >
                                        <span className="text-sm text-foreground">
                                            {tool.name} <span className="text-muted">vs</span> {comp.otherTool}
                                        </span>
                                        <span className="text-xs text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                                            Lihat perbandingan →
                                        </span>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </PageLayout>
    );
}
