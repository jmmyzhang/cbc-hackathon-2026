"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import Divider from "@mui/material/Divider";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import {
    ClaudeAnalysisResponse,
    SensationMap,
    UserConfirmations,
} from "@/lib/types";
import HypothesisCard from "./HypothesisCard";

const CONFIDENCE_DEFAULT_SCORE: Record<string, number> = {
    high: 8,
    medium: 5,
    low: 3,
};

interface Props {
    claudeResponse: ClaudeAnalysisResponse;
    sensationMap?: SensationMap;
    backHref?: string;
    backLabel?: string;
    sessionId?: string;
    initialConfirmations?: UserConfirmations;
}

const REGION_SHORT: Record<string, string> = {
    head: "Head",
    neck: "Neck",
    chest: "Chest",
    "left-shoulder": "L. Shoulder",
    "right-shoulder": "R. Shoulder",
    "left-arm": "L. Arm",
    "right-arm": "R. Arm",
    stomach: "Stomach",
    "left-hand": "L. Hand",
    "right-hand": "R. Hand",
    "upper-back": "Upper Back",
    "lower-back": "Lower Back",
    hips: "Hips",
    "left-leg": "L. Leg",
    "right-leg": "R. Leg",
    "left-foot": "L. Foot",
    "right-foot": "R. Foot",
};

