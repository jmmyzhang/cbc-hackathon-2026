"use client";

import { useEffect, useRef, useState } from "react";
import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { createClient } from "@/lib/supabase/client";

function LoginForm() {
    const emailRef = useRef<HTMLInputElement>(null);
    const [emailFilled, setEmailFilled] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [submittedEmail, setSubmittedEmail] = useState("");
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        if (params.get("error") === "auth") {
            setError("Magic link expired or invalid. Try again.");
        }
    }, []);
    const [loading, setLoading] = useState(false);
    const [accepted, setAccepted] = useState(false);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        const email = emailRef.current?.value ?? "";
        if (!email) return;
        setLoading(true);
        setError(null);

        const supabase = createClient();
        const { error } = await supabase.auth.signInWithOtp({
            email,
            options: {
                emailRedirectTo: `${window.location.origin}/callback`,
            },
        });

        if (error) {
            setError(error.message);
            setLoading(false);
            return;
        }

        setSubmittedEmail(email);
        setSubmitted(true);
        setLoading(false);
    }

    return (
        <Stack
            alignItems="center"
            justifyContent="center"
            sx={{ minHeight: "80dvh", px: 3 }}
        >
            {/* Logo */}
            <Box sx={{ mb: 4, textAlign: "center" }}>
                <Box
                    sx={{
                        width: 64, height: 64, borderRadius: "20px",
                        bgcolor: "#2C1010",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        mx: "auto", mb: 2,
                    }}
                    aria-hidden="true"
                >
                    <img src="/soma-logo.svg" width={42} height={42} alt="" />
                </Box>
                <Typography variant="h5" sx={{ fontWeight: 700, mb: 0.75 }}>
                    Soma
                </Typography>
                <Typography variant="body2" sx={{ color: "text.secondary" }}>
                    Explore body sensations. Understand emotions.
                </Typography>
            </Box>

            {/* Disclaimer */}
            <Paper
                variant="outlined"
                sx={{
                    width: "100%", maxWidth: 360,
                    p: 1.75, mb: 1.5, borderRadius: 3,
                    bgcolor: "background.paper",
                    fontSize: 12, color: "text.secondary", lineHeight: 1.5,
                }}
            >
                <Typography variant="caption" sx={{ lineHeight: 1.5 }}>
                    Soma helps you explore connections between body sensations and emotions.
                    It is <strong>not a medical or therapeutic tool</strong>. If you&apos;re in crisis,
                    please reach out to a professional.
                </Typography>
            </Paper>

            {/* Acceptance checkbox — native for reliable mobile touch */}
            <label style={{ display: 'flex', alignItems: 'flex-start', gap: 10, cursor: 'pointer', width: '100%', maxWidth: 360, marginBottom: 20 }}>
                <input
                    type="checkbox"
                    checked={accepted}
                    onChange={e => setAccepted(e.target.checked)}
                    style={{ width: 18, height: 18, marginTop: 1, accentColor: '#A06030', flexShrink: 0, cursor: 'pointer', display: 'block' }}
                />
                <span style={{ fontSize: 12, color: '#9E4F4F', lineHeight: 1.4 }}>
                    I understand Soma is not a medical or therapeutic tool
                </span>
            </label>

            {submitted ? (
                <Box sx={{ textAlign: "center" }}>
                    <Typography sx={{ fontSize: 40, mb: 2 }} aria-hidden="true">📬</Typography>
                    <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                        Check your email
                    </Typography>
                    <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        We sent a magic link to <strong>{submittedEmail}</strong>. Tap it to sign in.
                    </Typography>
                </Box>
            ) : (
                <form
                    onSubmit={handleSubmit}
                    style={{ width: "100%", maxWidth: 360, display: "flex", flexDirection: "column", gap: 12 }}
                >
                    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                        <label htmlFor="email" style={{ fontSize: 13, color: '#9E4F4F', fontWeight: 500 }}>
                            Email address
                        </label>
                        <input
                            ref={emailRef}
                            id="email"
                            type="text"
                            inputMode="email"
                            autoComplete="email"
                            autoCapitalize="none"
                            autoCorrect="off"
                            spellCheck={false}
                            onChange={(e) => setEmailFilled(e.target.value.length > 0)}
                            placeholder="you@example.com"
                            required
                            style={{
                                width: "100%",
                                padding: "12px 14px",
                                fontSize: 16,
                                color: "#2C1010",
                                background: "#FFFFFF",
                                border: `1px solid ${error ? '#A84040' : '#F0DDD8'}`,
                                borderRadius: 12,
                                outline: "none",
                                boxSizing: "border-box",
                            }}
                        />
                        {error && (
                            <span role="alert" style={{ fontSize: 12, color: '#A84040' }}>{error}</span>
                        )}
                    </div>

                    <button
                        type="submit"
                        disabled={loading || !emailFilled || !accepted}
                        style={{
                            width: "100%",
                            height: 52,
                            fontSize: 15,
                            fontWeight: 500,
                            color: "#F0DDD8",
                            background: (loading || !emailFilled || !accepted) ? "rgba(44,16,16,0.25)" : "#2C1010",
                            border: "none",
                            borderRadius: 12,
                            cursor: (loading || !emailFilled || !accepted) ? "not-allowed" : "pointer",
                            transition: "background 150ms ease",
                        }}
                    >
                        {loading ? "Sending…" : "Send magic link"}
                    </button>
                </form>
            )}
        </Stack>
    );
}

export default function LoginPage() {
    return <LoginForm />;
}
