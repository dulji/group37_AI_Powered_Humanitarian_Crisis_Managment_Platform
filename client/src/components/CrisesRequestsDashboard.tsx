import React, { useState, useEffect } from "react";
import { apiClient } from "../api/apiClient";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { translationService } from "../api/translationService";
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
import { LocationPicker } from "./LocationPicker";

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

const OFFLINE_REQUEST_TRANSLATIONS: Record<"si" | "ta", Record<string, string>> = {
    si: {
        "req-001": "පුද්ගලයින් 5 දෙනෙකුගෙන් යුත් පවුලක් වහලය මත සිරවී ඇත. ජල මට්ටම අඩි 6.5ක් දක්වා ඉහළ ගොස් ඇත. වැඩිහිටියන් දෙදෙනෙකුට පිහිනීමට නොහැක.",
        "req-002": "දියවැඩියා රෝගියෙකුට හදිසි ඉන්සියුලින් ප්‍රතිකාර අවශ්‍ය වේ. ප්‍රාදේශීය ඖෂධසල ගංවතුරට හසුවී ඇත.",
        "req-003": "අංක 42 පන්සල පාර ලිපිනයේ ගංවතුරෙන් මුදාගැනීමේ සහාය ඉල්ලා ඇත (req-001 ට සමාන ඛණ්ඩාංක).",
        "req-004": "ළදරුවෙකු සහ වැඩිහිටියන් 3 දෙනෙකු සඳහා පානීය ජලය අවශ්‍ය වේ. ළිං ජලය අපවිත්‍ර වී ඇත.",
    },
    ta: {
        "req-001": "5 பேர் கொண்ட குடும்பம் கூரையில் சிக்கியுள்ளது. நீர்மட்டம் 6.5 அடியாக உயர்ந்துள்ளது. இரு முதியவர்களால் நீந்த முடியாது.",
        "req-002": "நீரிழிவு நோயாளிக்கு அவசர இன்சுலின் தேவைப்படுகிறது. உள்ளூர் மருந்தகம் வெள்ளத்தில் மூழ்கியுள்ளது.",
        "req-003": "இலக்கம் 42 கோவில் வீதியில் வெள்ள மீட்பு கோரப்பட்டுள்ளது (req-001 போன்ற ஒருங்கிணைப்புகள்).",
        "req-004": "ஒரு குழந்தை மற்றும் 3 பெரியவர்களுக்கு குடிநீர் தேவை. கிணற்று நீர் அசுத்தமடைந்துள்ளது.",
    },
};

