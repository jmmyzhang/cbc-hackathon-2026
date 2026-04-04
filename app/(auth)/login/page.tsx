"use client";

import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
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
                        bgcolor: "primary.main",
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

            {/* Acceptance checkbox */}
            <FormControlLabel
                sx={{ width: "100%", maxWidth: 360, mb: 2.5, alignItems: "flex-start" }}
                control={
                    <Checkbox
                        checked={accepted}
                        onChange={e => setAccepted(e.target.checked)}
                        size="small"
                        color="primary"
                        sx={{ mt: "-2px" }}
                    />
                }
                label={
                    <Typography variant="caption" sx={{ lineHeight: 1.4 }}>
                        I understand Soma is not a medical or therapeutic tool
                    </Typography>
                }
            />

            {submitted ? (
                <Box sx={{ textAlign: "center" }}>
                    <Typography sx={{ fontSize: 40, mb: 2 }} aria-hidden="true">📬</Typography>
                    <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                        Check your email
                    </Typography>
                    <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        We sent a magic link to <strong>{email}</strong>. Tap it to sign in.
                    </Typography>
                </Box>
            ) : (
                <Stack
                    component="form"
                    onSubmit={handleSubmit}
                    spacing={2}
                    sx={{ width: "100%", maxWidth: 360 }}
                >
                    <TextField
                        id="email"
                        type="email"
                        label="Email address"
                        required
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        fullWidth
                        error={!!error}
                        helperText={error ?? undefined}
                        inputProps={{ "aria-label": "Email address" }}
                        FormHelperTextProps={{ role: "alert" } as React.ComponentProps<typeof import("@mui/material/FormHelperText").default>}
                    />

                    <Button
                        type="submit"
                        variant="contained"
                        color="primary"
                        fullWidth
                        size="large"
                        disabled={loading || !email || !accepted}
                        aria-label="Send magic link"
                    >
                        {loading ? "Sending…" : "Send magic link"}
                    </Button>
                </Stack>
            )}
        </Stack>
    );
}

export default function LoginPage() {
    return (
        <Suspense>
            <LoginForm />
        </Suspense>
    );
}
