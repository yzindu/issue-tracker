"use client";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
    const router = useRouter();
    const [form, setForm] = useState({ email: "", password: "" });
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [generalError, setGeneralError] = useState("");
    const [loading, setLoading] = useState(false);

    function validate() {
        const errs: Record<string, string> = {};
        if (!form.email.trim()) errs.email = "Email is required";
        else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = "Invalid email address";
        if (!form.password) errs.password = "Password is required";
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
            const res = await signIn("credentials", {
                redirect: false,
                email: form.email,
                password: form.password,
            });
            if (res?.ok) {
                router.push("/dashboard");
            } else {
                setGeneralError("Invalid email or password");
            }
        } catch {
            setGeneralError("Something went wrong. Please try again.");
        } finally {
            setLoading(false);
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
                top: "-20%",
                left: "-10%",
                width: "500px",
                height: "500px",
                borderRadius: "50%",
                background: "radial-gradient(circle, rgba(99, 102, 241, 0.08) 0%, transparent 70%)",
                pointerEvents: "none",
            }} />
            <div style={{
                position: "absolute",
                bottom: "-20%",
                right: "-10%",
                width: "500px",
                height: "500px",
                borderRadius: "50%",
                background: "radial-gradient(circle, rgba(167, 139, 250, 0.08) 0%, transparent 70%)",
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
                        Welcome back
                    </h1>
                    <p style={{
                        fontSize: "0.875rem",
                        color: "var(--color-text-muted)",
                    }}>
                        Sign in to your IssueTrack account
                    </p>
                </div>

                {/* Form card */}
                <div className="card-static" style={{ padding: "28px" }}>
                    <form onSubmit={handleSubmit} style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "20px",
                    }}>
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
                                    onChange={(e) => {
                                        setForm({ ...form, email: e.target.value });
                                        if (errors.email) setErrors({ ...errors, email: "" });
                                    }}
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
                                    placeholder="Enter your password"
                                    type="password"
                                    value={form.password}
                                    onChange={(e) => {
                                        setForm({ ...form, password: e.target.value });
                                        if (errors.password) setErrors({ ...errors, password: "" });
                                    }}
                                    autoComplete="current-password"
                                />
                            </div>
                            {errors.password && <p className="field-error">{errors.password}</p>}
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
                                    Signing in...
                                </>
                            ) : (
                                "Sign in"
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
                    Don&apos;t have an account?{" "}
                    <Link href="/auth/register" style={{
                        color: "var(--color-primary)",
                        textDecoration: "none",
                        fontWeight: 500,
                    }}>
                        Create one
                    </Link>
                </p>
            </div>
        </div>
    );
}
