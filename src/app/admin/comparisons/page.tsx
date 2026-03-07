"use client";

import { useState, useEffect, useCallback } from "react";

interface Tool {
    id: string;
    name: string;
    slug: string;
}

interface FeatureRow {
    feature: string;
    toolA: string;
    toolB: string;
}

interface Comparison {
    id: string;
    slug: string;
    summaryText: string;
    verdict: string | null;
    featureComparison?: FeatureRow[] | null;
    toolA: Tool;
    toolB: Tool;
    createdAt: string;
}

export default function AdminComparisonsPage() {
    const [comparisons, setComparisons] = useState<Comparison[]>([]);
    const [tools, setTools] = useState<Tool[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingComp, setEditingComp] = useState<Comparison | null>(null);
    const [loadingDetail, setLoadingDetail] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const [form, setForm] = useState({
        slug: "",
        toolAId: "",
        toolBId: "",
        summaryText: "",
        verdict: "",
        featureComparison: [{ feature: "", toolA: "", toolB: "" }],
    });

    const fetchComparisons = useCallback(async () => {
        const res = await fetch("/api/comparisons");
        const json = await res.json();
        setComparisons(json.data || []);
        setLoading(false);
    }, []);

    const fetchTools = useCallback(async () => {
        const res = await fetch("/api/tools?limit=50");
        const json = await res.json();
        setTools(json.data || []);
    }, []);

    useEffect(() => {
        fetchComparisons();
        fetchTools();
    }, [fetchComparisons, fetchTools]);

    function resetForm() {
        setForm({
            slug: "", toolAId: "", toolBId: "", summaryText: "", verdict: "",
            featureComparison: [{ feature: "", toolA: "", toolB: "" }],
        });
        setEditingComp(null);
        setError("");
    }

    function openCreate() {
        resetForm();
        setShowForm(true);
    }

    async function openEdit(comp: Comparison) {
        setShowForm(true);
        setLoadingDetail(true);
        setError("");

        try {
            const res = await fetch(`/api/compare/${comp.slug}`);
            const json = await res.json();
            const detail = json.data as Comparison;

            setEditingComp(detail);
            setForm({
                slug: detail.slug,
                toolAId: detail.toolA.id,
                toolBId: detail.toolB.id,
                summaryText: detail.summaryText,
                verdict: detail.verdict || "",
                featureComparison: detail.featureComparison && detail.featureComparison.length > 0
                    ? detail.featureComparison
                    : [{ feature: "", toolA: "", toolB: "" }],
            });
        } catch {
            setError("Gagal mengambil detail komparasi");
        } finally {
            setLoadingDetail(false);
        }
    }

    function addFeatureRow() {
        setForm((prev) => ({
            ...prev,
            featureComparison: [...prev.featureComparison, { feature: "", toolA: "", toolB: "" }],
        }));
    }

    function removeFeatureRow(idx: number) {
        setForm((prev) => ({
            ...prev,
            featureComparison: prev.featureComparison.filter((_, i) => i !== idx),
        }));
    }

    function updateFeatureRow(idx: number, field: "feature" | "toolA" | "toolB", value: string) {
        setForm((prev) => ({
            ...prev,
            featureComparison: prev.featureComparison.map((row, i) =>
                i === idx ? { ...row, [field]: value } : row
            ),
        }));
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setSaving(true);
        setError("");

        const cleanFeatures = form.featureComparison.filter((f) => f.feature.trim());
        const body = {
            ...form,
            featureComparison: cleanFeatures.length > 0 ? cleanFeatures : undefined,
            verdict: form.verdict || undefined,
        };

        try {
            const url = editingComp
                ? `/api/admin/comparisons/${editingComp.id}`
                : "/api/admin/comparisons";
            const method = editingComp ? "PUT" : "POST";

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
            fetchComparisons();
        } catch {
            setError("Terjadi kesalahan");
        } finally {
            setSaving(false);
        }
    }

    async function handleDelete(id: string, slug: string) {
        if (!confirm(`Hapus komparasi "${slug}"?`)) return;
        const res = await fetch(`/api/admin/comparisons/${id}`, { method: "DELETE" });
        if (res.ok) fetchComparisons();
    }

    return (
        <div>
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-foreground">Comparisons</h1>
                    <p className="text-muted-foreground mt-1">Kelola perbandingan tools</p>
                </div>
                <button onClick={openCreate}
                    className="px-4 py-2.5 bg-primary hover:bg-primary-hover text-white rounded-lg text-sm font-medium transition-colors cursor-pointer">
                    + Tambah Komparasi
                </button>
            </div>

            {/* Table */}
            <div className="bg-card border border-border rounded-xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[720px]">
                    <thead>
                        <tr className="border-b border-border">
                            <th className="text-left text-xs font-medium text-muted-foreground px-6 py-4 uppercase tracking-wider">Tools</th>
                            <th className="text-left text-xs font-medium text-muted-foreground px-6 py-4 uppercase tracking-wider">Slug</th>
                            <th className="text-left text-xs font-medium text-muted-foreground px-6 py-4 uppercase tracking-wider">Verdict</th>
                            <th className="text-right text-xs font-medium text-muted-foreground px-6 py-4 uppercase tracking-wider">Aksi</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan={4} className="text-center py-12 text-muted-foreground">Memuat...</td></tr>
                        ) : comparisons.length === 0 ? (
                            <tr><td colSpan={4} className="text-center py-12 text-muted-foreground">Belum ada komparasi</td></tr>
                        ) : (
                            comparisons.map((comp) => (
                                <tr key={comp.id} className="border-b border-border/50 hover:bg-card-hover transition-colors">
                                    <td className="px-6 py-4">
                                        <p className="text-sm font-medium text-foreground">
                                            {comp.toolA.name} <span className="text-muted">vs</span> {comp.toolB.name}
                                        </p>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="text-sm text-muted-foreground font-mono">{comp.slug}</span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <p className="text-xs text-muted-foreground truncate max-w-xs">{comp.verdict || "—"}</p>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button onClick={() => openEdit(comp)} className="text-sm text-primary hover:text-primary-hover mr-3 cursor-pointer">Edit</button>
                                        <button onClick={() => handleDelete(comp.id, comp.slug)} className="text-sm text-danger hover:text-danger-hover cursor-pointer">Hapus</button>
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
                            <h2 className="text-lg font-bold text-foreground">{editingComp ? "Edit Komparasi" : "Tambah Komparasi Baru"}</h2>
                            <button onClick={() => { setShowForm(false); resetForm(); }} className="text-muted hover:text-foreground cursor-pointer">✕</button>
                        </div>

                        {loadingDetail ? (
                            <div className="p-6 text-sm text-muted-foreground">Memuat detail komparasi...</div>
                        ) : (
                            <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            {error && (
                                <div className="bg-danger/10 border border-danger/30 text-danger rounded-lg px-4 py-3 text-sm">{error}</div>
                            )}

                            <div>
                                <label className="block text-sm font-medium text-muted-foreground mb-1.5">Slug</label>
                                <input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} required placeholder="tool-a-vs-tool-b"
                                    className="w-full px-3 py-2.5 bg-input border border-input-border rounded-lg text-foreground text-sm focus:outline-none focus:border-input-focus" />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-muted-foreground mb-1.5">Tool A</label>
                                    <select value={form.toolAId} onChange={(e) => setForm({ ...form, toolAId: e.target.value })} required
                                        className="w-full px-3 py-2.5 bg-input border border-input-border rounded-lg text-foreground text-sm focus:outline-none focus:border-input-focus">
                                        <option value="">Pilih tool...</option>
                                        {tools.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-muted-foreground mb-1.5">Tool B</label>
                                    <select value={form.toolBId} onChange={(e) => setForm({ ...form, toolBId: e.target.value })} required
                                        className="w-full px-3 py-2.5 bg-input border border-input-border rounded-lg text-foreground text-sm focus:outline-none focus:border-input-focus">
                                        <option value="">Pilih tool...</option>
                                        {tools.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-muted-foreground mb-1.5">Ringkasan</label>
                                <textarea value={form.summaryText} onChange={(e) => setForm({ ...form, summaryText: e.target.value })} required rows={3}
                                    className="w-full px-3 py-2.5 bg-input border border-input-border rounded-lg text-foreground text-sm focus:outline-none focus:border-input-focus resize-none" />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-muted-foreground mb-1.5">Verdict (opsional)</label>
                                <textarea value={form.verdict} onChange={(e) => setForm({ ...form, verdict: e.target.value })} rows={2}
                                    className="w-full px-3 py-2.5 bg-input border border-input-border rounded-lg text-foreground text-sm focus:outline-none focus:border-input-focus resize-none" />
                            </div>

                            {/* Feature Comparison */}
                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <label className="text-sm font-medium text-muted-foreground">Perbandingan Fitur</label>
                                    <button type="button" onClick={addFeatureRow}
                                        className="text-xs text-primary hover:text-primary-hover cursor-pointer">+ Tambah baris</button>
                                </div>
                                <div className="space-y-2">
                                    {form.featureComparison.map((row, idx) => (
                                        <div key={idx} className="grid grid-cols-1 md:grid-cols-[1fr_1fr_1fr_auto] gap-2 items-center">
                                            <input value={row.feature} onChange={(e) => updateFeatureRow(idx, "feature", e.target.value)} placeholder="Fitur"
                                                className="px-3 py-2 bg-input border border-input-border rounded-lg text-foreground text-sm focus:outline-none focus:border-input-focus" />
                                            <input value={row.toolA} onChange={(e) => updateFeatureRow(idx, "toolA", e.target.value)} placeholder="Tool A"
                                                className="px-3 py-2 bg-input border border-input-border rounded-lg text-foreground text-sm focus:outline-none focus:border-input-focus" />
                                            <input value={row.toolB} onChange={(e) => updateFeatureRow(idx, "toolB", e.target.value)} placeholder="Tool B"
                                                className="px-3 py-2 bg-input border border-input-border rounded-lg text-foreground text-sm focus:outline-none focus:border-input-focus" />
                                            <button type="button" onClick={() => removeFeatureRow(idx)}
                                                className="text-danger hover:text-danger-hover text-sm cursor-pointer px-1 md:justify-self-center">✕</button>
                                        </div>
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
                                    {saving ? "Menyimpan..." : editingComp ? "Update" : "Simpan"}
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
