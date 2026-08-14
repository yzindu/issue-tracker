"use client";

interface DeleteModalProps {
    title?: string;
    message?: string;
    onConfirm: () => void;
    onCancel: () => void;
    loading?: boolean;
}

export default function DeleteModal({
    title = "Delete Issue",
    message = "Are you sure you want to delete this issue? This action cannot be undone.",
    onConfirm,
    onCancel,
    loading = false,
}: DeleteModalProps) {
    return (
        <div className="overlay" onClick={onCancel}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
                {/* Warning icon */}
                <div style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: "48px",
                    height: "48px",
                    borderRadius: "12px",
                    background: "var(--color-danger-muted)",
                    marginBottom: "16px",
                }}>
                    <span style={{ fontSize: "1.25rem" }}>⚠️</span>
                </div>

                <h3 style={{
                    fontSize: "1.125rem",
                    fontWeight: 600,
                    color: "var(--color-text-primary)",
                    marginBottom: "8px",
                }}>
                    {title}
                </h3>

                <p style={{
                    fontSize: "0.875rem",
                    color: "var(--color-text-secondary)",
                    lineHeight: 1.6,
                    marginBottom: "24px",
                }}>
                    {message}
                </p>

                <div style={{
                    display: "flex",
                    gap: "12px",
                    justifyContent: "flex-end",
                }}>
                    <button
                        className="btn btn-secondary"
                        onClick={onCancel}
                        disabled={loading}
                    >
                        Cancel
                    </button>
                    <button
                        className="btn btn-danger"
                        onClick={onConfirm}
                        disabled={loading}
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "8px",
                        }}
                    >
                        {loading && <span className="spinner" style={{ width: "14px", height: "14px", borderWidth: "2px", borderTopColor: "white" }} />}
                        {loading ? "Deleting..." : "Delete"}
                    </button>
                </div>
            </div>
        </div>
    );
}
