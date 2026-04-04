"use client";

import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

function LoginForm() {
    const searchParams = useSearchParams();
    const authFailed = searchParams.get("error") === "auth";

    const [email, setEmail] = useState("");
    const [submitted, setSubmitted] = useState(false);
    const [error, setError] = useState<string | null>(
        authFailed ? "Magic link expired or invalid. Try again." : null,
    );
    const [loading, setLoading] = useState(false);
    const [accepted, setAccepted] = useState(false);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setLoading(true);
        setError(null);

        const supabase = createClient();
        const { error } = await supabase.auth.signInWithOtp({
            email,
            options: {
                // Route group (auth) is stripped from the URL — route lives at /callback not /auth/callback
                emailRedirectTo: `${window.location.origin}/callback`,
            },
        });

        if (error) {
            setError(error.message);
            setLoading(false);
            return;
        }

        setSubmitted(true);
        setLoading(false);
    }

    return (
        <div
            style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                minHeight: "80dvh",
                padding: "0 24px",
            }}
        >
            {/* Logo */}
            <div style={{ marginBottom: 32, textAlign: "center" }}>
                <div
                    style={{
                        width: 64,
                        height: 64,
                        borderRadius: 20,
                        background: "#C96B3F",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 28,
                        margin: "0 auto 16px",
                    }}
                    aria-hidden="true"
                >
                    🫀
                </div>
                <h1
                    style={{
                        fontSize: 24,
                        fontWeight: 700,
                        color: "#253018",
                        margin: 0,
                    }}
                >
                    BodyMap
                </h1>
                <p
                    style={{
                        fontSize: 14,
                        color: "#5E6E42",
                        margin: "6px 0 0",
                    }}
                >
                    Explore body sensations. Understand emotions.
                </p>
            </div>

            {/* Disclaimer */}
            <div
                style={{
                    width: "100%",
                    maxWidth: 360,
                    background: "#F3F6E9",
                    border: "1px solid #C8D4A8",
                    borderRadius: 12,
                    padding: 14,
                    fontSize: 12,
                    color: "#5E6E42",
                    marginBottom: 12,
                    lineHeight: 1.5,
                }}
            >
                BodyMap helps you explore connections between body sensations
                and emotions. It is{" "}
                <strong>not a medical or therapeutic tool</strong>. If
                you&apos;re in crisis, please reach out to a professional.
            </div>

            {/* Acceptance checkbox */}
            <label
                style={{
                    width: "100%",
                    maxWidth: 360,
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    marginBottom: 20,
                    cursor: "pointer",
                }}
            >
                <input
                    type="checkbox"
                    checked={accepted}
                    onChange={e => setAccepted(e.target.checked)}
                    style={{
                        width: 18, height: 18, flexShrink: 0,
                        accentColor: "#C96B3F", cursor: "pointer",
                    }}
                />
                <span style={{ fontSize: 12, color: "#5E6E42", lineHeight: 1.4 }}>
                    I understand BodyMap is not a medical or therapeutic tool
                </span>
            </label>

            {submitted ? (
                <div style={{ textAlign: "center" }}>
                    <div
                        style={{ fontSize: 40, marginBottom: 16 }}
                        aria-hidden="true"
                    >
                        📬
                    </div>
                    <h2
                        style={{
                            fontSize: 18,
                            fontWeight: 600,
                            color: "#253018",
                            marginBottom: 8,
                        }}
                    >
                        Check your email
                    </h2>
                    <p style={{ fontSize: 14, color: "#5E6E42" }}>
                        We sent a magic link to <strong>{email}</strong>. Tap it
                        to sign in.
                    </p>
                </div>
            ) : (
                <form
                    onSubmit={handleSubmit}
                    style={{ width: "100%", maxWidth: 360 }}
                >
                    <label
                        htmlFor="email"
                        style={{
                            display: "block",
                            fontSize: 14,
                            fontWeight: 600,
                            color: "#253018",
                            marginBottom: 8,
                        }}
                    >
                        Email address
                    </label>
                    <input
                        id="email"
                        type="email"
                        required
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        style={{
                            width: "100%",
                            height: 48,
                            padding: "0 16px",
                            borderRadius: 12,
                            fontSize: 16,
                            color: "#253018",
                            border: "1.5px solid #C8D4A8",
                            background: "#FFFFFF",
                            outline: "none",
                            boxSizing: "border-box",
                            fontFamily: "inherit",
                        }}
                        aria-label="Email address"
                    />

                    {error && (
                        <p
                            role="alert"
                            style={{
                                marginTop: 8,
                                fontSize: 13,
                                color: "#C0392B",
                            }}
                        >
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={loading || !email || !accepted}
                        style={{
                            marginTop: 16,
                            width: "100%",
                            height: 52,
                            borderRadius: 14,
                            border: "none",
                            background: "#C96B3F",
                            color: "#FFFFFF",
                            fontSize: 16,
                            fontWeight: 700,
                            fontFamily: "inherit",
                            cursor:
                                loading || !email || !accepted ? "not-allowed" : "pointer",
                            opacity: loading || !email || !accepted ? 0.55 : 1,
                            transition: "opacity 150ms ease",
                        }}
                        aria-label="Send magic link"
                    >
                        {loading ? "Sending…" : "Send magic link"}
                    </button>
                </form>
            )}
        </div>
    );
}

export default function LoginPage() {
    return (
        <Suspense>
            <LoginForm />
        </Suspense>
    );
}
