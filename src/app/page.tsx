import Link from "next/link";
import { SearchBar } from "@/components/search-bar";
import { PageLayout, ToolCard } from "@/components/ui";
import { getTools } from "@/features/tools/services";
import { getCategories } from "@/features/categories/services";
import type { ToolCardData, CategoryWithCount } from "@/types";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [toolsResult, categories] = await Promise.all([
    getTools({ page: 1, limit: 8, sort: "latest" }),
    getCategories(),
  ]);

  const tools = toolsResult.data as ToolCardData[];
  const cats = categories as CategoryWithCount[];

  return (
    <PageLayout>
      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6 relative overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-background to-background" />
          <div className="absolute top-20 left-1/3 w-[500px] h-[500px] bg-primary/8 rounded-full blur-3xl" />
          <div className="absolute top-40 right-1/4 w-[400px] h-[400px] bg-accent/5 rounded-full blur-3xl" />
        </div>

        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 border border-primary/20 rounded-full text-primary text-sm mb-6">
            <span className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse" />
            Direktori Tools Otomatisasi #1
          </div>

          <h1 className="text-4xl md:text-6xl font-bold text-foreground leading-tight mb-6">
            Temukan Tools Terbaik,{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">
              Hemat Waktu Riset
            </span>
          </h1>

          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-10">
            Platform terkurasi untuk menemukan, membandingkan, dan memilih tools otomatisasi
            yang paling cocok untuk tim dan arsitektur kamu.
          </p>

          <SearchBar />
        </div>
      </section>

      {/* Categories */}
      <section id="categories" className="py-16 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="mb-10">
            <h2 className="text-2xl font-bold text-foreground">Kategori</h2>
            <p className="text-muted-foreground mt-1">Jelajahi tools berdasarkan kategori</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {cats.map((cat) => (
              <Link
                key={cat.id}
                href={`/categories/${cat.slug}`}
                className="group bg-card border border-border rounded-xl p-5 hover:border-primary/40 hover:bg-card-hover transition-all duration-200"
              >
                <p className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">{cat.name}</p>
                <p className="text-xs text-muted mt-1">
                  {cat._count.tools} tools
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Tools Grid */}
      <section id="tools" className="py-16 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="mb-10">
            <h2 className="text-2xl font-bold text-foreground">Tools Terbaru</h2>
            <p className="text-muted-foreground mt-1">Tools otomatisasi yang baru ditambahkan</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {tools.map((tool) => (
              <ToolCard key={tool.id} tool={tool} />
            ))}
          </div>
        </div>
      </section>
    </PageLayout>
  );
}
