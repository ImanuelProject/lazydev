import { notFound } from "next/navigation";
import { PageLayout, ToolCard, Breadcrumb } from "@/components/ui";
import { getCategoryBySlug } from "@/features/categories/services";
import type { Metadata } from "next";
import type { ToolCardData } from "@/types";

interface Props {
    params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params;
    const category = await getCategoryBySlug(slug);
    if (!category) return { title: "Kategori tidak ditemukan" };
    return {
        title: `${category.name} — Tools Otomatisasi | LazyDev`,
        description: category.description || `Daftar tools otomatisasi kategori ${category.name}`,
    };
}

export default async function CategoryPage({ params }: Props) {
    const { slug } = await params;
    const category = await getCategoryBySlug(slug);

    if (!category) notFound();

    const tools = category.tools as ToolCardData[];

    return (
        <PageLayout>
            <div className="pt-24 pb-16 px-6">
                <div className="max-w-7xl mx-auto">
                    <Breadcrumb items={[
                        { label: "Beranda", href: "/" },
                        { label: "Kategori", href: "/#categories" },
                        { label: category.name },
                    ]} />

                    {/* Header */}
                    <div className="mb-10">
                        <h1 className="text-3xl font-bold text-foreground">{category.name}</h1>
                        {category.description && (
                            <p className="text-muted-foreground mt-2 max-w-2xl">{category.description}</p>
                        )}
                        <p className="text-sm text-muted mt-2">
                            {tools.length} tool{tools.length !== 1 ? "s" : ""} dalam kategori ini
                        </p>
                    </div>

                    {/* Tools Grid */}
                    {tools.length === 0 ? (
                        <div className="bg-card border border-border rounded-2xl p-16 text-center">
                            <p className="text-muted-foreground">Belum ada tools dalam kategori ini.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                            {tools.map((tool) => (
                                <ToolCard key={tool.id} tool={tool} highlightCategory={slug} />
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </PageLayout>
    );
}
