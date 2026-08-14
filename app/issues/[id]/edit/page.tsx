"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter, useParams } from "next/navigation";

interface User {
    _id: string;
    name: string;
    email: string;
}

export default function EditIssuePage() {
    const { status } = useSession();
    const router = useRouter();
    const params = useParams();
    const id = params.id as string;

    const [form, setForm] = useState({
        title: "",
        description: "",
        type: "Bug" as "Bug" | "Task",
        priority: "Medium" as "Low" | "Medium" | "High",
        status: "Open" as "Open" | "In Progress" | "Resolved" | "Closed",
        assignee: "",
        dueDate: "",
    });
    const [users, setUsers] = useState<User[]>([]);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);

    useEffect(() => {
        if (status === "unauthenticated") router.push("/auth/login");
    }, [status, router]);

    useEffect(() => {
        if (status === "authenticated" && id) {
            Promise.all([
                fetch(`/api/issues/${id}`).then((r) => r.json()),
                fetch("/api/users").then((r) => r.json()),
            ])
                .then(([issue, usersData]) => {
                    if (issue.error) {
                        router.push("/issues");
                        return;
                    }
                    setForm({
                        title: issue.title || "",
                        description: issue.description || "",
                        type: issue.type || "Bug",
                        priority: issue.priority || "Medium",
                        status: issue.status || "Open",
                        assignee: issue.assignee?._id || "",
                        dueDate: issue.dueDate ? issue.dueDate.split("T")[0] : "",
                    });
                    setUsers(Array.isArray(usersData) ? usersData : []);
                })
                .catch(() => router.push("/issues"))
                .finally(() => setFetching(false));
        }
    }, [status, id, router]);

    function validate() {
        const errs: Record<string, string> = {};
        if (!form.title.trim()) errs.title = "Title is required";
        if (!form.description.trim()) errs.description = "Description is required";
        return errs;
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        const errs = validate();
        setErrors(errs);
        if (Object.keys(errs).length > 0) return;

        setLoading(true);
        try {
            const body: any = {
                title: form.title.trim(),
                description: form.description.trim(),
                type: form.type,
                priority: form.priority,
                status: form.status,
                assignee: form.assignee || null,
            };
            if (form.dueDate) body.dueDate = form.dueDate;

            const res = await fetch(`/api/issues/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
            });

            if (res.ok) {
                router.push(`/issues/${id}`);
            } else {
                const data = await res.json();
                if (data.error && typeof data.error === "object") {
                    const fieldErrors: Record<string, string> = {};
                    for (const [key, val] of Object.entries(data.error)) {
                        fieldErrors[key] = Array.isArray(val) ? val[0] : String(val);
                    }
                    setErrors(fieldErrors);
                } else {
                    setErrors({ _general: data.error || "Failed to update issue" });
                }
            }
        } catch {
            setErrors({ _general: "Something went wrong" });
        } finally {
            setLoading(false);
        }
    }

    function clearError(field: string) {
        if (errors[field]) {
            const next = { ...errors };
            delete next[field];
            setErrors(next);
        }
    }

    if (fetching || status === "loading") {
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

    return (
        <div className="container-app page-padding" style={{ maxWidth: "720px" }}>
            <div className="animate-fade-in">
                {/* Back link */}
                <button
                    onClick={() => router.back()}
                    className="btn btn-ghost btn-sm"
                    style={{ marginBottom: "16px", color: "var(--color-text-muted)" }}
                >
                    ← Back
                </button>

                <h1 style={{
                    fontSize: "1.5rem", fontWeight: 700, color: "var(--color-text-primary)",
                    letterSpacing: "-0.02em", marginBottom: "24px",
                }}>
                    Edit Issue
                </h1>

                <div className="card-static" style={{ padding: "28px" }}>
                    <form onSubmit={handleSubmit} style={{
                        display: "flex", flexDirection: "column", gap: "22px",
                    }}>
                        {/* Title */}
                        <div>
                            <label className="label" htmlFor="title">Title *</label>
                            <input
                                id="title"
                                className={`input ${errors.title ? "input-error" : ""}`}
                                placeholder="Brief summary of the issue"
                                value={form.title}
                                onChange={(e) => { setForm({ ...form, title: e.target.value }); clearError("title"); }}
                            />
                            {errors.title && <p className="field-error">{errors.title}</p>}
                        </div>

                        {/* Description */}
                        <div>
                            <label className="label" htmlFor="description">Description *</label>
                            <textarea
                                id="description"
                                className={`input ${errors.description ? "input-error" : ""}`}
                                placeholder="Detailed description..."
                                rows={5}
                                value={form.description}
                                onChange={(e) => { setForm({ ...form, description: e.target.value }); clearError("description"); }}
                            />
                            {errors.description && <p className="field-error">{errors.description}</p>}
                        </div>

                        {/* Type & Priority & Status row */}
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "16px" }}>
                            <div>
                                <label className="label" htmlFor="type">Type</label>
                                <select
                                    id="type"
                                    className="input"
                                    value={form.type}
                                    onChange={(e) => setForm({ ...form, type: e.target.value as "Bug" | "Task" })}
                                >
                                    <option value="Bug">🐛 Bug</option>
                                    <option value="Task">✦ Task</option>
                                </select>
                            </div>
                            <div>
                                <label className="label" htmlFor="priority">Priority</label>
                                <select
                                    id="priority"
                                    className="input"
                                    value={form.priority}
                                    onChange={(e) => setForm({ ...form, priority: e.target.value as "Low" | "Medium" | "High" })}
                                >
                                    <option value="Low">↓ Low</option>
                                    <option value="Medium">→ Medium</option>
                                    <option value="High">↑ High</option>
                                </select>
                            </div>
                            <div>
                                <label className="label" htmlFor="status">Status</label>
                                <select
                                    id="status"
                                    className="input"
                                    value={form.status}
                                    onChange={(e) => setForm({ ...form, status: e.target.value as any })}
                                >
                                    <option value="Open">○ Open</option>
                                    <option value="In Progress">◔ In Progress</option>
                                    <option value="Resolved">✓ Resolved</option>
                                    <option value="Closed">● Closed</option>
                                </select>
                            </div>
                        </div>

                        {/* Assignee & Due Date */}
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                            <div>
                                <label className="label" htmlFor="assignee">Assignee</label>
                                <select
                                    id="assignee"
                                    className="input"
                                    value={form.assignee}
                                    onChange={(e) => setForm({ ...form, assignee: e.target.value })}
                                >
                                    <option value="">Unassigned</option>
                                    {users.map((u) => (
                                        <option key={u._id} value={u._id}>{u.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="label" htmlFor="dueDate">Due Date</label>
                                <input
                                    id="dueDate"
                                    type="date"
                                    className="input"
                                    value={form.dueDate}
                                    onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                                />
                            </div>
                        </div>

                        {/* General error */}
                        {errors._general && (
                            <div style={{
                                padding: "10px 14px", borderRadius: "8px",
                                background: "var(--color-danger-muted)", color: "#f87171",
                                fontSize: "0.8125rem", display: "flex", alignItems: "center", gap: "8px",
                            }}>
                                <span>⚠</span>
                                {errors._general}
                            </div>
                        )}

                        {/* Actions */}
                        <div style={{
                            display: "flex", gap: "12px", justifyContent: "flex-end",
                            paddingTop: "8px", borderTop: "1px solid var(--color-border)",
                        }}>
                            <button
                                type="button"
                                className="btn btn-secondary"
                                onClick={() => router.back()}
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={loading}
                            >
                                {loading ? (
                                    <>
                                        <span className="spinner" style={{
                                            width: "14px", height: "14px", borderWidth: "2px", borderTopColor: "white",
                                        }} />
                                        Saving...
                                    </>
                                ) : (
                                    "Save Changes"
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
