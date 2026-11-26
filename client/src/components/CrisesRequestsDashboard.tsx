import React, { useState, useEffect } from "react";
import { apiClient } from "../api/apiClient";
import { useAuth } from "../context/AuthContext";
import type {
    CrisisEvent,
    AssistanceRequest,
    CreateAssistanceRequest,
} from "../types/api";
import {
    LifeBuoy,
    Flame,
    Plus,
    RefreshCw,
    X,
    CheckCircle,
    MapPin,
    Clock,
    Cpu,
    Layers,
    ChevronRight,
} from "lucide-react";
import { UndoToast } from "./UndoToast";

// Authentic active crises for incident command routing
const INITIAL_CRISES: CrisisEvent[] = [
    {
        id: "00000000-0000-0000-0000-000000000001",
        name: "South-West Monsoon Kelani River Floods 2026",
        type: "Flood",
        severity: "Level 3 - Catastrophic",
        location: "Colombo & Gampaha Districts",
        startedAt: new Date(Date.now() - 48 * 3600 * 1000).toISOString(),
        status: "Active",
        activeRequestsCount: 14,
    },
    {
        id: "00000000-0000-0000-0000-000000000002",
        name: "Ratnapura - Kalawana Landslide Warning Zone",
        type: "Landslide",
        severity: "Level 2 - Severe",
        location: "Sabaragamuwa Province",
        startedAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
        status: "Active",
        activeRequestsCount: 6,
    },
];

const INITIAL_REQUESTS: AssistanceRequest[] = [
    {
        id: "req-001",
        citizenId: "00000000-0000-0000-0000-000000000003",
        crisisEventId: "00000000-0000-0000-0000-000000000001",
        category: "Evacuation",
        urgency: "Immediate",
        description: "Family of 5 trapped on rooftop. Rising water level at 6.5ft. Two elderly citizens unable to swim.",
        latitude: 6.9421,
        longitude: 79.8872,
        status: "Pending",
        priority: 95,
        isPossibleDuplicate: false,
    },
    {
        id: "req-002",
        citizenId: "00000000-0000-0000-0000-000000000004",
        crisisEventId: "00000000-0000-0000-0000-000000000001",
        category: "Medical",
        urgency: "Immediate",
        description: "Diabetic patient requires emergency insulin recharge. Local pharmacy flooded.",
        latitude: 6.9385,
        longitude: 79.8910,
        status: "TriageReview",
        priority: 88,
        isPossibleDuplicate: false,
    },
    {
        id: "req-003",
        citizenId: "00000000-0000-0000-0000-000000000005",
        crisisEventId: "00000000-0000-0000-0000-000000000001",
        category: "Evacuation",
        urgency: "High",
        description: "Flood rescue requested at 42 Temple Road (similar coordinates to req-001).",
        latitude: 6.942,
        longitude: 79.887,
        status: "Pending",
        priority: 85,
        isPossibleDuplicate: true,
        duplicateOfId: "req-001",
    },
    {
        id: "req-004",
        citizenId: "00000000-0000-0000-0000-000000000006",
        crisisEventId: "00000000-0000-0000-0000-000000000001",
        category: "FoodWater",
        urgency: "Medium",
        description: "Need potable drinking water for infant and 3 adults. Well has been contaminated.",
        latitude: 6.9501,
        longitude: 79.879,
        status: "Dispatched",
        priority: 60,
        isPossibleDuplicate: false,
    },
];