export default function InsightsView({
    claudeResponse,
    sensationMap,
    backHref,
    backLabel,
    sessionId,
    initialConfirmations,
}: Props) {
    const regionCount = sensationMap?.regions.length ?? 0;

    const [confirmations, setConfirmations] = useState<UserConfirmations>(
        () => {
            if (
                initialConfirmations &&
                Object.keys(initialConfirmations).length > 0
            ) {
                return initialConfirmations;
            }
            return Object.fromEntries(
                claudeResponse.hypotheses.map((h) => [
                    h.emotion,
                    CONFIDENCE_DEFAULT_SCORE[h.confidence] ?? 5,
                ]),
            );
        },
    );

    const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const isFirstRender = useRef(true);

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }
        if (!sessionId) return;
        if (saveTimer.current) clearTimeout(saveTimer.current);
        saveTimer.current = setTimeout(() => {
            fetch(`/api/sessions/${sessionId}/confirmations`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ confirmations }),
            });
        }, 800);
        return () => {
            if (saveTimer.current) clearTimeout(saveTimer.current);
        };
    }, [confirmations, sessionId]);

    return (
        <Box sx={{ px: 2.5, pt: 0.5, pb: 4 }}>
            {/* Back link */}
            {backHref && (
                <Box
                    component={Link}
                    href={backHref}
                    sx={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 0.75,
                        color: "text.secondary",
                        textDecoration: "none",
                        fontSize: 14,
                        fontWeight: 500,
                        mb: 1.5,
                        "&:hover": { color: "text.primary" },
                    }}
                >
                    <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <path d="M19 12H5M12 5l-7 7 7 7" />
                    </svg>
                    {backLabel ?? "Back"}
                </Box>
            )}

            <Typography variant="h5" sx={{ fontWeight: 500, mb: 0.5 }}>
                Your insights
            </Typography>

            {sensationMap && (
                <Box
                    sx={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 0.75,
                        mb: 2,
                    }}
                >
                    {sensationMap.regions.map((r) => {
                        const parts = [
                            ...(Array.isArray(r.quality)
                                ? r.quality
                                : r.quality
                                  ? [r.quality]
                                  : []),
                            ...(Array.isArray(r.intensity)
                                ? r.intensity
                                : r.intensity
                                  ? [r.intensity]
                                  : []),
                            ...(Array.isArray(r.movement)
                                ? r.movement
                                : r.movement
                                  ? [r.movement]
                                  : []),
                        ];
                        return (
                            <Box
                                key={r.regionId}
                                sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 1,
                                    flexWrap: "wrap",
                                }}
                            >
                                <Chip
                                    label={
                                        REGION_SHORT[r.regionId] ?? r.regionId
                                    }
                                    size="small"
                                    sx={{
                                        height: 24,
                                        fontSize: 11,
                                        fontWeight: 500,
                                        bgcolor: "#F0DDD8",
                                        color: "#A06030",
                                        borderRadius: 999,
                                        "& .MuiChip-label": { px: 1.25 },
                                        flexShrink: 0,
                                    }}
                                />
                                {parts.length > 0 && (
                                    <Typography
                                        variant="body2"
                                        sx={{ color: "text.secondary" }}
                                    >
                                        {parts.join(" · ")}
                                    </Typography>
                                )}
                            </Box>
                        );
                    })}
                </Box>
            )}

            {/* Claude banner */}
            <Paper
                variant="outlined"
                sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    px: 1.75,
                    py: 1.25,
                    mb: 2.5,
                    borderRadius: 2.5,
                    bgcolor: "#FAF5F2",
                    borderColor: "#F0DDD8",
                }}
            >
                <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#A06030"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z" />
                </svg>
                <Typography
                    variant="body2"
                    sx={{ fontWeight: 500, color: "#A06030" }}
                >
                    Analyzed {regionCount} body region
                    {regionCount !== 1 ? "s" : ""}
                </Typography>
            </Paper>

            {/* Hypothesis cards — sorted by resonance score descending */}
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                {[...claudeResponse.hypotheses]
                    .sort((a, b) => {
                        const aScore =
                            confirmations[a.emotion] ??
                            CONFIDENCE_DEFAULT_SCORE[a.confidence] ??
                            5;
                        const bScore =
                            confirmations[b.emotion] ??
                            CONFIDENCE_DEFAULT_SCORE[b.confidence] ??
                            5;
                        return bScore - aScore;
                    })
                    .map((h, i) => (
                        <HypothesisCard
                            key={h.emotion}
                            hypothesis={h}
                            index={i}
                            score={
                                confirmations[h.emotion] ??
                                CONFIDENCE_DEFAULT_SCORE[h.confidence] ??
                                5
                            }
                            onScoreChange={(s) =>
                                setConfirmations((prev) => ({
                                    ...prev,
                                    [h.emotion]: s,
                                }))
                            }
                            isTop={i === 0}
                        />
                    ))}
            </Box>

            {/* Summary card */}
            {(claudeResponse.how_you_felt ||
                claudeResponse.possible_causes?.length ||
                claudeResponse.symptoms?.length) && (
                <Card sx={{ mt: 2 }}>
                    <CardContent
                        sx={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 1.75,
                            "&:last-child": { pb: 2 },
                        }}
                    >
                        {claudeResponse.how_you_felt && (
                            <Box>
                                <Typography
                                    variant="caption"
                                    sx={{
                                        display: "block",
                                        fontWeight: 400,
                                        color: "text.disabled",
                                        textTransform: "uppercase",
                                        letterSpacing: "0.6px",
                                        mb: 0.75,
                                    }}
                                >
                                    How you felt
                                </Typography>
                                <Typography
                                    variant="body2"
                                    sx={{
                                        color: "text.primary",
                                        lineHeight: 1.6,
                                    }}
                                >
                                    {claudeResponse.how_you_felt}
                                </Typography>
                            </Box>
                        )}

                        {claudeResponse.symptoms?.length > 0 && (
                            <Box>
                                <Divider sx={{ mb: 1.75 }} />
                                <Typography
                                    variant="caption"
                                    sx={{
                                        display: "block",
                                        fontWeight: 400,
                                        color: "text.disabled",
                                        textTransform: "uppercase",
                                        letterSpacing: "0.6px",
                                        mb: 1,
                                    }}
                                >
                                    Symptoms
                                </Typography>
                                <Box
                                    sx={{
                                        display: "flex",
                                        flexDirection: "column",
                                        gap: 0.75,
                                    }}
                                >
                                    {claudeResponse.symptoms.map((s, i) => (
                                        <Box
                                            key={i}
                                            sx={{
                                                display: "flex",
                                                gap: 1,
                                                alignItems: "flex-start",
                                            }}
                                        >
                                            <Typography
                                                component="span"
                                                sx={{
                                                    color: "#A06030",
                                                    fontSize: 14,
                                                    lineHeight: "1.5",
                                                    flexShrink: 0,
                                                }}
                                            >
                                                ·
                                            </Typography>
                                            <Typography
                                                variant="body2"
                                                sx={{
                                                    color: "text.secondary",
                                                    lineHeight: 1.5,
                                                }}
                                            >
                                                {s}
                                            </Typography>
                                        </Box>
                                    ))}
                                </Box>
                            </Box>
                        )}

                        {claudeResponse.possible_causes?.length > 0 && (
                            <Box>
                                <Divider sx={{ mb: 1.75 }} />
                                <Typography
                                    variant="caption"
                                    sx={{
                                        display: "block",
                                        fontWeight: 400,
                                        color: "text.disabled",
                                        textTransform: "uppercase",
                                        letterSpacing: "0.6px",
                                        mb: 1,
                                    }}
                                >
                                    Possible causes
                                </Typography>
                                <Box
                                    sx={{
                                        display: "flex",
                                        flexDirection: "column",
                                        gap: 0.75,
                                    }}
                                >
                                    {claudeResponse.possible_causes.map(
                                        (c, i) => (
                                            <Box
                                                key={i}
                                                sx={{
                                                    display: "flex",
                                                    gap: 1,
                                                    alignItems: "flex-start",
                                                }}
                                            >
                                                <Typography
                                                    component="span"
                                                    sx={{
                                                        color: "#A06030",
                                                        fontSize: 14,
                                                        lineHeight: "1.5",
                                                        flexShrink: 0,
                                                    }}
                                                >
                                                    ·
                                                </Typography>
                                                <Typography
                                                    variant="body2"
                                                    sx={{
                                                        color: "text.secondary",
                                                        lineHeight: 1.5,
                                                    }}
                                                >
                                                    {c}
                                                </Typography>
                                            </Box>
                                        ),
                                    )}
                                </Box>
                            </Box>
                        )}
                    </CardContent>
                </Card>
            )}

            {/* Reflection prompt */}
            {claudeResponse.reflection_prompt && (
                <Paper
                    variant="outlined"
                    sx={{
                        mt: 3,
                        p: 2,
                        borderRadius: 3,
                        bgcolor: "#FAF5F2",
                        borderColor: "#F0DDD8",
                    }}
                >
                    <Typography
                        variant="caption"
                        sx={{
                            display: "block",
                            fontWeight: 400,
                            color: "text.disabled",
                            letterSpacing: "0.8px",
                            textTransform: "uppercase",
                            mb: 1,
                        }}
                    >
                        Reflect
                    </Typography>
                    <Typography
                        variant="body2"
                        sx={{ color: "text.primary", lineHeight: 1.6 }}
                    >
                        {claudeResponse.reflection_prompt}
                    </Typography>
                </Paper>
            )}

            {claudeResponse.medical_note && (
                <Typography
                    variant="caption"
                    sx={{
                        display: "block",
                        mt: 2,
                        color: "text.disabled",
                        lineHeight: 1.5,
                    }}
                >
                    {claudeResponse.medical_note}
                </Typography>
            )}
        </Box>
    );
}
