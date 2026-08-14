"use client";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { usePathname } from "next/navigation";
import { useState } from "react";

export default function Navbar() {
    const { data: session, status } = useSession();
    const pathname = usePathname();
    const [mobileOpen, setMobileOpen] = useState(false);

    // Hide navbar on auth pages
    if (pathname?.startsWith("/auth")) return null;

    const navLinks = [
        { href: "/dashboard", label: "Dashboard", icon: "📊" },
        { href: "/issues", label: "Issues", icon: "📋" },
    ];

    const isActive = (href: string) => pathname === href || pathname?.startsWith(href + "/");

    return (
        <nav className="glass" style={{
            position: "sticky",
            top: 0,
            zIndex: 40,
            borderTop: "none",
            borderLeft: "none",
            borderRight: "none",
            borderBottom: "1px solid var(--color-border)",
        }}>
            <div className="container-app" style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                height: "64px",
            }}>
                {/* Logo */}
                <Link href="/" style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    textDecoration: "none",
                    color: "var(--color-text-primary)",
                    fontWeight: 700,
                    fontSize: "1.125rem",
                    letterSpacing: "-0.02em",
                }}>
                    <span style={{
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        width: "32px",
                        height: "32px",
                        borderRadius: "8px",
                        background: "linear-gradient(135deg, var(--color-primary), var(--color-accent))",
                        fontSize: "0.875rem",
                    }}>
                        🐛
                    </span>
                    <span className="text-gradient">IssueTrack</span>
                </Link>

                {/* Desktop nav links */}
                <div style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "4px",
                }} className="nav-links-desktop">
                    {status === "authenticated" && navLinks.map((link) => (
                        <Link
                            key={link.href}
                            href={link.href}
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "6px",
                                padding: "8px 16px",
                                borderRadius: "8px",
                                fontSize: "0.875rem",
                                fontWeight: 500,
                                textDecoration: "none",
                                transition: "all 0.2s ease",
                                color: isActive(link.href) ? "var(--color-primary)" : "var(--color-text-secondary)",
                                background: isActive(link.href) ? "var(--color-primary-muted)" : "transparent",
                            }}
                        >
                            <span style={{ fontSize: "0.875rem" }}>{link.icon}</span>
                            {link.label}
                        </Link>
                    ))}
                </div>

                {/* Auth section */}
                <div style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                }} className="nav-auth-desktop">
                    {status === "authenticated" ? (
                        <>
                            <div style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "8px",
                            }}>
                                <div style={{
                                    width: "32px",
                                    height: "32px",
                                    borderRadius: "50%",
                                    background: "linear-gradient(135deg, var(--color-primary), var(--color-accent))",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    fontSize: "0.75rem",
                                    fontWeight: 700,
                                    color: "white",
                                }}>
                                    {session?.user?.name?.[0]?.toUpperCase() || "U"}
                                </div>
                                <span style={{
                                    fontSize: "0.8125rem",
                                    color: "var(--color-text-secondary)",
                                    maxWidth: "120px",
                                    overflow: "hidden",
                                    textOverflow: "ellipsis",
                                    whiteSpace: "nowrap",
                                }} className="user-name-desktop">
                                    {session?.user?.name}
                                </span>
                            </div>
                            <button
                                onClick={() => signOut({ callbackUrl: "/" })}
                                className="btn btn-ghost btn-sm"
                                style={{ color: "var(--color-text-muted)" }}
                            >
                                Logout
                            </button>
                        </>
                    ) : status === "unauthenticated" ? (
                        <>
                            <Link href="/auth/login" className="btn btn-ghost btn-sm">
                                Login
                            </Link>
                            <Link href="/auth/register" className="btn btn-primary btn-sm">
                                Register
                            </Link>
                        </>
                    ) : null}
                </div>

                {/* Mobile hamburger */}
                <button
                    className="nav-mobile-toggle"
                    onClick={() => setMobileOpen(!mobileOpen)}
                    style={{
                        display: "none",
                        background: "none",
                        border: "none",
                        color: "var(--color-text-primary)",
                        fontSize: "1.5rem",
                        cursor: "pointer",
                        padding: "4px",
                    }}
                    aria-label="Toggle menu"
                >
                    {mobileOpen ? "✕" : "☰"}
                </button>
            </div>

            {/* Mobile menu */}
            {mobileOpen && (
                <div className="nav-mobile-menu animate-slide-down" style={{
                    display: "none",
                    flexDirection: "column",
                    padding: "8px 16px 16px",
                    borderTop: "1px solid var(--color-border)",
                    gap: "4px",
                }}>
                    {status === "authenticated" && navLinks.map((link) => (
                        <Link
                            key={link.href}
                            href={link.href}
                            onClick={() => setMobileOpen(false)}
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "8px",
                                padding: "10px 12px",
                                borderRadius: "8px",
                                fontSize: "0.9375rem",
                                textDecoration: "none",
                                color: isActive(link.href) ? "var(--color-primary)" : "var(--color-text-secondary)",
                                background: isActive(link.href) ? "var(--color-primary-muted)" : "transparent",
                            }}
                        >
                            <span>{link.icon}</span>
                            {link.label}
                        </Link>
                    ))}
                    <hr className="divider" style={{ margin: "8px 0" }} />
                    {status === "authenticated" ? (
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                            <span style={{ fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>
                                {session?.user?.name}
                            </span>
                            <button
                                onClick={() => { signOut({ callbackUrl: "/" }); setMobileOpen(false); }}
                                className="btn btn-ghost btn-sm"
                            >
                                Logout
                            </button>
                        </div>
                    ) : (
                        <div style={{ display: "flex", gap: "8px" }}>
                            <Link href="/auth/login" className="btn btn-secondary btn-sm" style={{ flex: 1 }}
                                  onClick={() => setMobileOpen(false)}>
                                Login
                            </Link>
                            <Link href="/auth/register" className="btn btn-primary btn-sm" style={{ flex: 1 }}
                                  onClick={() => setMobileOpen(false)}>
                                Register
                            </Link>
                        </div>
                    )}
                </div>
            )}

            <style jsx>{`
                @media (max-width: 768px) {
                    .nav-links-desktop { display: none !important; }
                    .nav-auth-desktop { display: none !important; }
                    .nav-mobile-toggle { display: block !important; }
                    .nav-mobile-menu { display: flex !important; }
                    .user-name-desktop { display: none !important; }
                }
            `}</style>
        </nav>
    );
}
