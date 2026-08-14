"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Badge from "@/app/components/Badge";

interface DashboardData {
    totalIssues: number;
    openIssues: number;
    inProgressIssues: number;
    resolvedIssues: number;
    closedIssues: number;
    highPriorityIssues: number;
    mediumPriorityIssues: number;
    lowPriorityIssues: number;
    bugCount: number;
    taskCount: number;
    recentIssues: any[];
    overdueIssues: number;
}

export default function DashboardPage() {
    const { status } = useSession();
    const router = useRouter();
    const [data, setData] = useState<DashboardData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (status === "unauthenticated") {
            router.push("/auth/login");
        }
    }, [status, router]);

    useEffect(() => {
        if (status === "authenticated") {
            fetch("/api/dashboard")
                .then((res) => res.json())
                .then((d) => { setData(d); setLoading(false); })
                .catch(() => setLoading(false));
        }
    }, [status]);

    if (status === "loading" || loading) {
        return (
            <div style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                minHeight: "60vh",
                gap: "12px",
                color: "var(--color-text-muted)",
                fontSize: "0.875rem",
            }}>
                <span className="spinner spinner-lg" />
                Loading dashboard...
            </div>
        );
    }

    if (!data) return null;

    const completedIssues = data.resolvedIssues + data.closedIssues;

    // Summary cards config
    const summaryCards = [
        { label: "Total Issues", value: data.totalIssues, icon: "📋", color: "var(--color-primary)", bg: "var(--color-primary-muted)" },
        { label: "Open", value: data.openIssues, icon: "○", color: "#60a5fa", bg: "var(--color-info-muted)" },
        { label: "In Progress", value: data.inProgressIssues, icon: "◔", color: "#fbbf24", bg: "var(--color-warning-muted)" },
        { label: "Completed", value: completedIssues, icon: "✓", color: "#4ade80", bg: "var(--color-success-muted)" },
        { label: "High Priority", value: data.highPriorityIssues, icon: "↑", color: "#f87171", bg: "var(--color-danger-muted)" },
    ];

    // Status distribution for chart
    const statusDistribution = [
        { label: "Open", value: data.openIssues, color: "#3b82f6" },
        { label: "In Progress", value: data.inProgressIssues, color: "#f59e0b" },
        { label: "Resolved", value: data.resolvedIssues, color: "#22c55e" },
        { label: "Closed", value: data.closedIssues, color: "#71717a" },
    ];

    const priorityDistribution = [
        { label: "High", value: data.highPriorityIssues, color: "#ef4444" },
        { label: "Medium", value: data.mediumPriorityIssues, color: "#f59e0b" },
        { label: "Low", value: data.lowPriorityIssues, color: "#22c55e" },
    ];

    const typeDistribution = [
        { label: "Bug", value: data.bugCount, color: "#f87171" },
        { label: "Task", value: data.taskCount, color: "#818cf8" },
    ];

    return (
        <div className="container-app page-padding">
            {/* Page header */}
            <div className="animate-fade-in" style={{ marginBottom: "32px" }}>
                <h1 style={{
                    fontSize: "1.75rem",
                    fontWeight: 700,
                    color: "var(--color-text-primary)",
                    letterSpacing: "-0.02em",
                    marginBottom: "6px",
                }}>
                    Dashboard
                </h1>
                <p style={{
                    fontSize: "0.875rem",
                    color: "var(--color-text-muted)",
                }}>
                    Overview of all issues and project health
                </p>
            </div>

            {/* Overdue alert */}
            {data.overdueIssues > 0 && (
                <div className="animate-fade-in" style={{
                    padding: "14px 18px",
                    borderRadius: "10px",
                    background: "var(--color-danger-muted)",
                    border: "1px solid rgba(239, 68, 68, 0.2)",
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    marginBottom: "24px",
                    fontSize: "0.875rem",
                    color: "#f87171",
                }}>
                    <span style={{ fontSize: "1.125rem" }}>⚠️</span>
                    <span>
                        <strong>{data.overdueIssues}</strong> issue{data.overdueIssues > 1 ? "s" : ""} past due date
                    </span>
                    <Link href="/issues?status=Open" style={{
                        marginLeft: "auto",
                        color: "#f87171",
                        fontWeight: 500,
                        textDecoration: "underline",
                        textUnderlineOffset: "2px",
                    }}>
                        View →
                    </Link>
                </div>
            )}

            {/* Summary cards */}
            <div className="stagger-children" style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
                gap: "16px",
                marginBottom: "32px",
            }}>
                {summaryCards.map((card) => (
                    <div key={card.label} className="card-static" style={{
                        padding: "20px",
                        display: "flex",
                        flexDirection: "column",
                        gap: "12px",
                    }}>
                        <div style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                        }}>
                            <span style={{
                                fontSize: "0.75rem",
                                fontWeight: 500,
                                color: "var(--color-text-muted)",
                                textTransform: "uppercase",
                                letterSpacing: "0.05em",
                            }}>
                                {card.label}
                            </span>
                            <span style={{
                                display: "inline-flex",
                                alignItems: "center",
                                justifyContent: "center",
                                width: "32px",
                                height: "32px",
                                borderRadius: "8px",
                                background: card.bg,
                                fontSize: "0.875rem",
                                color: card.color,
                            }}>
                                {card.icon}
                            </span>
                        </div>
                        <span style={{
                            fontSize: "2rem",
                            fontWeight: 700,
                            color: "var(--color-text-primary)",
                            lineHeight: 1,
                            letterSpacing: "-0.02em",
                        }}>
                            {card.value}
                        </span>
                    </div>
                ))}
            </div>

            {/* Charts row */}
            <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
                gap: "16px",
                marginBottom: "32px",
            }}>
                {/* Status Distribution */}
                <ChartCard title="Status Distribution" items={statusDistribution} total={data.totalIssues} />

                {/* Priority Distribution */}
                <ChartCard title="Priority Distribution" items={priorityDistribution} total={data.totalIssues} />

                {/* Type Distribution */}
                <ChartCard title="Issue Types" items={typeDistribution} total={data.totalIssues} />
            </div>

            {/* Recent Issues */}
            <div className="card-static animate-fade-in" style={{ overflow: "hidden" }}>
                <div style={{
                    padding: "18px 20px",
                    borderBottom: "1px solid var(--color-border)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                }}>
                    <h2 style={{
                        fontSize: "0.9375rem",
                        fontWeight: 600,
                        color: "var(--color-text-primary)",
                    }}>
                        Recent Issues
                    </h2>
                    <Link href="/issues" style={{
                        fontSize: "0.8125rem",
                        color: "var(--color-primary)",
                        textDecoration: "none",
                        fontWeight: 500,
                    }}>
                        View all →
                    </Link>
                </div>
                {data.recentIssues.length === 0 ? (
                    <div style={{
                        padding: "40px 20px",
                        textAlign: "center",
                        color: "var(--color-text-muted)",
                        fontSize: "0.875rem",
                    }}>
                        No issues yet.{" "}
                        <Link href="/issues/new" style={{ color: "var(--color-primary)", textDecoration: "none" }}>
                            Create your first issue
                        </Link>
                    </div>
                ) : (
                    <div>
                        {data.recentIssues.map((issue: any, idx: number) => (
                            <Link
                                key={issue._id}
                                href={`/issues/${issue._id}`}
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "12px",
                                    padding: "14px 20px",
                                    borderBottom: idx < data.recentIssues.length - 1 ? "1px solid var(--color-border-subtle)" : "none",
                                    textDecoration: "none",
                                    transition: "background 0.15s ease",
                                    cursor: "pointer",
                                }}
                                onMouseEnter={(e) => (e.currentTarget.style.background = "var(--color-surface-raised)")}
                                onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                            >
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{
                                        fontSize: "0.875rem",
                                        fontWeight: 500,
                                        color: "var(--color-text-primary)",
                                        overflow: "hidden",
                                        textOverflow: "ellipsis",
                                        whiteSpace: "nowrap",
                                    }}>
                                        {issue.title}
                                    </div>
                                    <div style={{
                                        fontSize: "0.75rem",
                                        color: "var(--color-text-muted)",
                                        marginTop: "2px",
                                    }}>
                                        {new Date(issue.createdAt).toLocaleDateString("en-US", {
                                            month: "short",
                                            day: "numeric",
                                            year: "numeric",
                                        })}
                                        {issue.assignee && ` · ${issue.assignee.name}`}
                                    </div>
                                </div>
                                <div style={{ display: "flex", gap: "6px", flexShrink: 0 }}>
                                    <Badge type="issueType" value={issue.type} />
                                    <Badge type="priority" value={issue.priority} />
                                    <Badge type="status" value={issue.status} />
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

/* ============================================
   Bar chart card sub-component
   ============================================ */

interface ChartItem {
    label: string;
    value: number;
    color: string;
}

function ChartCard({ title, items, total }: { title: string; items: ChartItem[]; total: number }) {
    const maxValue = Math.max(...items.map((i) => i.value), 1);

    return (
        <div className="card-static animate-fade-in" style={{ padding: "20px" }}>
            <h3 style={{
                fontSize: "0.875rem",
                fontWeight: 600,
                color: "var(--color-text-primary)",
                marginBottom: "20px",
            }}>
                {title}
            </h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                {items.map((item) => {
                    const pct = total > 0 ? Math.round((item.value / total) * 100) : 0;
                    const barWidth = total > 0 ? Math.max((item.value / maxValue) * 100, item.value > 0 ? 4 : 0) : 0;

                    return (
                        <div key={item.label}>
                            <div style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                marginBottom: "6px",
                            }}>
                                <span style={{
                                    fontSize: "0.8125rem",
                                    color: "var(--color-text-secondary)",
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "6px",
                                }}>
                                    <span style={{
                                        width: "8px",
                                        height: "8px",
                                        borderRadius: "2px",
                                        background: item.color,
                                        flexShrink: 0,
                                    }} />
                                    {item.label}
                                </span>
                                <span style={{
                                    fontSize: "0.8125rem",
                                    fontWeight: 600,
                                    color: "var(--color-text-primary)",
                                }}>
                                    {item.value}
                                    <span style={{
                                        fontSize: "0.6875rem",
                                        color: "var(--color-text-muted)",
                                        fontWeight: 400,
                                        marginLeft: "4px",
                                    }}>
                                        ({pct}%)
                                    </span>
                                </span>
                            </div>
                            <div style={{
                                height: "6px",
                                borderRadius: "3px",
                                background: "var(--color-surface-raised)",
                                overflow: "hidden",
                            }}>
                                <div style={{
                                    height: "100%",
                                    borderRadius: "3px",
                                    background: item.color,
                                    width: `${barWidth}%`,
                                    transition: "width 0.6s ease-out",
                                }} />
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
