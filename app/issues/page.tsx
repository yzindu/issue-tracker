"use client";
import { useEffect, useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Badge from "@/app/components/Badge";
import Pagination from "@/app/components/Pagination";

interface Issue {
    _id: string;
    title: string;
    description: string;
    type: string;
    priority: string;
    status: string;
    assignee?: { _id: string; name: string; email: string } | null;
    dueDate?: string;
    createdAt: string;
}

export default function IssuesPage() {
    const { status } = useSession();
    const router = useRouter();
    const searchParams = useSearchParams();

    const [issues, setIssues] = useState<Issue[]>([]);
    const [loading, setLoading] = useState(true);
    const [total, setTotal] = useState(0);
    const [totalPages, setTotalPages] = useState(1);

    // Filter state from URL params
    const [search, setSearch] = useState(searchParams.get("search") || "");
    const [filterStatus, setFilterStatus] = useState(searchParams.get("status") || "");
    const [filterPriority, setFilterPriority] = useState(searchParams.get("priority") || "");
    const [filterType, setFilterType] = useState(searchParams.get("type") || "");
    const [page, setPage] = useState(parseInt(searchParams.get("page") || "1", 10));

    // Debounced search
    const [debouncedSearch, setDebouncedSearch] = useState(search);

    useEffect(() => {
        if (status === "unauthenticated") router.push("/auth/login");
    }, [status, router]);

    useEffect(() => {
        const timer = setTimeout(() => setDebouncedSearch(search), 400);
        return () => clearTimeout(timer);
    }, [search]);

    // Reset to page 1 on filter change
    useEffect(() => {
        setPage(1);
    }, [debouncedSearch, filterStatus, filterPriority, filterType]);

    const fetchIssues = useCallback(async () => {
        setLoading(true);
        const params = new URLSearchParams();
        if (debouncedSearch) params.set("search", debouncedSearch);
        if (filterStatus) params.set("status", filterStatus);
        if (filterPriority) params.set("priority", filterPriority);
        if (filterType) params.set("type", filterType);
        params.set("page", String(page));
        params.set("limit", "10");

        try {
            const res = await fetch(`/api/issues?${params.toString()}`);
            const data = await res.json();
            setIssues(data.issues || []);
            setTotal(data.total || 0);
            setTotalPages(data.totalPages || 1);
        } catch {
            setIssues([]);
        } finally {
            setLoading(false);
        }
    }, [debouncedSearch, filterStatus, filterPriority, filterType, page]);

    useEffect(() => {
        if (status === "authenticated") fetchIssues();
    }, [status, fetchIssues]);

    const clearFilters = () => {
        setSearch("");
        setFilterStatus("");
        setFilterPriority("");
        setFilterType("");
        setPage(1);
    };

    const hasFilters = debouncedSearch || filterStatus || filterPriority || filterType;

    if (status === "loading") {
        return (
            <div style={{
                display: "flex", alignItems: "center", justifyContent: "center",
                minHeight: "60vh", gap: "12px", color: "var(--color-text-muted)", fontSize: "0.875rem",
            }}>
                <span className="spinner spinner-lg" />
                Loading...
            </div>
        );
    }

    return (
        <div className="container-app page-padding">
            {/* Header */}
            <div className="animate-fade-in" style={{
                display: "flex", alignItems: "flex-start", justifyContent: "space-between",
                marginBottom: "24px", flexWrap: "wrap", gap: "16px",
            }}>
                <div>
                    <h1 style={{
                        fontSize: "1.75rem", fontWeight: 700, color: "var(--color-text-primary)",
                        letterSpacing: "-0.02em", marginBottom: "6px",
                    }}>
                        Issues
                    </h1>
                    <p style={{ fontSize: "0.875rem", color: "var(--color-text-muted)" }}>
                        {total} issue{total !== 1 ? "s" : ""} total
                        {hasFilters && " (filtered)"}
                    </p>
                </div>
                <Link href="/issues/new" className="btn btn-primary">
                    + New Issue
                </Link>
            </div>

            {/* Search & Filters */}
            <div className="animate-fade-in" style={{
                display: "flex", gap: "12px", marginBottom: "24px", flexWrap: "wrap",
            }}>
                {/* Search */}
                <div style={{ flex: "1 1 280px", position: "relative" }}>
                    <span style={{
                        position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)",
                        fontSize: "0.875rem", color: "var(--color-text-muted)", pointerEvents: "none",
                    }}>
                        🔍
                    </span>
                    <input
                        className="input"
                        style={{ paddingLeft: "40px" }}
                        placeholder="Search issues by title or description..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                {/* Status filter */}
                <select
                    className="input"
                    style={{ flex: "0 1 160px" }}
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                >
                    <option value="">All Status</option>
                    <option value="Open">Open</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                    <option value="Closed">Closed</option>
                </select>

                {/* Priority filter */}
                <select
                    className="input"
                    style={{ flex: "0 1 160px" }}
                    value={filterPriority}
                    onChange={(e) => setFilterPriority(e.target.value)}
                >
                    <option value="">All Priority</option>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                </select>

                {/* Type filter */}
                <select
                    className="input"
                    style={{ flex: "0 1 140px" }}
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                >
                    <option value="">All Types</option>
                    <option value="Bug">Bug</option>
                    <option value="Task">Task</option>
                </select>

                {/* Clear filters */}
                {hasFilters && (
                    <button className="btn btn-ghost btn-sm" onClick={clearFilters}>
                        ✕ Clear
                    </button>
                )}
            </div>

            {/* Issues list */}
            {loading ? (
                <div style={{
                    display: "flex", alignItems: "center", justifyContent: "center",
                    padding: "60px 0", gap: "12px", color: "var(--color-text-muted)", fontSize: "0.875rem",
                }}>
                    <span className="spinner" />
                    Loading issues...
                </div>
            ) : issues.length === 0 ? (
                <div className="card-static animate-fade-in" style={{
                    padding: "60px 20px", textAlign: "center",
                }}>
                    <div style={{ fontSize: "2.5rem", marginBottom: "12px" }}>
                        {hasFilters ? "🔍" : "📋"}
                    </div>
                    <h3 style={{
                        fontSize: "1rem", fontWeight: 600, color: "var(--color-text-primary)", marginBottom: "6px",
                    }}>
                        {hasFilters ? "No issues match your filters" : "No issues yet"}
                    </h3>
                    <p style={{ fontSize: "0.875rem", color: "var(--color-text-muted)", marginBottom: "16px" }}>
                        {hasFilters ? "Try adjusting your search or filters" : "Create your first issue to get started"}
                    </p>
                    {hasFilters ? (
                        <button className="btn btn-secondary btn-sm" onClick={clearFilters}>
                            Clear filters
                        </button>
                    ) : (
                        <Link href="/issues/new" className="btn btn-primary btn-sm">
                            + Create Issue
                        </Link>
                    )}
                </div>
            ) : (
                <div className="stagger-children" style={{
                    display: "flex", flexDirection: "column", gap: "8px",
                }}>
                    {issues.map((issue) => (
                        <IssueCard key={issue._id} issue={issue} />
                    ))}
                </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
                <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
            )}
        </div>
    );
}

