"use client";

import { useState, useEffect, useCallback } from "react";

interface Category {
    id: string;
    name: string;
    slug: string;
    description: string | null;
    _count: { tools: number };
    createdAt: string;
}

export default function AdminCategoriesPage() {
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingCategory, setEditingCategory] = useState<Category | null>(null);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const [form, setForm] = useState({
        name: "",
        slug: "",
        description: "",
    });

    const fetchCategories = useCallback(async () => {
        const res = await fetch("/api/categories");
        const json = await res.json();
        setCategories(json.data || []);
        setLoading(false);
    }, []);

    useEffect(() => {
        fetchCategories();
    }, [fetchCategories]);

    function resetForm() {
        setForm({ name: "", slug: "", description: "" });
        setEditingCategory(null);
        setError("");
    }

    function openCreate() {
        resetForm();
        setShowForm(true);
    }

    function openEdit(cat: Category) {
        setEditingCategory(cat);
        setForm({
            name: cat.name,
            slug: cat.slug,
            description: cat.description || "",
        });
        setShowForm(true);
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setSaving(true);
        setError("");

        try {
            const url = editingCategory
                ? `/api/admin/categories/${editingCategory.id}`
                : "/api/admin/categories";
            const method = editingCategory ? "PUT" : "POST";

            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(form),
            });

            if (!res.ok) {
                const json = await res.json();
                setError(json.error?.message || "Gagal menyimpan");
                return;
            }

            setShowForm(false);
            resetForm();
            fetchCategories();
        } catch {
            setError("Terjadi kesalahan");
        } finally {
            setSaving(false);
        }
    }

    async function handleDelete(id: string, name: string) {
        if (!confirm(`Hapus kategori "${name}"?`)) return;

        const res = await fetch(`/api/admin/categories/${id}`, { method: "DELETE" });
        if (res.ok) {
            fetchCategories();
        }
    }

    return (
        <div>
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-foreground">Categories</h1>
                    <p className="text-muted-foreground mt-1">Kelola kategori tools</p>
                </div>
                <button
                    onClick={openCreate}
                    className="px-4 py-2.5 bg-primary hover:bg-primary-hover text-white rounded-lg text-sm font-medium transition-colors cursor-pointer"
                >
                    + Tambah Kategori
                </button>
            </div>

            {/* Table */}
            <div className="bg-card border border-border rounded-xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[640px]">
                    <thead>
                        <tr className="border-b border-border">
                            <th className="text-left text-xs font-medium text-muted-foreground px-6 py-4 uppercase tracking-wider">Nama</th>
                            <th className="text-left text-xs font-medium text-muted-foreground px-6 py-4 uppercase tracking-wider">Slug</th>
                            <th className="text-left text-xs font-medium text-muted-foreground px-6 py-4 uppercase tracking-wider">Tools</th>
                            <th className="text-right text-xs font-medium text-muted-foreground px-6 py-4 uppercase tracking-wider">Aksi</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan={4} className="text-center py-12 text-muted-foreground">Memuat...</td>
                            </tr>
                        ) : categories.length === 0 ? (
                            <tr>
                                <td colSpan={4} className="text-center py-12 text-muted-foreground">Belum ada kategori</td>
                            </tr>
                        ) : (
                            categories.map((cat) => (
                                <tr key={cat.id} className="border-b border-border/50 hover:bg-card-hover transition-colors">
                                    <td className="px-6 py-4">
                                        <p className="text-sm font-medium text-foreground">{cat.name}</p>
                                        {cat.description && (
                                            <p className="text-xs text-muted mt-0.5 truncate max-w-sm">{cat.description}</p>
                                        )}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="text-sm text-muted-foreground font-mono">{cat.slug}</span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="text-sm text-accent font-medium">{cat._count.tools}</span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button onClick={() => openEdit(cat)} className="text-sm text-primary hover:text-primary-hover mr-3 cursor-pointer">Edit</button>
                                        <button onClick={() => handleDelete(cat.id, cat.name)} className="text-sm text-danger hover:text-danger-hover cursor-pointer">Hapus</button>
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
                    <div className="bg-card border border-border rounded-2xl w-full max-w-md">
                        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
                            <h2 className="text-lg font-bold text-foreground">{editingCategory ? "Edit Kategori" : "Tambah Kategori Baru"}</h2>
                            <button onClick={() => { setShowForm(false); resetForm(); }} className="text-muted hover:text-foreground cursor-pointer">✕</button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            {error && (
                                <div className="bg-danger/10 border border-danger/30 text-danger rounded-lg px-4 py-3 text-sm">{error}</div>
                            )}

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

                            <div>
                                <label className="block text-sm font-medium text-muted-foreground mb-1.5">Deskripsi</label>
                                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3}
                                    className="w-full px-3 py-2.5 bg-input border border-input-border rounded-lg text-foreground text-sm focus:outline-none focus:border-input-focus resize-none" />
                            </div>

                            <div className="flex justify-end gap-3 pt-4 border-t border-border">
                                <button type="button" onClick={() => { setShowForm(false); resetForm(); }}
                                    className="px-4 py-2.5 border border-border rounded-lg text-sm text-muted-foreground hover:bg-card-hover cursor-pointer">
                                    Batal
                                </button>
                                <button type="submit" disabled={saving}
                                    className="px-4 py-2.5 bg-primary hover:bg-primary-hover text-white rounded-lg text-sm font-medium disabled:opacity-50 cursor-pointer">
                                    {saving ? "Menyimpan..." : editingCategory ? "Update" : "Simpan"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