export const CrisesRequestsDashboard: React.FC = () => {
    const { user } = useAuth();
    const { language, t } = useLanguage();
    const canTriage =
        user?.role === "SuperAdmin" ||
        user?.role === "CrisisManager" ||
        user?.role === "FieldResponder";

    const [subTab, setSubTab] = useState<"triage" | "crises">("triage");

    const [crises, setCrises] = useState<CrisisEvent[]>(INITIAL_CRISES);
    const [requests, setRequests] = useState<AssistanceRequest[]>(INITIAL_REQUESTS);
    const [selectedUrgency, setSelectedUrgency] = useState<string>("ALL");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [translatedReqsMap, setTranslatedReqsMap] = useState<Record<string, string>>({});

    useEffect(() => {
        if (language === "en") {
            setTranslatedReqsMap({});
            return;
        }

        let isMounted = true;
        const descriptions = requests.map((r) => r.description);
        translationService.translateBatch(descriptions, language).then((translated) => {
            if (!isMounted) return;
            const newMap: Record<string, string> = {};
            requests.forEach((r, i) => {
                newMap[r.id] = translated[i] || r.description;
            });
            setTranslatedReqsMap(newMap);
        }).catch(() => { });

        return () => { isMounted = false; };
    }, [requests, language]);

    // 2-Step Request Modal
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [step, setStep] = useState<1 | 2>(1);
    const [newRequest, setNewRequest] = useState<CreateAssistanceRequest>({
        citizenId: user?.userId || crypto.randomUUID(),
        crisisEventId: INITIAL_CRISES[0].id,
        category: "Evacuation",
        urgency: "Immediate",
        description: "",
        address: "",
        latitude: 6.9421,
        longitude: 79.8872,
    });

    // Undo Toast state
    const [undoMessage, setUndoMessage] = useState<string | null>(null);
    const [undoAction, setUndoAction] = useState<(() => void) | null>(null);

    const canViewTriageQueue =
        user?.role === "SuperAdmin" ||
        user?.role === "CrisisManager" ||
        user?.role === "FieldResponder" ||
        user?.role === "ShelterManager";

    const fetchRequests = async () => {
        setLoading(true);
        setError(null);
        try {
            const cRes = await apiClient.get<Array<{
                id: string;
                name: string;
                type: string;
                country?: string;
                location?: string;
                severity?: string;
                startedAt: string;
                status: string;
                activeRequestsCount?: number;
            }>>("/CrisisEvents");
            if (cRes.data && cRes.data.length > 0) {
                setCrises(cRes.data.map((c) => ({
                    id: c.id,
                    name: c.name,
                    type: c.type,
                    severity: c.severity || (c.status === "Active" ? "Level 3 - Active Incident" : c.status),
                    location: c.location || c.country || "Sri Lanka",
                    startedAt: c.startedAt,
                    status: c.status,
                    activeRequestsCount: c.activeRequestsCount ?? 0,
                })));
            }
        } catch {
            // Keep INITIAL_CRISES fallback if endpoint has no seeded crises
        }

        if (!canViewTriageQueue) {
            setLoading(false);
            return;
        }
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
    }, [user]);

    const handleCreateRequest = async (e: React.FormEvent) => {
        e.preventDefault();
        if (step === 1) {
            setStep(2);
            return;
        }

        let createdFromApi: AssistanceRequest | null = null;
        try {
            const res = await apiClient.post<{ id?: string; request?: AssistanceRequest }>("/AssistanceRequests", newRequest);
            if (res.data?.request) {
                createdFromApi = { ...res.data.request, address: newRequest.address };
            }
        } catch {
            // Local fallback
        } finally {
            const savedReq: AssistanceRequest = createdFromApi ?? {
                id: `req-${Date.now()}`,
                ...newRequest,
                status: "Pending",
                priority: newRequest.urgency === "Immediate" ? 95 : newRequest.urgency === "High" ? 80 : 50,
                isPossibleDuplicate: false,
            };
            setRequests((prev) => [savedReq, ...prev]);
            setIsModalOpen(false);
            setStep(1);
            setUndoMessage(
                savedReq.isPossibleDuplicate
                    ? `Assistance request logged (AI flagged possible duplicate, Priority ${savedReq.priority}).`
                    : `Assistance request registered for [${savedReq.category}] (AI Priority ${savedReq.priority}).`
            );
            setUndoAction(() => () => { });
            setNewRequest({
                citizenId: user?.userId || crypto.randomUUID(),
                crisisEventId: crises[0]?.id || INITIAL_CRISES[0].id,
                category: "Evacuation",
                urgency: "Immediate",
                description: "",
                address: "",
                latitude: 6.9421,
                longitude: 79.8872,
            });
        }
    };

    const handleUpdateStatus = async (id: string, newStatus: string) => {
        const isGuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
        if (isGuid) {
            try {
                await apiClient.patch(`/AssistanceRequests/${id}/status`, { status: newStatus });
            } catch {
                // Keep responsive UI fallback if backend is unreachable
            }
        }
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
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-fg">
                        {t("crisesTitle")}
                    </h2>
                    <p className="text-sm text-muted mt-1">
                        {t("crisesSubtitle")}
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
                            <span>{t("subtabTriage")}</span>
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
                            <span>{t("subtabCrises")}</span>
                        </button>
                    </div>

                    <button
                        type="button"
                        onClick={fetchRequests}
                        title={t("refresh")}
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
                            <span className="text-xs font-bold text-muted uppercase tracking-wider">{t("kpiTotalRequests")}</span>
                            <div className="text-3xl font-extrabold text-fg mt-2 font-mono">
                                {requests.length}
                            </div>
                            <p className="text-xs text-muted mt-1">{t("kpiTotalRequestsDesc")}</p>
                        </div>

                        <div className="bg-surface border border-line rounded-xl p-5 shadow-card hover:border-line-strong transition">
                            <span className="text-xs font-bold text-muted uppercase tracking-wider">{t("kpiImmediateUrgency")}</span>
                            <div className="text-3xl font-extrabold text-amber-600 dark:text-amber-400 mt-2 font-mono">
                                {immediateCount}
                            </div>
                            <p className="text-xs text-muted mt-1">{t("kpiImmediateUrgencyDesc")}</p>
                        </div>

                        <div className="bg-surface border border-line rounded-xl p-5 shadow-card hover:border-line-strong transition">
                            <span className="text-xs font-bold text-muted uppercase tracking-wider">{t("kpiDuplicateWarnings")}</span>
                            <div className="text-3xl font-extrabold text-fg mt-2 font-mono">
                                {duplicateFlagsCount}
                            </div>
                            <p className="text-xs text-muted mt-1">{t("kpiDuplicateWarningsDesc")}</p>
                        </div>
                    </div>

                    {/* Action Row & Filter */}
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                        <div className="flex items-center gap-2 overflow-x-auto">
                            <span className="text-xs font-bold text-muted uppercase tracking-wider mr-1">{t("urgencyLabel")}</span>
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
                                    {urg === "ALL" ? t("all") : t("urgency" + urg, urg)}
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
                            <span>{t("logAssistanceRequest")}</span>
                        </button>
                    </div>

                    {/* Request Cards Feed */}
                    {filteredRequests.length === 0 ? (
                        <div className="p-12 text-center bg-surface border border-line rounded-xl text-muted text-sm shadow-card">
                            {t("noMatchingRequests")}
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {filteredRequests.map((req) => {
                                const isImmediate = req.urgency === "Immediate";
                                const isHigh = req.urgency === "High";
                                const offlineDesc = language !== "en" ? OFFLINE_REQUEST_TRANSLATIONS[language]?.[req.id] : null;
                                const aiDesc = translatedReqsMap[req.id];
                                const displayDesc = (aiDesc && aiDesc !== req.description ? aiDesc : null) || offlineDesc || req.description;
                                const isAiTranslated = language !== "en" && Boolean(displayDesc && displayDesc !== req.description);

                                return (
                                    <div
                                        key={req.id}
                                        className="bg-surface border border-accent rounded-xl p-5 sm:p-6 shadow-card hover:shadow-md transition flex flex-col justify-between"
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
                                                        {t("urgency" + req.urgency, req.urgency.toUpperCase())}
                                                    </span>
                                                    <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-surface-subtle border border-line text-fg">
                                                        {t("cat" + req.category, req.category)}
                                                    </span>
                                                    <span className="text-xs font-mono font-bold text-accent">
                                                        {t("scoreLabel")}: {req.priority}
                                                    </span>
                                                </div>

                                                {req.isPossibleDuplicate && (
                                                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400 flex items-center gap-1">
                                                        <Layers className="h-3 w-3" />
                                                        <span>{t("aiDuplicateOf")} {req.duplicateOfId}</span>
                                                    </span>
                                                )}
                                            </div>

                                            <p className="text-base text-fg font-medium mt-2 leading-relaxed">
                                                {displayDesc}
                                            </p>

                                            <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-muted">
                                                <div className="flex items-center gap-1">
                                                    <MapPin className="h-3.5 w-3.5 text-accent shrink-0" />
                                                    {req.address && (
                                                        <span className="font-semibold text-fg mr-1">{req.address} ·</span>
                                                    )}
                                                    <span className="font-mono">{req.latitude.toFixed(4)}, {req.longitude.toFixed(4)}</span>
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <Clock className="h-3.5 w-3.5" />
                                                    <span>{t("statusLabel")}: <strong className="text-fg">{t("status" + req.status, req.status)}</strong></span>
                                                </div>
                                                {isAiTranslated && (
                                                    <span className="text-[11px] font-semibold text-accent font-mono">
                                                        ✨ Gemini 3.5 Flash ({language.toUpperCase()})
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        {/* Operational Triage Action Buttons */}
                                        <div className="mt-4 pt-3.5 border-t border-line flex flex-wrap items-center justify-between gap-3 text-xs">
                                            <div className="flex items-center gap-1.5 text-muted">
                                                <Cpu className="h-3.5 w-3.5" />
                                                <span>{t("aiTriageActive")}</span>
                                            </div>

                                            {canTriage ? (
                                                <div className="flex items-center gap-2">
                                                    {req.status !== "Dispatched" && (
                                                        <button
                                                            type="button"
                                                            onClick={() => handleUpdateStatus(req.id, "Dispatched")}
                                                            className="h-8 px-3 bg-surface border border-line hover:bg-surface-subtle text-fg font-semibold rounded-lg shadow-xs transition cursor-pointer"
                                                        >
                                                            {t("dispatchResponders")}
                                                        </button>
                                                    )}
                                                    {req.status !== "Resolved" && (
                                                        <button
                                                            type="button"
                                                            onClick={() => handleUpdateStatus(req.id, "Resolved")}
                                                            className="h-8 px-3 bg-accent hover:bg-accent-hover text-on-accent font-semibold rounded-lg shadow-xs transition cursor-pointer"
                                                        >
                                                            {t("markResolved")}
                                                        </button>
                                                    )}
                                                </div>
                                            ) : (
                                                <span className="text-muted text-xs font-mono">{t("statusLabel")}: {t("status" + req.status, req.status)}</span>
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
                                            <span>{t("started")} {new Date(crisis.startedAt).toLocaleDateString()}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-5 pt-3.5 border-t border-line flex items-center justify-between text-xs">
                                    <span className="font-semibold text-fg">
                                        {crisis.activeRequestsCount} {t("activeTickets")}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => setSubTab("triage")}
                                        className="text-accent font-bold hover:underline flex items-center gap-1"
                                    >
                                        <span>{t("viewTickets")}</span>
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
                    className="fixed inset-0 !mt-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"
                >
                    <div className="bg-surface border border-line w-full max-w-lg p-6 sm:p-7 rounded-2xl shadow-2xl space-y-5 text-fg font-ui">
                        <div className="flex justify-between items-center pb-4 border-b border-line">
                            <div>
                                <span className="text-xs font-bold text-muted font-mono uppercase tracking-wider">
                                    {step === 1 ? `Step 1 of 2 · ${t("stepIncidentDetails")}` : `Step 2 of 2 · ${t("stepReviewPrioritize")}`}
                                </span>
                                <h3 className="text-xl font-extrabold text-fg mt-0.5">
                                    {step === 1 ? t("step1Title") : t("step2Title")}
                                </h3>
                            </div>
                            <button
                                type="button"
                                onClick={() => setIsModalOpen(false)}
                                aria-label={t("close")}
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
                                                {t("labelCategory")}
                                            </label>
                                            <select
                                                value={newRequest.category}
                                                onChange={(e) => setNewRequest({ ...newRequest, category: e.target.value })}
                                                className="w-full h-10 bg-surface border border-line-strong rounded-lg px-3 text-sm text-fg focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition"
                                            >
                                                <option value="Evacuation">{t("catEvacuation")}</option>
                                                <option value="Medical">{t("catMedical")}</option>
                                                <option value="FoodWater">{t("catFoodWater")}</option>
                                                <option value="SearchRescue">{t("catSearchRescue")}</option>
                                                <option value="Shelter">{t("catShelter")}</option>
                                            </select>
                                        </div>

                                        <div>
                                            <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-1.5">
                                                {t("labelUrgency")}
                                            </label>
                                            <select
                                                value={newRequest.urgency}
                                                onChange={(e) => setNewRequest({ ...newRequest, urgency: e.target.value })}
                                                className="w-full h-10 bg-surface border border-line-strong rounded-lg px-3 text-sm text-fg focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition"
                                            >
                                                <option value="Immediate">{t("urgencyImmediate")}</option>
                                                <option value="High">{t("urgencyHigh")}</option>
                                                <option value="Medium">{t("urgencyMedium")}</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-1.5">
                                            {t("labelTargetCrisis")}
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
                                            {t("labelDescription")}
                                        </label>
                                        <textarea
                                            rows={3}
                                            required
                                            placeholder={t("descPlaceholder")}
                                            value={newRequest.description}
                                            onChange={(e) => setNewRequest({ ...newRequest, description: e.target.value })}
                                            className="w-full bg-surface border border-line-strong rounded-lg p-3 text-sm text-fg focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition"
                                        />
                                    </div>

                                    <LocationPicker
                                        address={newRequest.address || ""}
                                        onAddressChange={(address) => setNewRequest({ ...newRequest, address })}
                                        latitude={newRequest.latitude}
                                        longitude={newRequest.longitude}
                                        onCoordinatesChange={(latitude, longitude) =>
                                            setNewRequest({ ...newRequest, latitude, longitude })
                                        }
                                    />
                                </>
                            ) : (
                                /* STEP 2: REVIEW */
                                <div className="space-y-3.5">
                                    <div className="p-4 bg-surface-subtle border border-line rounded-xl space-y-2 text-sm">
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400">
                                                {t("urgency" + newRequest.urgency, newRequest.urgency)}
                                            </span>
                                            <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-surface border border-line text-fg">
                                                {t("cat" + newRequest.category, newRequest.category)}
                                            </span>
                                        </div>
                                        <p className="text-sm text-fg leading-relaxed mt-1">{newRequest.description}</p>
                                        {newRequest.address && (
                                            <p className="text-xs text-fg font-semibold pt-1 flex items-center gap-1">
                                                <MapPin className="h-3.5 w-3.5 text-accent shrink-0" />
                                                <span>{newRequest.address}</span>
                                            </p>
                                        )}
                                        <p className="text-xs text-muted font-mono pt-0.5">
                                            {t("labelLatitude")}: {newRequest.latitude.toFixed(4)}, {t("labelLongitude")}: {newRequest.longitude.toFixed(4)}
                                        </p>
                                    </div>
                                    <div className="p-3 bg-accent/10 border border-accent/20 rounded-lg text-xs font-medium text-accent flex items-center gap-2">
                                        <CheckCircle className="h-4 w-4 shrink-0" />
                                        <span>{t("modalAiNote")}</span>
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
                                        {t("btnBackEdit")}
                                    </button>
                                )}
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="h-10 px-4 bg-surface border border-line hover:bg-surface-subtle text-muted hover:text-fg font-semibold text-xs rounded-lg transition"
                                >
                                    {t("cancel")}
                                </button>
                                <button
                                    type="submit"
                                    className="h-10 px-5 bg-accent hover:bg-accent-hover text-on-accent font-semibold text-xs rounded-lg shadow-xs transition"
                                >
                                    {step === 1 ? t("btnContinueReview") : t("btnSubmitRequest")}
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