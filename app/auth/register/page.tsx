"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RegisterPage() {
    const router = useRouter();
    const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [generalError, setGeneralError] = useState("");
    const [loading, setLoading] = useState(false);

    function validate() {
        const errs: Record<string, string> = {};
        if (!form.name.trim()) errs.name = "Name is required";
        else if (form.name.trim().length < 2) errs.name = "Name must be at least 2 characters";
        if (!form.email.trim()) errs.email = "Email is required";
        else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = "Invalid email address";
        if (!form.password) errs.password = "Password is required";
        else if (form.password.length < 6) errs.password = "Password must be at least 6 characters";
        if (!form.confirmPassword) errs.confirmPassword = "Please confirm your password";
        else if (form.password !== form.confirmPassword) errs.confirmPassword = "Passwords do not match";
        return errs;
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setGeneralError("");
        const errs = validate();
        setErrors(errs);
        if (Object.keys(errs).length > 0) return;

        setLoading(true);
        try {
            const res = await fetch("/api/auth/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: form.name,
                    email: form.email,
                    password: form.password,
                }),
            });
            if (res.ok) {
                router.push("/auth/login");
            } else {
                const data = await res.json();
                if (typeof data.error === "string") {
                    setGeneralError(data.error);
                } else if (data.error?.email) {
                    setErrors({ email: data.error.email[0] });
                } else {
                    setGeneralError("Registration failed. Please try again.");
                }
            }
        } catch {
            setGeneralError("Something went wrong. Please try again.");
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

    return (
        <div style={{
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "24px",
            background: "var(--background)",
            position: "relative",
            overflow: "hidden",
        }}>
            {/* Background gradient orbs */}
            <div style={{
                position: "absolute",
                top: "-15%",
                right: "-10%",
                width: "500px",
                height: "500px",
                borderRadius: "50%",
                background: "radial-gradient(circle, rgba(167, 139, 250, 0.08) 0%, transparent 70%)",
                pointerEvents: "none",
            }} />
            <div style={{
                position: "absolute",
                bottom: "-15%",
                left: "-10%",
                width: "500px",
                height: "500px",
                borderRadius: "50%",
                background: "radial-gradient(circle, rgba(99, 102, 241, 0.08) 0%, transparent 70%)",
                pointerEvents: "none",
            }} />

            <div className="animate-fade-in" style={{
                width: "100%",
                maxWidth: "420px",
                position: "relative",
                zIndex: 1,
            }}>
                {/* Header */}
                <div style={{ textAlign: "center", marginBottom: "32px" }}>
                    <div style={{
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        width: "48px",
                        height: "48px",
                        borderRadius: "14px",
                        background: "linear-gradient(135deg, var(--color-primary), var(--color-accent))",
                        fontSize: "1.25rem",
                        marginBottom: "16px",
                    }}>
                        🐛
                    </div>
                    <h1 style={{
                        fontSize: "1.5rem",
                        fontWeight: 700,
                        color: "var(--color-text-primary)",
                        marginBottom: "8px",
                        letterSpacing: "-0.02em",
                    }}>
                        Create your account
                    </h1>
                    <p style={{
                        fontSize: "0.875rem",
                        color: "var(--color-text-muted)",
                    }}>
                        Get started with IssueTrack for free
                    </p>
                </div>

                {/* Form card */}
                <div className="card-static" style={{ padding: "28px" }}>
                    <form onSubmit={handleSubmit} style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "20px",
                    }}>
                        {/* Name */}
                        <div>
                            <label className="label" htmlFor="name">Full name</label>
                            <div style={{ position: "relative" }}>
                                <span style={{
                                    position: "absolute",
                                    left: "14px",
                                    top: "50%",
                                    transform: "translateY(-50%)",
                                    fontSize: "0.875rem",
                                    color: "var(--color-text-muted)",
                                    pointerEvents: "none",
                                }}>
                                    👤
                                </span>
                                <input
                                    id="name"
                                    className={`input ${errors.name ? "input-error" : ""}`}
                                    style={{ paddingLeft: "40px" }}
                                    placeholder="John Doe"
                                    value={form.name}
                                    onChange={(e) => { setForm({ ...form, name: e.target.value }); clearError("name"); }}
                                    autoComplete="name"
                                />
                            </div>
                            {errors.name && <p className="field-error">{errors.name}</p>}
                        </div>

                        {/* Email */}
                        <div>
                            <label className="label" htmlFor="email">Email address</label>
                            <div style={{ position: "relative" }}>
                                <span style={{
                                    position: "absolute",
                                    left: "14px",
                                    top: "50%",
                                    transform: "translateY(-50%)",
                                    fontSize: "0.875rem",
                                    color: "var(--color-text-muted)",
                                    pointerEvents: "none",
                                }}>
                                    ✉
                                </span>
                                <input
                                    id="email"
                                    className={`input ${errors.email ? "input-error" : ""}`}
                                    style={{ paddingLeft: "40px" }}
                                    placeholder="you@example.com"
                                    type="email"
                                    value={form.email}
                                    onChange={(e) => { setForm({ ...form, email: e.target.value }); clearError("email"); }}
                                    autoComplete="email"
                                />
                            </div>
                            {errors.email && <p className="field-error">{errors.email}</p>}
                        </div>

                        {/* Password */}
                        <div>
                            <label className="label" htmlFor="password">Password</label>
                            <div style={{ position: "relative" }}>
                                <span style={{
                                    position: "absolute",
                                    left: "14px",
                                    top: "50%",
                                    transform: "translateY(-50%)",
                                    fontSize: "0.875rem",
                                    color: "var(--color-text-muted)",
                                    pointerEvents: "none",
                                }}>
                                    🔒
                                </span>
                                <input
                                    id="password"
                                    className={`input ${errors.password ? "input-error" : ""}`}
                                    style={{ paddingLeft: "40px" }}
                                    placeholder="At least 6 characters"
                                    type="password"
                                    value={form.password}
                                    onChange={(e) => { setForm({ ...form, password: e.target.value }); clearError("password"); }}
                                    autoComplete="new-password"
                                />
                            </div>
                            {errors.password && <p className="field-error">{errors.password}</p>}
                        </div>

                        {/* Confirm password */}
                        <div>
                            <label className="label" htmlFor="confirmPassword">Confirm password</label>
                            <div style={{ position: "relative" }}>
                                <span style={{
                                    position: "absolute",
                                    left: "14px",
                                    top: "50%",
                                    transform: "translateY(-50%)",
                                    fontSize: "0.875rem",
                                    color: "var(--color-text-muted)",
                                    pointerEvents: "none",
                                }}>
                                    🔒
                                </span>
                                <input
                                    id="confirmPassword"
                                    className={`input ${errors.confirmPassword ? "input-error" : ""}`}
                                    style={{ paddingLeft: "40px" }}
                                    placeholder="Re-enter your password"
                                    type="password"
                                    value={form.confirmPassword}
                                    onChange={(e) => { setForm({ ...form, confirmPassword: e.target.value }); clearError("confirmPassword"); }}
                                    autoComplete="new-password"
                                />
                            </div>
                            {errors.confirmPassword && <p className="field-error">{errors.confirmPassword}</p>}
                        </div>

                        {/* General error */}
                        {generalError && (
                            <div style={{
                                padding: "10px 14px",
                                borderRadius: "8px",
                                background: "var(--color-danger-muted)",
                                color: "#f87171",
                                fontSize: "0.8125rem",
                                display: "flex",
                                alignItems: "center",
                                gap: "8px",
                            }}>
                                <span>⚠</span>
                                {generalError}
                            </div>
                        )}

                        {/* Submit */}
                        <button
                            type="submit"
                            className="btn btn-primary btn-lg"
                            disabled={loading}
                            style={{ width: "100%", marginTop: "4px" }}
                        >
                            {loading ? (
                                <>
                                    <span className="spinner" style={{
                                        width: "16px",
                                        height: "16px",
                                        borderWidth: "2px",
                                        borderTopColor: "white",
                                    }} />
                                    Creating account...
                                </>
                            ) : (
                                "Create account"
                            )}
                        </button>
                    </form>
                </div>

                {/* Footer */}
                <p style={{
                    textAlign: "center",
                    fontSize: "0.8125rem",
                    color: "var(--color-text-muted)",
                    marginTop: "24px",
                }}>
                    Already have an account?{" "}
                    <Link href="/auth/login" style={{
                        color: "var(--color-primary)",
                        textDecoration: "none",
                        fontWeight: 500,
                    }}>
                        Sign in
                    </Link>
                </p>
            </div>
        </div>
    );
}
