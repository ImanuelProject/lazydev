"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

export function SearchBar() {
    const router = useRouter();
    const [query, setQuery] = useState("");
    const [results, setResults] = useState<{ id: string; name: string; slug: string; shortDescription: string }[]>([]);
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const ref = useRef<HTMLDivElement | null>(null);
    const debounceRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

    useEffect(() => {
        function handleClickOutside(e: MouseEvent) {
            if (ref.current && !ref.current.contains(e.target as Node)) {
                setOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    function handleChange(value: string) {
        setQuery(value);
        if (debounceRef.current) clearTimeout(debounceRef.current);

        if (value.trim().length < 2) {
            setResults([]);
            setOpen(false);
            return;
        }

        setLoading(true);
        debounceRef.current = setTimeout(async () => {
            try {
                const res = await fetch(`/api/tools?search=${encodeURIComponent(value)}&limit=5`);
                const json = await res.json();
                setResults(json.data || []);
                setOpen(true);
            } catch {
                setResults([]);
            } finally {
                setLoading(false);
            }
        }, 300);
    }

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (query.trim()) {
            setOpen(false);
            router.push(`/search?q=${encodeURIComponent(query.trim())}`);
        }
    }

    return (
        <div ref={ref} className="relative w-full max-w-xl mx-auto">
            <form onSubmit={handleSubmit}>
                <div className="relative">
                    <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => handleChange(e.target.value)}
                        placeholder="Cari tools... (misal: Docker, Terraform, GitHub)"
                        className="w-full pl-12 pr-4 py-4 bg-card border border-border rounded-xl text-foreground
              placeholder:text-muted focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary
              transition-all duration-200 text-sm"
                    />
                    {loading && (
                        <div className="absolute right-4 top-1/2 -translate-y-1/2">
                            <svg className="animate-spin h-4 w-4 text-muted" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                            </svg>
                        </div>
                    )}
                </div>
            </form>

            {/* Dropdown results */}
            {open && results.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-card border border-border rounded-xl shadow-2xl shadow-black/30 overflow-hidden z-50">
                    {results.map((tool) => (
                        <button
                            key={tool.id}
                            onClick={() => {
                                setOpen(false);
                                setQuery("");
                                router.push(`/tools/${tool.slug}`);
                            }}
                            className="w-full text-left px-4 py-3 hover:bg-card-hover transition-colors border-b border-border/50 last:border-0 cursor-pointer"
                        >
                            <p className="text-sm font-medium text-foreground">{tool.name}</p>
                            <p className="text-xs text-muted-foreground truncate">{tool.shortDescription}</p>
                        </button>
                    ))}
                    <button
                        onClick={() => {
                            setOpen(false);
                            router.push(`/search?q=${encodeURIComponent(query.trim())}`);
                        }}
                        className="w-full text-center px-4 py-2.5 text-xs text-primary hover:bg-card-hover transition-colors cursor-pointer"
                    >
                        Lihat semua hasil →
                    </button>
                </div>
            )}
        </div>
    );
}
