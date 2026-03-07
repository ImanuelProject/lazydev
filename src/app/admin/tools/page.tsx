"use client";

import { useState, useEffect, useCallback } from "react";

interface Tool {
    id: string;
    name: string;
    slug: string;
    shortDescription: string;
    fullDescription?: string;
    websiteUrl?: string;
    githubUrl?: string | null;
    pricingModel: string;
    logoUrl?: string | null;
    tags?: string[];
    categories: { id: string; name: string }[];
    createdAt: string;
}

interface Category {
    id: string;
    name: string;
    slug: string;
}

const PRICING_OPTIONS = ["FREE", "FREEMIUM", "PAID", "OPEN_SOURCE"];

export default function AdminToolsPage() {
    const [tools, setTools] = useState<Tool[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingTool, setEditingTool] = useState<Tool | null>(null);
    const [loadingDetail, setLoadingDetail] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    // Form state
    const [form, setForm] = useState({
        name: "",
        slug: "",
        shortDescription: "",
        fullDescription: "",
        websiteUrl: "",
        githubUrl: "",
        pricingModel: "FREE",
        logoUrl: "",
        tags: "",
        categoryIds: [] as string[],
    });

    const fetchTools = useCallback(async () => {
        const res = await fetch("/api/tools?limit=50");
        const json = await res.json();
        setTools(json.data || []);
        setLoading(false);
    }, []);

    const fetchCategories = useCallback(async () => {
        const res = await fetch("/api/categories");
        const json = await res.json();
        setCategories(json.data || []);
    }, []);

    useEffect(() => {
        fetchTools();
        fetchCategories();
    }, [fetchTools, fetchCategories]);

    function resetForm() {
        setForm({
            name: "", slug: "", shortDescription: "", fullDescription: "",
            websiteUrl: "", githubUrl: "", pricingModel: "FREE", logoUrl: "",
            tags: "", categoryIds: [],
        });
        setEditingTool(null);
        setError("");
    }

    function openCreate() {
        resetForm();
        setShowForm(true);
    }

    async function openEdit(tool: Tool) {
        setShowForm(true);
        setLoadingDetail(true);
        setError("");

        try {
            const res = await fetch(`/api/tools/${tool.slug}`);
            const json = await res.json();
            const detail = json.data as Tool;

            setEditingTool(detail);
            setForm({
                name: detail.name,
                slug: detail.slug,
                shortDescription: detail.shortDescription,
                fullDescription: detail.fullDescription || "",
                websiteUrl: detail.websiteUrl || "",
                githubUrl: detail.githubUrl || "",
                pricingModel: detail.pricingModel,
                logoUrl: detail.logoUrl || "",
                tags: detail.tags?.join(", ") || "",
                categoryIds: detail.categories.map((c) => c.id),
            });
        } catch {
            setError("Gagal mengambil detail tool");
        } finally {
            setLoadingDetail(false);
        }
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setSaving(true);
        setError("");

        const body = {
            ...form,
            tags: form.tags ? form.tags.split(",").map((t) => t.trim()) : [],
        };

        try {
            const url = editingTool
                ? `/api/admin/tools/${editingTool.id}`
                : "/api/admin/tools";
            const method = editingTool ? "PUT" : "POST";

            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
            });

            if (!res.ok) {
                const json = await res.json();
                setError(json.error?.message || "Gagal menyimpan");
                return;
            }

            setShowForm(false);
            resetForm();
            fetchTools();
        } catch {
            setError("Terjadi kesalahan");
        } finally {
            setSaving(false);
        }
    }

    async function handleDelete(id: string, name: string) {
        if (!confirm(`Hapus tool "${name}"?`)) return;

        const res = await fetch(`/api/admin/tools/${id}`, { method: "DELETE" });
        if (res.ok) {
            fetchTools();
        }
    }

    function toggleCategory(id: string) {
        setForm((prev) => ({
            ...prev,
            categoryIds: prev.categoryIds.includes(id)
                ? prev.categoryIds.filter((c) => c !== id)
                : [...prev.categoryIds, id],
        }));
    }

    const pricingBadge = (model: string) => {
        const colors: Record<string, string> = {
            FREE: "bg-success/10 text-success",
            FREEMIUM: "bg-primary/10 text-primary",
            PAID: "bg-warning/10 text-warning",
            OPEN_SOURCE: "bg-accent/10 text-accent",
        };
        return colors[model] || "bg-muted/10 text-muted";
    };

    return (
        <div>
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-foreground">Tools</h1>
                    <p className="text-muted-foreground mt-1">Kelola daftar tools otomatisasi</p>
                </div>
                <button
                    onClick={openCreate}
                    className="px-4 py-2.5 bg-primary hover:bg-primary-hover text-white rounded-lg text-sm font-medium transition-colors cursor-pointer"
                >
                    + Tambah Tool
                </button>
            </div>

            {/* Table */}
            <div className="bg-card border border-border rounded-xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[720px]">
                    <thead>
                        <tr className="border-b border-border">
                            <th className="text-left text-xs font-medium text-muted-foreground px-6 py-4 uppercase tracking-wider">Nama</th>
                            <th className="text-left text-xs font-medium text-muted-foreground px-6 py-4 uppercase tracking-wider">Kategori</th>
                            <th className="text-left text-xs font-medium text-muted-foreground px-6 py-4 uppercase tracking-wider">Pricing</th>
                            <th className="text-right text-xs font-medium text-muted-foreground px-6 py-4 uppercase tracking-wider">Aksi</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan={4} className="text-center py-12 text-muted-foreground">Memuat...</td>
                            </tr>
                        ) : tools.length === 0 ? (
                            <tr>
                                <td colSpan={4} className="text-center py-12 text-muted-foreground">Belum ada tools</td>
                            </tr>
                        ) : (
                            tools.map((tool) => (
                                <tr key={tool.id} className="border-b border-border/50 hover:bg-card-hover transition-colors">
                                    <td className="px-6 py-4">
                                        <p className="text-sm font-medium text-foreground">{tool.name}</p>
                                        <p className="text-xs text-muted mt-0.5 truncate max-w-xs">{tool.shortDescription}</p>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex flex-wrap gap-1">
                                            {tool.categories.map((c) => (
                                                <span key={c.id} className="text-xs bg-card px-2 py-0.5 rounded border border-border text-muted-foreground">
                                                    {c.name}
                                                </span>
                                            ))}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${pricingBadge(tool.pricingModel)}`}>
                                            {tool.pricingModel}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button onClick={() => openEdit(tool)} className="text-sm text-primary hover:text-primary-hover mr-3 cursor-pointer">Edit</button>
                                        <button onClick={() => handleDelete(tool.id, tool.name)} className="text-sm text-danger hover:text-danger-hover cursor-pointer">Hapus</button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                    </table>
                </div>
            </div>

            {/* Modal Form */}
            {showForm && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-card border border-border rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
                            <h2 className="text-lg font-bold text-foreground">{editingTool ? "Edit Tool" : "Tambah Tool Baru"}</h2>
                            <button onClick={() => { setShowForm(false); resetForm(); }} className="text-muted hover:text-foreground cursor-pointer">✕</button>
                        </div>

                        {loadingDetail ? (
                            <div className="p-6 text-sm text-muted-foreground">Memuat detail tool...</div>
                        ) : (
                            <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            {error && (
                                <div className="bg-danger/10 border border-danger/30 text-danger rounded-lg px-4 py-3 text-sm">{error}</div>
                            )}

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-muted-foreground mb-1.5">Nama</label>
                                    <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required
                                        className="w-full px-3 py-2.5 bg-input border border-input-border rounded-lg text-foreground text-sm focus:outline-none focus:border-input-focus" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-muted-foreground mb-1.5">Slug</label>
                                    <input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} required
                                        className="w-full px-3 py-2.5 bg-input border border-input-border rounded-lg text-foreground text-sm focus:outline-none focus:border-input-focus" />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-muted-foreground mb-1.5">Deskripsi Singkat</label>
                                <input value={form.shortDescription} onChange={(e) => setForm({ ...form, shortDescription: e.target.value })} required
                                    className="w-full px-3 py-2.5 bg-input border border-input-border rounded-lg text-foreground text-sm focus:outline-none focus:border-input-focus" />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-muted-foreground mb-1.5">Deskripsi Lengkap</label>
                                <textarea value={form.fullDescription} onChange={(e) => setForm({ ...form, fullDescription: e.target.value })} required rows={3}
                                    className="w-full px-3 py-2.5 bg-input border border-input-border rounded-lg text-foreground text-sm focus:outline-none focus:border-input-focus resize-none" />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-muted-foreground mb-1.5">Website URL</label>
                                    <input value={form.websiteUrl} onChange={(e) => setForm({ ...form, websiteUrl: e.target.value })} required type="url"
                                        className="w-full px-3 py-2.5 bg-input border border-input-border rounded-lg text-foreground text-sm focus:outline-none focus:border-input-focus" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-muted-foreground mb-1.5">GitHub URL</label>
                                    <input value={form.githubUrl} onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
                                        className="w-full px-3 py-2.5 bg-input border border-input-border rounded-lg text-foreground text-sm focus:outline-none focus:border-input-focus" />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-muted-foreground mb-1.5">Pricing Model</label>
                                    <select value={form.pricingModel} onChange={(e) => setForm({ ...form, pricingModel: e.target.value })}
                                        className="w-full px-3 py-2.5 bg-input border border-input-border rounded-lg text-foreground text-sm focus:outline-none focus:border-input-focus">
                                        {PRICING_OPTIONS.map((p) => <option key={p} value={p}>{p}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-muted-foreground mb-1.5">Tags (comma-separated)</label>
                                    <input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="ci-cd, testing"
                                        className="w-full px-3 py-2.5 bg-input border border-input-border rounded-lg text-foreground text-sm focus:outline-none focus:border-input-focus" />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-muted-foreground mb-1.5">Logo URL</label>
                                <input value={form.logoUrl} onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
                                    className="w-full px-3 py-2.5 bg-input border border-input-border rounded-lg text-foreground text-sm focus:outline-none focus:border-input-focus" />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-muted-foreground mb-2">Kategori</label>
                                <div className="flex flex-wrap gap-2">
                                    {categories.map((cat) => (
                                        <button key={cat.id} type="button" onClick={() => toggleCategory(cat.id)}
                                            className={`px-3 py-1.5 rounded-lg text-sm border transition-colors cursor-pointer ${form.categoryIds.includes(cat.id)
                                                    ? "bg-primary/10 border-primary text-primary"
                                                    : "bg-input border-input-border text-muted-foreground hover:border-border-light"
                                                }`}>
                                            {cat.name}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="flex justify-end gap-3 pt-4 border-t border-border">
                                <button type="button" onClick={() => { setShowForm(false); resetForm(); }}
                                    className="px-4 py-2.5 border border-border rounded-lg text-sm text-muted-foreground hover:bg-card-hover cursor-pointer">
                                    Batal
                                </button>
                                <button type="submit" disabled={saving}
                                    className="px-4 py-2.5 bg-primary hover:bg-primary-hover text-white rounded-lg text-sm font-medium disabled:opacity-50 cursor-pointer">
                                    {saving ? "Menyimpan..." : editingTool ? "Update" : "Simpan"}
                                </button>
                            </div>
                            </form>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
