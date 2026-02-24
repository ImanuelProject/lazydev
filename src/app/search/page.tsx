import Link from "next/link";
import { PageLayout, ToolCard } from "@/components/ui";
import { getTools } from "@/features/tools/services";
import type { ToolCardData } from "@/types";

interface Props {
    searchParams: Promise<{ q?: string }>;
}

export default async function SearchPage({ searchParams }: Props) {
    const { q } = await searchParams;
    const query = q || "";

    const result = query
        ? await getTools({ search: query, page: 1, limit: 20, sort: "latest" })
        : { data: [], meta: { total: 0, page: 1, limit: 20, totalPages: 0 } };

    const tools = result.data as ToolCardData[];
    const total = result.meta.total;

    return (
        <PageLayout>
            <div className="pt-24 pb-16 px-6">
                <div className="max-w-7xl mx-auto">
                    <div className="mb-10">
                        <h1 className="text-2xl font-bold text-foreground">
                            {query ? (
                                <>Hasil pencarian: <span className="text-primary">&quot;{query}&quot;</span></>
                            ) : (
                                "Pencarian"
                            )}
                        </h1>
                        {query && (
                            <p className="text-muted-foreground mt-1">
                                Ditemukan {total} tool{total !== 1 ? "s" : ""}
                            </p>
                        )}
                    </div>

                    {tools.length === 0 ? (
                        <div className="bg-card border border-border rounded-2xl p-16 text-center">
                            <p className="text-muted-foreground mb-4">
                                {query ? `Tidak ada tools yang cocok dengan "${query}"` : "Masukkan kata kunci untuk mencari"}
                            </p>
                            <Link href="/" className="text-sm text-primary hover:text-primary-hover transition-colors">
                                ← Kembali ke Beranda
                            </Link>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                            {tools.map((tool) => (
                                <ToolCard key={tool.id} tool={tool} />
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </PageLayout>
    );
}
