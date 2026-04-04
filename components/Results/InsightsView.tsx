"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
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
            // Seed with confidence-based defaults
            return Object.fromEntries(
                claudeResponse.hypotheses.map((h) => [
                    h.emotion,
                    CONFIDENCE_DEFAULT_SCORE[h.confidence] ?? 5,
                ]),
            );
        },
    );

    // Debounced save — fires 800ms after last score change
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
        <div style={{ padding: "4px 20px 32px" }}>
            {/* Back button */}
            {backHref && (
                <Link
                    href={backHref}
                    style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 6,
                        color: "#5E6E42",
                        textDecoration: "none",
                        fontSize: 14,
                        fontWeight: 500,
                        marginBottom: 12,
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
                </Link>
            )}

            {/* Header */}
            <h1
                style={{
                    fontSize: 22,
                    fontWeight: 700,
                    color: "#253018",
                    margin: "0 0 4px",
                }}
            >
                Your insights
            </h1>
            {sensationMap && (
                <div
                    style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 6,
                        marginBottom: 16,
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
                            <div
                                key={r.regionId}
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 8,
                                    flexWrap: "wrap",
                                }}
                            >
                                <span
                                    style={{
                                        fontSize: 11,
                                        fontWeight: 700,
                                        color: "#C96B3F",
                                        background: "#C96B3F18",
                                        padding: "3px 10px",
                                        borderRadius: 999,
                                        flexShrink: 0,
                                    }}
                                >
                                    {REGION_SHORT[r.regionId] ?? r.regionId}
                                </span>
                                {parts.length > 0 && (
                                    <span
                                        style={{
                                            fontSize: 12,
                                            color: "#5E6E42",
                                        }}
                                    >
                                        {parts.join(" · ")}
                                    </span>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Claude banner */}
            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    background: "#FFFFFF",
                    borderRadius: 10,
                    padding: "10px 14px",
                    marginBottom: 20,
                    border: "1px solid #C8D4A8",
                }}
            >
                <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#C96B3F"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z" />
                </svg>
                <span
                    style={{ fontSize: 12, fontWeight: 500, color: "#C96B3F" }}
                >
                    Analyzed {regionCount} body region
                    {regionCount !== 1 ? "s" : ""}
                </span>
            </div>

            {/* Hypothesis cards — sorted by resonance score descending */}
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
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
                        />
                    ))}
            </div>

            {/* Summary card */}
            {(claudeResponse.how_you_felt ||
                claudeResponse.possible_causes?.length ||
                claudeResponse.symptoms?.length) && (
                <div
                    style={{
                        background: "#FFFFFF",
                        borderRadius: 16,
                        padding: 16,
                        boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
                        marginTop: 16,
                        display: "flex",
                        flexDirection: "column",
                        gap: 14,
                    }}
                >
                    {claudeResponse.how_you_felt && (
                        <div>
                            <p
                                style={{
                                    fontSize: 11,
                                    fontWeight: 700,
                                    color: "#8A9A6E",
                                    textTransform: "uppercase",
                                    letterSpacing: "0.6px",
                                    margin: "0 0 6px",
                                }}
                            >
                                How you felt
                            </p>
                            <p
                                style={{
                                    fontSize: 14,
                                    color: "#253018",
                                    lineHeight: 1.6,
                                    margin: 0,
                                }}
                            >
                                {claudeResponse.how_you_felt}
                            </p>
                        </div>
                    )}

                    {claudeResponse.symptoms?.length > 0 && (
                        <div>
                            <div
                                style={{
                                    height: 1,
                                    background: "#E8EDD6",
                                    marginBottom: 14,
                                }}
                            />
                            <p
                                style={{
                                    fontSize: 11,
                                    fontWeight: 700,
                                    color: "#8A9A6E",
                                    textTransform: "uppercase",
                                    letterSpacing: "0.6px",
                                    margin: "0 0 8px",
                                }}
                            >
                                Symptoms
                            </p>
                            <div
                                style={{
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: 6,
                                }}
                            >
                                {claudeResponse.symptoms.map((s, i) => (
                                    <div
                                        key={i}
                                        style={{
                                            display: "flex",
                                            gap: 8,
                                            alignItems: "flex-start",
                                        }}
                                    >
                                        <span
                                            style={{
                                                color: "#C96B3F",
                                                fontSize: 14,
                                                lineHeight: "1.5",
                                                flexShrink: 0,
                                            }}
                                        >
                                            ·
                                        </span>
                                        <span
                                            style={{
                                                fontSize: 13,
                                                color: "#5E6E42",
                                                lineHeight: 1.5,
                                            }}
                                        >
                                            {s}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {claudeResponse.possible_causes?.length > 0 && (
                        <div>
                            <div
                                style={{
                                    height: 1,
                                    background: "#E8EDD6",
                                    marginBottom: 14,
                                }}
                            />
                            <p
                                style={{
                                    fontSize: 11,
                                    fontWeight: 700,
                                    color: "#8A9A6E",
                                    textTransform: "uppercase",
                                    letterSpacing: "0.6px",
                                    margin: "0 0 8px",
                                }}
                            >
                                Possible causes
                            </p>
                            <div
                                style={{
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: 6,
                                }}
                            >
                                {claudeResponse.possible_causes.map((c, i) => (
                                    <div
                                        key={i}
                                        style={{
                                            display: "flex",
                                            gap: 8,
                                            alignItems: "flex-start",
                                        }}
                                    >
                                        <span
                                            style={{
                                                color: "#C96B3F",
                                                fontSize: 14,
                                                lineHeight: "1.5",
                                                flexShrink: 0,
                                            }}
                                        >
                                            ·
                                        </span>
                                        <span
                                            style={{
                                                fontSize: 13,
                                                color: "#5E6E42",
                                                lineHeight: 1.5,
                                            }}
                                        >
                                            {c}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Reflection prompt */}
            {claudeResponse.reflection_prompt && (
                <div
                    style={{
                        marginTop: 24,
                        padding: 16,
                        borderRadius: 12,
                        background: "#F3F6E9",
                        border: "1px solid #C8D4A8",
                    }}
                >
                    <p
                        style={{
                            fontSize: 11,
                            fontWeight: 700,
                            color: "#8A9A6E",
                            letterSpacing: "0.8px",
                            textTransform: "uppercase",
                            margin: "0 0 8px",
                        }}
                    >
                        Reflect
                    </p>
                    <p
                        style={{
                            fontSize: 14,
                            color: "#253018",
                            lineHeight: 1.6,
                            margin: 0,
                        }}
                    >
                        {claudeResponse.reflection_prompt}
                    </p>
                </div>
            )}

            {/* Medical note */}
            {claudeResponse.medical_note && (
                <p
                    style={{
                        marginTop: 16,
                        fontSize: 12,
                        color: "#8A9A6E",
                        lineHeight: 1.5,
                    }}
                >
                    {claudeResponse.medical_note}
                </p>
            )}
        </div>
    );
}