/* ============================================
   Issue card sub-component
   ============================================ */

function IssueCard({ issue }: { issue: Issue }) {
    const router = useRouter();
    const isOverdue = issue.dueDate && new Date(issue.dueDate) < new Date() &&
        issue.status !== "Closed" && issue.status !== "Resolved";

    return (
        <div
            className="card"
            style={{ padding: "16px 20px", cursor: "pointer" }}
            onClick={() => router.push(`/issues/${issue._id}`)}
        >
            <div style={{
                display: "flex", alignItems: "flex-start", gap: "16px", flexWrap: "wrap",
            }}>
                {/* Main content */}
                <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{
                        display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px", flexWrap: "wrap",
                    }}>
                        <Badge type="issueType" value={issue.type} />
                        <h3 style={{
                            fontSize: "0.9375rem", fontWeight: 600, color: "var(--color-text-primary)",
                            overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", flex: 1, minWidth: 0,
                        }}>
                            {issue.title}
                        </h3>
                    </div>
                    <p style={{
                        fontSize: "0.8125rem", color: "var(--color-text-muted)",
                        overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "600px",
                    }}>
                        {issue.description}
                    </p>
                </div>

                {/* Right side: badges & meta */}
                <div style={{
                    display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "8px", flexShrink: 0,
                }}>
                    <div style={{ display: "flex", gap: "6px" }}>
                        <Badge type="priority" value={issue.priority} />
                        <Badge type="status" value={issue.status} />
                    </div>
                    <div style={{
                        display: "flex", alignItems: "center", gap: "10px",
                        fontSize: "0.75rem", color: "var(--color-text-muted)",
                    }}>
                        {issue.assignee && (
                            <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                                <span style={{
                                    width: "18px", height: "18px", borderRadius: "50%",
                                    background: "linear-gradient(135deg, var(--color-primary), var(--color-accent))",
                                    display: "inline-flex", alignItems: "center", justifyContent: "center",
                                    fontSize: "0.5625rem", fontWeight: 700, color: "white",
                                }}>
                                    {issue.assignee.name[0]?.toUpperCase()}
                                </span>
                                {issue.assignee.name}
                            </span>
                        )}
                        {issue.dueDate && (
                            <span style={{
                                color: isOverdue ? "#f87171" : "var(--color-text-muted)",
                                fontWeight: isOverdue ? 600 : 400,
                            }}>
                                {isOverdue && "⚠ "}
                                {new Date(issue.dueDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                            </span>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
