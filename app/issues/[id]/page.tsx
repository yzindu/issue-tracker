"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import Badge from "@/app/components/Badge";
import DeleteModal from "@/app/components/DeleteModal";

interface Issue {
    _id: string;
    title: string;
    description: string;
    type: string;
    priority: string;
    status: string;
    assignee?: { _id: string; name: string; email: string } | null;
    createdBy?: { _id: string; name: string; email: string } | null;
    dueDate?: string;
    createdAt: string;
    updatedAt: string;
}

interface Comment {
    _id: string;
    text: string;
    author: { _id: string; name: string; email: string };
    createdAt: string;
}

interface ActivityLog {
    _id: string;
    field: string;
    oldValue: string;
    newValue: string;
    changedBy: { _id: string; name: string };
    createdAt: string;
}

const STATUS_OPTIONS = ["Open", "In Progress", "Resolved", "Closed"];

export default function IssueDetailPage() {
    const { status: authStatus } = useSession();
    const router = useRouter();
    const params = useParams();
    const id = params.id as string;

    const [issue, setIssue] = useState<Issue | null>(null);
    const [comments, setComments] = useState<Comment[]>([]);
    const [activity, setActivity] = useState<ActivityLog[]>([]);
    const [loading, setLoading] = useState(true);
    const [showDelete, setShowDelete] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [commentText, setCommentText] = useState("");
    const [postingComment, setPostingComment] = useState(false);
    const [updatingStatus, setUpdatingStatus] = useState(false);
    const [activeTab, setActiveTab] = useState<"comments" | "activity">("comments");

    useEffect(() => {
        if (authStatus === "unauthenticated") router.push("/auth/login");
    }, [authStatus, router]);

    useEffect(() => {
        if (authStatus === "authenticated" && id) {
            Promise.all([
                fetch(`/api/issues/${id}`).then((r) => r.json()),
                fetch(`/api/issues/${id}/comments`).then((r) => r.json()),
                fetch(`/api/issues/${id}/activity`).then((r) => r.json()),
            ])
                .then(([issueData, commentsData, activityData]) => {
                    if (issueData.error) {
                        router.push("/issues");
                        return;
                    }
                    setIssue(issueData);
                    setComments(Array.isArray(commentsData) ? commentsData : []);
                    setActivity(Array.isArray(activityData) ? activityData : []);
                })
                .catch(() => router.push("/issues"))
                .finally(() => setLoading(false));
        }
    }, [authStatus, id, router]);

    async function handleStatusChange(newStatus: string) {
        if (!issue || newStatus === issue.status) return;
        setUpdatingStatus(true);
        try {
            const res = await fetch(`/api/issues/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: newStatus }),
            });
            if (res.ok) {
                const updated = await res.json();
                setIssue(updated);
                // Refresh activity
                const actRes = await fetch(`/api/issues/${id}/activity`);
                setActivity(await actRes.json());
            }
        } catch { /* ignore */ }
        finally { setUpdatingStatus(false); }
    }

    async function handleDelete() {
        setDeleting(true);
        try {
            const res = await fetch(`/api/issues/${id}`, { method: "DELETE" });
            if (res.ok) router.push("/issues");
        } catch { /* ignore */ }
        finally { setDeleting(false); }
    }

    async function handleAddComment(e: React.FormEvent) {
        e.preventDefault();
        if (!commentText.trim()) return;
        setPostingComment(true);
        try {
            const res = await fetch(`/api/issues/${id}/comments`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ text: commentText.trim() }),
            });
            if (res.ok) {
                const newComment = await res.json();
                setComments([...comments, newComment]);
                setCommentText("");
            }
        } catch { /* ignore */ }
        finally { setPostingComment(false); }
    }

    if (loading || authStatus === "loading") {
        return (
            <div style={{
                display: "flex", alignItems: "center", justifyContent: "center",
                minHeight: "60vh", gap: "12px", color: "var(--color-text-muted)", fontSize: "0.875rem",
            }}>
                <span className="spinner spinner-lg" />
                Loading issue...
            </div>
        );
    }

    if (!issue) return null;

    const isOverdue = issue.dueDate && new Date(issue.dueDate) < new Date() &&
        issue.status !== "Closed" && issue.status !== "Resolved";

    return (
        <div className="container-app page-padding" style={{ maxWidth: "900px" }}>
            <div className="animate-fade-in">
                {/* Back */}
                <button
                    onClick={() => router.push("/issues")}
                    className="btn btn-ghost btn-sm"
                    style={{ marginBottom: "16px", color: "var(--color-text-muted)" }}
                >
                    ← Back to Issues
                </button>

                {/* Header */}
                <div className="card-static" style={{ padding: "24px", marginBottom: "16px" }}>
                    <div style={{
                        display: "flex", alignItems: "flex-start", justifyContent: "space-between",
                        gap: "16px", flexWrap: "wrap", marginBottom: "16px",
                    }}>
                        <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ display: "flex", gap: "8px", marginBottom: "10px", flexWrap: "wrap" }}>
                                <Badge type="issueType" value={issue.type} />
                                <Badge type="priority" value={issue.priority} />
                                <Badge type="status" value={issue.status} />
                                {isOverdue && (
                                    <span className="badge badge-high" style={{ fontSize: "0.625rem" }}>
                                        ⚠ OVERDUE
                                    </span>
                                )}
                            </div>
                            <h1 style={{
                                fontSize: "1.375rem", fontWeight: 700, color: "var(--color-text-primary)",
                                letterSpacing: "-0.01em", lineHeight: 1.3,
                            }}>
                                {issue.title}
                            </h1>
                        </div>

                        {/* Actions */}
                        <div style={{ display: "flex", gap: "8px", flexShrink: 0 }}>
                            <Link href={`/issues/${id}/edit`} className="btn btn-secondary btn-sm">
                                ✏️ Edit
                            </Link>
                            <button
                                className="btn btn-danger btn-sm"
                                onClick={() => setShowDelete(true)}
                            >
                                🗑 Delete
                            </button>
                        </div>
                    </div>

                    {/* Status updater */}
                    <div style={{
                        display: "flex", alignItems: "center", gap: "10px",
                        padding: "12px 16px", borderRadius: "8px",
                        background: "var(--color-surface-raised)", marginBottom: "20px",
                    }}>
                        <span style={{
                            fontSize: "0.8125rem", fontWeight: 500, color: "var(--color-text-secondary)",
                            whiteSpace: "nowrap",
                        }}>
                            Update status:
                        </span>
                        <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                            {STATUS_OPTIONS.map((s) => (
                                <button
                                    key={s}
                                    className={`btn btn-sm ${s === issue.status ? "btn-primary" : "btn-ghost"}`}
                                    onClick={() => handleStatusChange(s)}
                                    disabled={updatingStatus || s === issue.status}
                                    style={{
                                        fontSize: "0.75rem",
                                        padding: "4px 12px",
                                        ...(s === issue.status
                                            ? {}
                                            : { border: "1px solid var(--color-border)" }),
                                    }}
                                >
                                    {s}
                                </button>
                            ))}
                        </div>
                        {updatingStatus && <span className="spinner" style={{ width: "14px", height: "14px" }} />}
                    </div>

                    {/* Description */}
                    <div style={{ marginBottom: "20px" }}>
                        <h3 style={{
                            fontSize: "0.8125rem", fontWeight: 600, color: "var(--color-text-secondary)",
                            textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "8px",
                        }}>
                            Description
                        </h3>
                        <p style={{
                            fontSize: "0.9375rem", color: "var(--color-text-primary)",
                            lineHeight: 1.7, whiteSpace: "pre-wrap",
                        }}>
                            {issue.description}
                        </p>
                    </div>

                    {/* Meta grid */}
                    <div style={{
                        display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                        gap: "16px", padding: "16px", borderRadius: "8px",
                        background: "var(--color-surface-raised)",
                    }}>
                        <MetaItem label="Created by" value={issue.createdBy?.name || "Unknown"} />
                        <MetaItem label="Assignee" value={issue.assignee?.name || "Unassigned"} />
                        <MetaItem
                            label="Due date"
                            value={issue.dueDate
                                ? new Date(issue.dueDate).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })
                                : "Not set"}
                            highlight={!!isOverdue}
                        />
                        <MetaItem
                            label="Created"
                            value={new Date(issue.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                        />
                        <MetaItem
                            label="Updated"
                            value={timeAgo(issue.updatedAt)}
                        />
                    </div>
                </div>

                {/* Tabs: Comments / Activity */}
                <div className="card-static" style={{ overflow: "hidden" }}>
                    <div style={{
                        display: "flex", borderBottom: "1px solid var(--color-border)",
                    }}>
                        <TabButton
                            active={activeTab === "comments"}
                            onClick={() => setActiveTab("comments")}
                            label={`💬 Comments (${comments.length})`}
                        />
                        <TabButton
                            active={activeTab === "activity"}
                            onClick={() => setActiveTab("activity")}
                            label={`📜 Activity (${activity.length})`}
                        />
                    </div>

                    <div style={{ padding: "20px" }}>
                        {activeTab === "comments" ? (
                            <div>
                                {/* Comment list */}
                                {comments.length === 0 ? (
                                    <p style={{
                                        textAlign: "center", color: "var(--color-text-muted)",
                                        fontSize: "0.875rem", padding: "20px 0",
                                    }}>
                                        No comments yet. Be the first to comment.
                                    </p>
                                ) : (
                                    <div style={{ display: "flex", flexDirection: "column", gap: "16px", marginBottom: "20px" }}>
                                        {comments.map((c) => (
                                            <div key={c._id} style={{
                                                display: "flex", gap: "12px",
                                            }}>
                                                <div style={{
                                                    width: "32px", height: "32px", borderRadius: "50%", flexShrink: 0,
                                                    background: "linear-gradient(135deg, var(--color-primary), var(--color-accent))",
                                                    display: "flex", alignItems: "center", justifyContent: "center",
                                                    fontSize: "0.6875rem", fontWeight: 700, color: "white", marginTop: "2px",
                                                }}>
                                                    {c.author.name[0]?.toUpperCase()}
                                                </div>
                                                <div style={{ flex: 1 }}>
                                                    <div style={{
                                                        display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px",
                                                    }}>
                                                        <span style={{
                                                            fontSize: "0.8125rem", fontWeight: 600,
                                                            color: "var(--color-text-primary)",
                                                        }}>
                                                            {c.author.name}
                                                        </span>
                                                        <span style={{
                                                            fontSize: "0.6875rem", color: "var(--color-text-muted)",
                                                        }}>
                                                            {timeAgo(c.createdAt)}
                                                        </span>
                                                    </div>
                                                    <p style={{
                                                        fontSize: "0.875rem", color: "var(--color-text-secondary)",
                                                        lineHeight: 1.6, whiteSpace: "pre-wrap",
                                                    }}>
                                                        {c.text}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {/* Add comment form */}
                                <form onSubmit={handleAddComment} style={{
                                    display: "flex", gap: "10px",
                                    borderTop: comments.length > 0 ? "1px solid var(--color-border)" : "none",
                                    paddingTop: comments.length > 0 ? "16px" : "0",
                                }}>
                                    <textarea
                                        className="input"
                                        placeholder="Add a comment..."
                                        rows={2}
                                        value={commentText}
                                        onChange={(e) => setCommentText(e.target.value)}
                                        style={{ flex: 1, minHeight: "60px" }}
                                    />
                                    <button
                                        type="submit"
                                        className="btn btn-primary btn-sm"
                                        disabled={postingComment || !commentText.trim()}
                                        style={{ alignSelf: "flex-end" }}
                                    >
                                        {postingComment ? (
                                            <span className="spinner" style={{ width: "14px", height: "14px", borderWidth: "2px", borderTopColor: "white" }} />
                                        ) : (
                                            "Post"
                                        )}
                                    </button>
                                </form>
                            </div>
                        ) : (
                            <div>
                                {activity.length === 0 ? (
                                    <p style={{
                                        textAlign: "center", color: "var(--color-text-muted)",
                                        fontSize: "0.875rem", padding: "20px 0",
                                    }}>
                                        No activity recorded yet.
                                    </p>
                                ) : (
                                    <div style={{
                                        display: "flex", flexDirection: "column", gap: "0",
                                        position: "relative",
                                    }}>
                                        {/* Timeline line */}
                                        <div style={{
                                            position: "absolute", left: "15px", top: "4px", bottom: "4px",
                                            width: "2px", background: "var(--color-border)",
                                        }} />
                                        {activity.map((log) => (
                                            <div key={log._id} style={{
                                                display: "flex", gap: "14px", padding: "10px 0",
                                                position: "relative",
                                            }}>
                                                <div style={{
                                                    width: "32px", height: "32px", borderRadius: "50%", flexShrink: 0,
                                                    background: "var(--color-surface)", border: "2px solid var(--color-border)",
                                                    display: "flex", alignItems: "center", justifyContent: "center",
                                                    fontSize: "0.75rem", zIndex: 1,
                                                }}>
                                                    ✎
                                                </div>
                                                <div style={{ flex: 1 }}>
                                                    <p style={{
                                                        fontSize: "0.8125rem", color: "var(--color-text-secondary)",
                                                        lineHeight: 1.6,
                                                    }}>
                                                        <strong style={{ color: "var(--color-text-primary)" }}>
                                                            {log.changedBy?.name || "Someone"}
                                                        </strong>
                                                        {" changed "}
                                                        <strong style={{ color: "var(--color-text-primary)" }}>
                                                            {log.field}
                                                        </strong>
                                                        {" from "}
                                                        <span style={{
                                                            padding: "1px 6px", borderRadius: "4px",
                                                            background: "var(--color-danger-muted)", color: "#f87171",
                                                            fontSize: "0.75rem",
                                                        }}>
                                                            {log.oldValue}
                                                        </span>
                                                        {" → "}
                                                        <span style={{
                                                            padding: "1px 6px", borderRadius: "4px",
                                                            background: "var(--color-success-muted)", color: "#4ade80",
                                                            fontSize: "0.75rem",
                                                        }}>
                                                            {log.newValue}
                                                        </span>
                                                    </p>
                                                    <span style={{
                                                        fontSize: "0.6875rem", color: "var(--color-text-muted)",
                                                    }}>
                                                        {timeAgo(log.createdAt)}
                                                    </span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Delete modal */}
            {showDelete && (
                <DeleteModal
                    onConfirm={handleDelete}
                    onCancel={() => setShowDelete(false)}
                    loading={deleting}
                />
            )}
        </div>
    );
}

/* ============================================
   Sub-components
   ============================================ */

function MetaItem({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
    return (
        <div>
            <div style={{
                fontSize: "0.6875rem", fontWeight: 500, color: "var(--color-text-muted)",
                textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "4px",
            }}>
                {label}
            </div>
            <div style={{
                fontSize: "0.875rem", fontWeight: 500,
                color: highlight ? "#f87171" : "var(--color-text-primary)",
            }}>
                {value}
            </div>
        </div>
    );
}

function TabButton({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
    return (
        <button
            onClick={onClick}
            style={{
                padding: "12px 20px",
                fontSize: "0.8125rem",
                fontWeight: 500,
                background: "transparent",
                border: "none",
                borderBottom: active ? "2px solid var(--color-primary)" : "2px solid transparent",
                color: active ? "var(--color-primary)" : "var(--color-text-muted)",
                cursor: "pointer",
                transition: "all 0.2s ease",
            }}
        >
            {label}
        </button>
    );
}

function timeAgo(dateStr: string): string {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    if (days < 30) return `${days}d ago`;
    return new Date(dateStr).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}