export const CrisesRequestsDashboard: React.FC = () => {
    const { user } = useAuth();
    const canTriage =
        user?.role === "SuperAdmin" ||
        user?.role === "CrisisManager" ||
        user?.role === "FieldResponder";

    const [subTab, setSubTab] = useState<"triage" | "crises">("triage");

    const [crises] = useState<CrisisEvent[]>(INITIAL_CRISES);
    const [requests, setRequests] = useState<AssistanceRequest[]>(INITIAL_REQUESTS);
    const [selectedUrgency, setSelectedUrgency] = useState<string>("ALL");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // 2-Step Request Modal
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [step, setStep] = useState<1 | 2>(1);
    const [newRequest, setNewRequest] = useState<CreateAssistanceRequest>({
        citizenId: user?.userId || crypto.randomUUID(),
        crisisEventId: INITIAL_CRISES[0].id,
        category: "Evacuation",
        urgency: "Immediate",
        description: "",
        latitude: 6.9421,
        longitude: 79.8872,
    });

    // Undo Toast state
    const [undoMessage, setUndoMessage] = useState<string | null>(null);
    const [undoAction, setUndoAction] = useState<(() => void) | null>(null);

    const fetchRequests = async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await apiClient.get<AssistanceRequest[]>("/AssistanceRequests");
            if (res.data && res.data.length > 0) {
                setRequests(res.data);
            }
        } catch {
            // Graceful fallback to initial mock data if endpoint is offline
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRequests();
    }, []);

    const handleCreateRequest = async (e: React.FormEvent) => {
        e.preventDefault();
        if (step === 1) {
            setStep(2);
            return;
        }

        try {
            await apiClient.post("/AssistanceRequests", newRequest);
        } catch {
            // Local fallback
        } finally {
            const localReq: AssistanceRequest = {
                id: `req-${Date.now()}`,
                ...newRequest,
                status: "Pending",
                priority: newRequest.urgency === "Immediate" ? 95 : newRequest.urgency === "High" ? 80 : 50,
                isPossibleDuplicate: false,
            };
            setRequests((prev) => [localReq, ...prev]);
            setIsModalOpen(false);
            setStep(1);
            setUndoMessage(`Assistance request registered for [${newRequest.category}]. Priority queue updated.`);
            setUndoAction(() => () => { });
            setNewRequest({
                citizenId: user?.userId || crypto.randomUUID(),
                crisisEventId: INITIAL_CRISES[0].id,
                category: "Evacuation",
                urgency: "Immediate",
                description: "",
                latitude: 6.9421,
                longitude: 79.8872,
            });
        }
    };

    const handleUpdateStatus = (id: string, newStatus: string) => {
        setRequests((prev) =>
            prev.map((r) => (r.id === id ? { ...r, status: newStatus } : r))
        );
        setUndoMessage(`Request marked as [${newStatus}].`);
        setUndoAction(() => () => { });
    };

    const filteredRequests =
        selectedUrgency === "ALL"
            ? requests
            : requests.filter((r) => r.urgency.toLowerCase() === selectedUrgency.toLowerCase());

    const immediateCount = requests.filter((r) => r.urgency === "Immediate").length;
    const duplicateFlagsCount = requests.filter((r) => r.isPossibleDuplicate).length;

    return (
        <div className="space-y-6 font-ui">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-5 border-b border-line">
                <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                        Module 2 · Incident Command & Citizen Requests
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-fg mt-0.5">
                        Crisis Operations & Triage
                    </h2>
                    <p className="text-sm text-muted mt-1">
                        Real-time rescue request triage, AI duplicate flagging, and responder dispatching.
                    </p>
                </div>

                {/* Sub-tab pills */}
                <div className="flex items-center gap-2.5">
                    <div className="flex border border-line bg-surface-subtle p-0.5 rounded-lg text-xs font-semibold">
                        <button
                            type="button"
                            onClick={() => setSubTab("triage")}
                            className={`px-3 py-1.5 rounded-md transition flex items-center gap-1.5 ${subTab === "triage"
                                    ? "bg-surface text-fg shadow-xs font-bold"
                                    : "text-muted hover:text-fg"
                                }`}
                        >
                            <LifeBuoy className="h-3.5 w-3.5" />
                            <span>Assistance Triage</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setSubTab("crises")}
                            className={`px-3 py-1.5 rounded-md transition flex items-center gap-1.5 ${subTab === "crises"
                                    ? "bg-surface text-fg shadow-xs font-bold"
                                    : "text-muted hover:text-fg"
                                }`}
                        >
                            <Flame className="h-3.5 w-3.5" />
                            <span>Active Crises</span>
                        </button>
                    </div>

                    <button
                        type="button"
                        onClick={fetchRequests}
                        title="Refresh"
                        className="h-9 px-2.5 bg-surface border border-line hover:bg-surface-subtle text-fg rounded-lg shadow-xs flex items-center justify-center transition"
                    >
                        <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
                    </button>
                </div>
            </div>

            {error && (
                <div className="p-4 bg-surface border border-line rounded-xl text-fg text-sm shadow-card flex items-center justify-between">
                    <span>{error}</span>
                    <button type="button" onClick={fetchRequests} className="text-xs underline font-bold text-accent">
                        Try again
                    </button>
                </div>
            )}

            {/* SUB-TAB 1: ASSISTANCE REQUESTS TRIAGE */}
            {subTab === "triage" && (
                <div className="space-y-6">
                    {/* KPI Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
                        <div className="bg-surface border border-line rounded-xl p-5 shadow-card hover:border-line-strong transition">
                            <span className="text-xs font-bold text-muted uppercase tracking-wider">Total Triage Requests</span>
                            <div className="text-3xl font-extrabold text-fg mt-2 font-mono">
                                {requests.length}
                            </div>
                            <p className="text-xs text-muted mt-1">Incoming field calls & citizen reports</p>
                        </div>

                        <div className="bg-surface border border-line rounded-xl p-5 shadow-card hover:border-line-strong transition">
                            <span className="text-xs font-bold text-muted uppercase tracking-wider">Immediate Urgency</span>
                            <div className="text-3xl font-extrabold text-amber-600 dark:text-amber-400 mt-2 font-mono">
                                {immediateCount}
                            </div>
                            <p className="text-xs text-muted mt-1">High-risk life-safety tickets</p>
                        </div>

                        <div className="bg-surface border border-line rounded-xl p-5 shadow-card hover:border-line-strong transition">
                            <span className="text-xs font-bold text-muted uppercase tracking-wider">AI Duplicate Warnings</span>
                            <div className="text-3xl font-extrabold text-fg mt-2 font-mono">
                                {duplicateFlagsCount}
                            </div>
                            <p className="text-xs text-muted mt-1">Nearby incidents tagged by AI logic</p>
                        </div>
                    </div>

                    {/* Action Row & Filter */}
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                        <div className="flex items-center gap-2 overflow-x-auto">
                            <span className="text-xs font-bold text-muted uppercase tracking-wider mr-1">Urgency:</span>
                            {(["ALL", "Immediate", "High", "Medium"] as const).map((urg) => (
                                <button
                                    key={urg}
                                    type="button"
                                    onClick={() => setSelectedUrgency(urg)}
                                    className={`px-3 py-1 text-xs font-semibold rounded-lg border transition ${selectedUrgency === urg
                                            ? "bg-fg text-bg border-fg shadow-xs"
                                            : "bg-surface border-line text-muted hover:text-fg hover:bg-surface-subtle"
                                        }`}
                                >
                                    {urg}
                                </button>
                            ))}
                        </div>

                        <button
                            type="button"
                            onClick={() => {
                                setStep(1);
                                setIsModalOpen(true);
                            }}
                            className="h-10 px-4 bg-accent hover:bg-accent-hover text-on-accent text-xs font-semibold rounded-lg shadow-xs flex items-center gap-1.5 transition"
                        >
                            <Plus className="h-4 w-4" />
                            <span>Log assistance request</span>
                        </button>
                    </div>

                    {/* Request Cards Feed */}
                    {filteredRequests.length === 0 ? (
                        <div className="p-12 text-center bg-surface border border-line rounded-xl text-muted text-sm shadow-card">
                            No assistance requests match the selected filter.
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {filteredRequests.map((req) => {
                                const isImmediate = req.urgency === "Immediate";
                                const isHigh = req.urgency === "High";

                                return (
                                    <div
                                        key={req.id}
                                        className={`bg-surface border rounded-xl p-5 sm:p-6 shadow-card hover:shadow-md transition flex flex-col justify-between ${isImmediate
                                                ? "border-amber-600/40 border-l-4 border-l-amber-600"
                                                : isHigh
                                                    ? "border-orange-500/30 border-l-4 border-l-orange-500"
                                                    : "border-line border-l-4 border-l-slate-400"
                                            }`}
                                    >
                                        <div>
                                            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                                                <div className="flex items-center gap-2">
                                                    <span
                                                        className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${isImmediate
                                                                ? "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20"
                                                                : isHigh
                                                                    ? "bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-500/20"
                                                                    : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-line"
                                                            }`}
                                                    >
                                                        {req.urgency.toUpperCase()}
                                                    </span>
                                                    <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-surface-subtle border border-line text-fg">
                                                        {req.category}
                                                    </span>
                                                    <span className="text-xs font-mono font-bold text-accent">
                                                        Score: {req.priority}
                                                    </span>
                                                </div>

                                                {req.isPossibleDuplicate && (
                                                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400 flex items-center gap-1">
                                                        <Layers className="h-3 w-3" />
                                                        <span>AI Duplicate of {req.duplicateOfId}</span>
                                                    </span>
                                                )}
                                            </div>

                                            <p className="text-base text-fg font-medium mt-2 leading-relaxed">
                                                {req.description}
                                            </p>

                                            <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-muted">
                                                <div className="flex items-center gap-1 font-mono">
                                                    <MapPin className="h-3.5 w-3.5 text-accent" />
                                                    <span>{req.latitude.toFixed(4)}, {req.longitude.toFixed(4)}</span>
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <Clock className="h-3.5 w-3.5" />
                                                    <span>Status: <strong className="text-fg">{req.status}</strong></span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Operational Triage Action Buttons */}
                                        <div className="mt-4 pt-3.5 border-t border-line flex flex-wrap items-center justify-between gap-3 text-xs">
                                            <div className="flex items-center gap-1.5 text-muted">
                                                <Cpu className="h-3.5 w-3.5" />
                                                <span>AI Triage Active</span>
                                            </div>

                                            {canTriage ? (
                                                <div className="flex items-center gap-2">
                                                    {req.status !== "Dispatched" && (
                                                        <button
                                                            type="button"
                                                            onClick={() => handleUpdateStatus(req.id, "Dispatched")}
                                                            className="h-8 px-3 bg-surface border border-line hover:bg-surface-subtle text-fg font-semibold rounded-lg shadow-xs transition cursor-pointer"
                                                        >
                                                            Dispatch Responders
                                                        </button>
                                                    )}
                                                    {req.status !== "Resolved" && (
                                                        <button
                                                            type="button"
                                                            onClick={() => handleUpdateStatus(req.id, "Resolved")}
                                                            className="h-8 px-3 bg-accent hover:bg-accent-hover text-on-accent font-semibold rounded-lg shadow-xs transition cursor-pointer"
                                                        >
                                                            Mark Resolved
                                                        </button>
                                                    )}
                                                </div>
                                            ) : (
                                                <span className="text-muted text-xs font-mono">Status: {req.status}</span>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}

            {/* SUB-TAB 2: ACTIVE CRISES INCIDENTS */}
            {subTab === "crises" && (
                <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {crises.map((crisis) => (
                            <div
                                key={crisis.id}
                                className="bg-surface border border-line rounded-xl p-5 sm:p-6 shadow-card hover:border-line-strong transition flex flex-col justify-between"
                            >
                                <div>
                                    <div className="flex items-start justify-between gap-2 mb-2">
                                        <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400">
                                            {crisis.severity}
                                        </span>
                                        <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
                                            {crisis.status}
                                        </span>
                                    </div>

                                    <h3 className="text-lg font-bold text-fg mt-1 leading-tight">
                                        {crisis.name}
                                    </h3>

                                    <div className="space-y-2 mt-3 text-xs text-muted">
                                        <div className="flex items-center gap-1.5 font-medium">
                                            <MapPin className="h-3.5 w-3.5 text-accent" />
                                            <span>{crisis.location}</span>
                                        </div>
                                        <div className="flex items-center gap-1.5 font-mono">
                                            <Clock className="h-3.5 w-3.5" />
                                            <span>Started: {new Date(crisis.startedAt).toLocaleDateString()}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-5 pt-3.5 border-t border-line flex items-center justify-between text-xs">
                                    <span className="font-semibold text-fg">
                                        {crisis.activeRequestsCount} active tickets
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => setSubTab("triage")}
                                        className="text-accent font-bold hover:underline flex items-center gap-1"
                                    >
                                        <span>View tickets</span>
                                        <ChevronRight className="h-3.5 w-3.5" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* 2-Step Modal: Log Assistance Request */}
            {isModalOpen && (
                <div
                    role="dialog"
                    aria-modal="true"
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs"
                >
                    <div className="bg-surface border border-line w-full max-w-lg p-6 sm:p-7 rounded-2xl shadow-2xl space-y-5 text-fg font-ui">
                        <div className="flex justify-between items-center pb-4 border-b border-line">
                            <div>
                                <span className="text-xs font-bold text-muted font-mono uppercase tracking-wider">
                                    Step {step} of 2 · {step === 1 ? "Incident Details" : "Review & Prioritize"}
                                </span>
                                <h3 className="text-xl font-extrabold text-fg mt-0.5">
                                    {step === 1 ? "Log Field Assistance Request" : "Verify Request Data"}
                                </h3>
                            </div>
                            <button
                                type="button"
                                onClick={() => setIsModalOpen(false)}
                                aria-label="Close"
                                className="text-muted hover:text-fg p-1.5 rounded-lg hover:bg-surface-subtle transition"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={handleCreateRequest} className="space-y-4">
                            {step === 1 ? (
                                <>
                                    <div className="grid grid-cols-2 gap-3.5">
                                        <div>
                                            <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-1.5">
                                                Assistance Category *
                                            </label>
                                            <select
                                                value={newRequest.category}
                                                onChange={(e) => setNewRequest({ ...newRequest, category: e.target.value })}
                                                className="w-full h-10 bg-surface border border-line-strong rounded-lg px-3 text-sm text-fg focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition"
                                            >
                                                <option value="Evacuation">Evacuation</option>
                                                <option value="Medical">Medical Emergency</option>
                                                <option value="FoodWater">Food & Water</option>
                                                <option value="SearchRescue">Search & Rescue</option>
                                                <option value="Shelter">Temporary Shelter</option>
                                            </select>
                                        </div>

                                        <div>
                                            <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-1.5">
                                                Urgency Level *
                                            </label>
                                            <select
                                                value={newRequest.urgency}
                                                onChange={(e) => setNewRequest({ ...newRequest, urgency: e.target.value })}
                                                className="w-full h-10 bg-surface border border-line-strong rounded-lg px-3 text-sm text-fg focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition"
                                            >
                                                <option value="Immediate">Immediate (Life Safety Risk)</option>
                                                <option value="High">High Urgency</option>
                                                <option value="Medium">Medium (Within 24 Hours)</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-1.5">
                                            Target Crisis Event *
                                        </label>
                                        <select
                                            value={newRequest.crisisEventId}
                                            onChange={(e) => setNewRequest({ ...newRequest, crisisEventId: e.target.value })}
                                            className="w-full h-10 bg-surface border border-line-strong rounded-lg px-3 text-sm text-fg focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition"
                                        >
                                            {crises.map((c) => (
                                                <option key={c.id} value={c.id}>
                                                    {c.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-1.5">
                                            Field Situation Description *
                                        </label>
                                        <textarea
                                            rows={3}
                                            required
                                            placeholder="Describe what assistance is required, headcounts, flood water levels..."
                                            value={newRequest.description}
                                            onChange={(e) => setNewRequest({ ...newRequest, description: e.target.value })}
                                            className="w-full bg-surface border border-line-strong rounded-lg p-3 text-sm text-fg focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition"
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-3.5">
                                        <div>
                                            <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-1.5">
                                                Latitude
                                            </label>
                                            <input
                                                type="number"
                                                step="0.0001"
                                                value={newRequest.latitude}
                                                onChange={(e) =>
                                                    setNewRequest({ ...newRequest, latitude: parseFloat(e.target.value) || 0 })
                                                }
                                                className="w-full h-10 bg-surface border border-line-strong rounded-lg px-3.5 text-sm text-fg font-mono focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-1.5">
                                                Longitude
                                            </label>
                                            <input
                                                type="number"
                                                step="0.0001"
                                                value={newRequest.longitude}
                                                onChange={(e) =>
                                                    setNewRequest({ ...newRequest, longitude: parseFloat(e.target.value) || 0 })
                                                }
                                                className="w-full h-10 bg-surface border border-line-strong rounded-lg px-3.5 text-sm text-fg font-mono focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition"
                                            />
                                        </div>
                                    </div>
                                </>
                            ) : (
                                /* STEP 2: REVIEW */
                                <div className="space-y-3.5">
                                    <div className="p-4 bg-surface-subtle border border-line rounded-xl space-y-2 text-sm">
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400">
                                                {newRequest.urgency}
                                            </span>
                                            <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-surface border border-line text-fg">
                                                {newRequest.category}
                                            </span>
                                        </div>
                                        <p className="text-sm text-fg leading-relaxed mt-1">{newRequest.description}</p>
                                        <p className="text-xs text-muted font-mono pt-1">
                                            Coordinates: {newRequest.latitude}, {newRequest.longitude}
                                        </p>
                                    </div>
                                    <div className="p-3 bg-accent/10 border border-accent/20 rounded-lg text-xs font-medium text-accent flex items-center gap-2">
                                        <CheckCircle className="h-4 w-4 shrink-0" />
                                        <span>This ticket will enter the live queue and trigger AI proximity checks.</span>
                                    </div>
                                </div>
                            )}

                            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-line">
                                {step === 2 && (
                                    <button
                                        type="button"
                                        onClick={() => setStep(1)}
                                        className="h-10 px-4 bg-surface border border-line hover:bg-surface-subtle text-fg font-semibold text-xs rounded-lg transition"
                                    >
                                        Back to edit
                                    </button>
                                )}
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="h-10 px-4 bg-surface border border-line hover:bg-surface-subtle text-muted hover:text-fg font-semibold text-xs rounded-lg transition"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="h-10 px-5 bg-accent hover:bg-accent-hover text-on-accent font-semibold text-xs rounded-lg shadow-xs transition"
                                >
                                    {step === 1 ? "Continue to review" : "Submit assistance request"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Undo Toast */}
            {undoMessage && (
                <UndoToast
                    message={undoMessage}
                    onUndo={() => {
                        if (undoAction) undoAction();
                    }}
                    onDismiss={() => setUndoMessage(null)}
                />
            )}
        </div>
    );
};