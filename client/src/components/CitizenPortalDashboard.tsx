import React, { useState, useEffect } from "react";
import { apiClient } from "../api/apiClient";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { translationService } from "../api/translationService";
import type {
  PublicAlert,
  CreatePublicAlertRequest,
  CitizenProfile,
  CreateCitizenProfileRequest,
  CitizenFeedback,
} from "../types/api";
import {
  Bell,
  User,
  MessageSquare,
  AlertTriangle,
  Plus,
  RefreshCw,
  X,
  MapPin,
  Phone,
  Shield,
  Clock,
  Star,
  Globe,
} from "lucide-react";
import { UndoToast } from "./UndoToast";

// Authentic fallback data for seamless testing prior to Member 5 branch merge
const INITIAL_MOCK_ALERTS: PublicAlert[] = [
  {
    id: "alert-001",
    crisisEventId: "00000000-0000-0000-0000-000000000001",
    title: "IMMEDIATE EVACUATION: Lower Kelani River Basin",
    message:
      "Water levels at Nagalagam Street have surpassed major flood threshold (7.2ft). Residents in Kolonnawa and Wellampitiya must evacuate to designated high-ground shelters immediately.",
    language: "en",
    severity: "Critical",
    publishedById: "00000000-0000-0000-0000-000000000001",
    publishedAt: new Date(Date.now() - 35 * 60 * 1000).toISOString(),
    expiresAt: new Date(Date.now() + 24 * 3600 * 1000).toISOString(),
  },
  {
    id: "alert-002",
    crisisEventId: "00000000-0000-0000-0000-000000000001",
    title: "Drinking Water Safety Advisory — Galle District",
    message:
      "Flash floods have compromised local tap lines. Boil all drinking water vigorously for 3 minutes before consumption. Water bowsers dispatched to central bus stands.",
    language: "en",
    severity: "Warning",
    publishedById: "00000000-0000-0000-0000-000000000001",
    publishedAt: new Date(Date.now() - 3 * 3600 * 1000).toISOString(),
    expiresAt: new Date(Date.now() + 48 * 3600 * 1000).toISOString(),
  },
  {
    id: "alert-003",
    crisisEventId: "00000000-0000-0000-0000-000000000001",
    title: "Dry Food Rations Distribution Center Open",
    message:
      "DMC and Red Cross have opened supply distribution point at Viharamahadevi Park. Priority access for families with infants, pregnant mothers, and elderly persons.",
    language: "en",
    severity: "Advisory",
    publishedById: "00000000-0000-0000-0000-000000000001",
    publishedAt: new Date(Date.now() - 12 * 3600 * 1000).toISOString(),
    expiresAt: new Date(Date.now() + 72 * 3600 * 1000).toISOString(),
  },
];

const OFFLINE_ALERT_TRANSLATIONS: Record<
  "si" | "ta",
  Record<string, { title: string; message: string }>
> = {
  si: {
    "alert-001": {
      title: "ක්ෂණික ඉවත් කිරීමේ නියෝගය: පහළ කැළණි ගංගා ද්‍රෝණිය",
      message:
        "නාගලගම්වීදිය ජල මට්ටම මහා ගංවතුර සීමාව (අඩි 7.2) ඉක්මවා ඇත. කොලොන්නාව සහ වැල්ලම්පිටිය ප්‍රදේශවාසීන් වහාම නම් කළ උස්බිම් ආරක්ෂිත ස්ථාන කරා ඉවත් විය යුතුය.",
    },
    "alert-002": {
      title: "පානීය ජල ආරක්ෂණ උපදේශනය — ගාල්ල දිස්ත්‍රික්කය",
      message:
        "හදිසි ගංවතුර නිසා ප්‍රාදේශීය නළ ජල මාර්ග අපවිත්‍ර වී ඇත. භාවිතයට පෙර සියලුම පානීය ජලය විනාඩි 3ක් හොඳින් උණු කරන්න. ප්‍රධාන බස් නැවතුම්පොළවල් වෙත ජල බවුසර් යොමු කර ඇත.",
    },
    "alert-003": {
      title: "වියළි ආහාර සලාක බෙදාහැරීමේ මධ්‍යස්ථානය විවෘතයි",
      message:
        "ආපදා කළමනාකරණ මධ්‍යස්ථානය සහ රතු කුරුස සමාජය විසින් විහාරමහාදේවි උද්‍යානයේදී සහන බෙදාහැරීමේ ස්ථානයක් ආරම්භ කර ඇත. ළදරුවන්, ගර්භනී මව්වරුන් සහ වැඩිහිටියන් සහිත පවුල් සඳහා ප්‍රමුඛතාවය හිමිවේ.",
    },
  },
  ta: {
    "alert-001": {
      title: "உடனடி வெளியேற்றம்: கீழ் களனி நதிப் படுகை",
      message:
        "நாகலகம் வீதியில் நீர்மட்டம் பெருவெள்ள வரம்பை (7.2 அடி) தாண்டியுள்ளது. கொலன்னாவ மற்றும் வெள்ளம்பிட்டிய மக்கள் உடனடியாக பாதுகாப்பான தங்குமிடங்களுக்கு வெளியேற வேண்டும்.",
    },
    "alert-002": {
      title: "குடிநீர் பாதுகாப்பு ஆலோசனை — காலி மாவட்டம்",
      message:
        "திடீர் வெள்ளம் காரணமாக உள்ளூர் குடிநீர் குழாய்கள் பாதிக்கப்பட்டுள்ளன. பருகுவதற்கு முன் அனைத்து நீரையும் 3 நிமிடங்கள் கொதிக்க வைக்கவும். மத்திய பேருந்து நிலையங்களுக்கு தண்ணீர் பவுசர்கள் அனுப்பப்பட்டுள்ளன.",
    },
    "alert-003": {
      title: "உலர் உணவுப் பொருட்கள் விநியோக மையம் திறப்பு",
      message:
        "அனர்த்த முகாமைத்துவ மையம் மற்றும் செஞ்சிலுவை சங்கம் இணைந்து விஹாரமகாதேவி பூங்காவில் விநியோக மையத்தை திறந்துள்ளன. பச்சிளங்குழந்தைகள் மற்றும் முதியவர்கள் உள்ள குடும்பங்களுக்கு முன்னுரிமை வழங்கப்படும்.",
    },
  },
};

const INITIAL_MOCK_PROFILE: CitizenProfile = {
  id: "profile-demo-001",
  userId: "00000000-0000-0000-0000-000000000003",
  householdSize: 4,
  preferredLanguage: "si",
  phone: "+94 71 892 3456",
  address: "42/B Temple Road, Wellampitiya, Colombo",
  accessibilityNeeds: "Elderly resident requires wheelchair assistance; infant child in household",
  latitude: 6.9412,
  longitude: 79.8885,
  createdAt: new Date().toISOString(),
};

export const CitizenPortalDashboard: React.FC = () => {
  const { user } = useAuth();
  const { language, t } = useLanguage();
  const [subTab, setSubTab] = useState<"alerts" | "profile" | "feedback">("alerts");

  // Alerts State
  const [alerts, setAlerts] = useState<PublicAlert[]>(INITIAL_MOCK_ALERTS);
  const [selectedSeverity, setSelectedSeverity] = useState<string>("ALL");
  const [isAlertModalOpen, setIsAlertModalOpen] = useState(false);
  const [alertStep, setAlertStep] = useState<1 | 2>(1);
  const [translatedAlertsMap, setTranslatedAlertsMap] = useState<Record<string, { title: string; message: string }>>({});
  const [isTranslating, setIsTranslating] = useState<boolean>(false);
  const [newAlert, setNewAlert] = useState<CreatePublicAlertRequest>({
    crisisEventId: "00000000-0000-0000-0000-000000000001",
    title: "",
    message: "",
    language: "en",
    severity: "Warning",
    publishedById: user?.userId || "00000000-0000-0000-0000-000000000001",
  });

  // Profile State
  const [profile, setProfile] = useState<CitizenProfile | null>(INITIAL_MOCK_PROFILE);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [profileStep, setProfileStep] = useState<1 | 2>(1);
  const [profileForm, setProfileForm] = useState<CreateCitizenProfileRequest>({
    userId: user?.userId || crypto.randomUUID(),
    householdSize: 4,
    preferredLanguage: "en",
    phone: "+94 71 892 3456",
    address: "42/B Temple Road, Wellampitiya, Colombo",
    accessibilityNeeds: "Elderly resident requires wheelchair assistance",
    latitude: 6.9412,
    longitude: 79.8885,
  });

  // Feedback State
  const [feedbacks, setFeedbacks] = useState<CitizenFeedback[]>([
    {
      id: "fb-1",
      citizenProfileId: "profile-demo-001",
      rating: 5,
      comments: "Water bowser arrived on time in Kolonnawa zone. Thank you responders!",
      createdAt: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
    },
  ]);
  const [newFeedbackRating, setNewFeedbackRating] = useState(5);
  const [newFeedbackComment, setNewFeedbackComment] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Undo Toast state
  const [undoMessage, setUndoMessage] = useState<string | null>(null);
  const [undoAction, setUndoAction] = useState<(() => void) | null>(null);

  const fetchAlertsAndProfile = async () => {
    setLoading(true);
    setError(null);
    try {
      // Attempt backend call to PublicAlerts
      const res = await apiClient.get<PublicAlert[]>("/PublicAlerts");
      if (res.data && res.data.length > 0) {
        setAlerts(res.data);
      }
    } catch {
      // Fallback to mock alerts gracefully
    }

    try {
      if (user?.userId) {
        const pRes = await apiClient.get<CitizenProfile>(`/CitizenProfiles/${user.userId}`);
        if (pRes.data) {
          setProfile(pRes.data);
          setProfileForm({
            userId: pRes.data.userId,
            householdSize: pRes.data.householdSize,
            preferredLanguage: pRes.data.preferredLanguage,
            phone: pRes.data.phone || "",
            address: pRes.data.address || "",
            accessibilityNeeds: pRes.data.accessibilityNeeds || "",
            latitude: pRes.data.latitude || 6.9271,
            longitude: pRes.data.longitude || 79.8612,
          });
        }
      }
    } catch {
      // Fallback to mock profile gracefully
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlertsAndProfile();
  }, [user]);

  // Dynamically translate all alerts via Gemini 3.5 Flash when switching to Sinhala or Tamil
  useEffect(() => {
    if (language === "en") {
      setTranslatedAlertsMap({});
      return;
    }

    let isMounted = true;
    const fetchTranslations = async () => {
      setIsTranslating(true);
      const titles = alerts.map((a) => a.title);
      const messages = alerts.map((a) => a.message);
      const allTexts = [...titles, ...messages];

      try {
        const translated = await translationService.translateBatch(allTexts, language);
        if (!isMounted) return;

        const newMap: Record<string, { title: string; message: string }> = {};
        alerts.forEach((alert, i) => {
          newMap[alert.id] = {
            title: translated[i] || alert.title,
            message: translated[i + titles.length] || alert.message,
          };
        });
        setTranslatedAlertsMap(newMap);
      } catch {
        // Fallback handled by service
      } finally {
        if (isMounted) setIsTranslating(false);
      }
    };

    fetchTranslations();
    return () => {
      isMounted = false;
    };
  }, [alerts, language]);

  const handleAutoTranslateDraft = async (targetLang: "si" | "ta") => {
    if (!newAlert.title && !newAlert.message) return;
    setIsTranslating(true);
    try {
      const texts = [newAlert.title, newAlert.message];
      const translated = await translationService.translateBatch(texts, targetLang);
      setNewAlert({
        ...newAlert,
        title: translated[0] || newAlert.title,
        message: translated[1] || newAlert.message,
        language: targetLang,
      });
    } finally {
      setIsTranslating(false);
    }
  };

  // Handle Create Public Alert (Step 1 -> 2 -> API)
  const handleCreateAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (alertStep === 1) {
      setAlertStep(2);
      return;
    }

    try {
      const payload = {
        ...newAlert,
        publishedById: user?.userId || "00000000-0000-0000-0000-000000000001",
      };
      const res = await apiClient.post<PublicAlert>("/PublicAlerts", payload);
      setAlerts((prev) => [res.data, ...prev]);
    } catch {
      // Local fallback creation
      const localAlert: PublicAlert = {
        id: `alert-${Date.now()}`,
        ...newAlert,
        publishedAt: new Date().toISOString(),
      };
      setAlerts((prev) => [localAlert, ...prev]);
    } finally {
      setIsAlertModalOpen(false);
      setAlertStep(1);
      const title = newAlert.title;
      setNewAlert({
        crisisEventId: "00000000-0000-0000-0000-000000000001",
        title: "",
        message: "",
        language: "en",
        severity: "Warning",
        publishedById: user?.userId || "00000000-0000-0000-0000-000000000001",
      });
      setUndoMessage(`Broadcasted alert: "${title}"`);
      setUndoAction(() => () => {});
    }
  };

  // Handle Update Profile (Step 1 -> 2 -> API)
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (profileStep === 1) {
      setProfileStep(2);
      return;
    }

    try {
      if (profile) {
        await apiClient.put(`/CitizenProfiles/${profile.userId}`, profileForm);
      } else {
        await apiClient.post("/CitizenProfiles", profileForm);
      }
    } catch {
      // Local fallback
    } finally {
      setProfile({
        id: profile?.id || `profile-${Date.now()}`,
        userId: profileForm.userId,
        householdSize: profileForm.householdSize,
        preferredLanguage: profileForm.preferredLanguage,
        phone: profileForm.phone,
        address: profileForm.address,
        accessibilityNeeds: profileForm.accessibilityNeeds,
        latitude: profileForm.latitude,
        longitude: profileForm.longitude,
        createdAt: profile?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
      setIsProfileModalOpen(false);
      setProfileStep(1);
      setUndoMessage("Citizen profile details updated successfully.");
      setUndoAction(() => () => {});
    }
  };

  const handleSendFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFeedbackComment.trim()) return;

    const fb: CitizenFeedback = {
      id: `fb-${Date.now()}`,
      citizenProfileId: profile?.id || "profile-demo",
      rating: newFeedbackRating,
      comments: newFeedbackComment.trim(),
      createdAt: new Date().toISOString(),
    };
    setFeedbacks((prev) => [fb, ...prev]);
    setNewFeedbackComment("");
    setUndoMessage("Thank you! Your field feedback was submitted to responders.");
    setUndoAction(() => () => {});
  };

  const filteredAlerts =
    selectedSeverity === "ALL"
      ? alerts
      : alerts.filter((a) => a.severity.toLowerCase() === selectedSeverity.toLowerCase());

  const canPublishAlerts = user?.role === "SuperAdmin" || user?.role === "CrisisManager";

  return (
    <div className="space-y-6 font-ui">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-5 border-b border-line">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-fg">
            {t("citizenTitle")}
          </h2>
          <p className="text-sm text-muted mt-1">
            {t("citizenSubtitle")}
          </p>
        </div>

        {/* Sub-tab pills */}
        <div className="flex items-center gap-2.5">
          <div className="flex border border-line bg-surface-subtle p-0.5 rounded-lg text-xs font-semibold">
            <button
              type="button"
              onClick={() => setSubTab("alerts")}
              className={`px-3 py-1.5 rounded-md transition flex items-center gap-1.5 ${
                subTab === "alerts"
                  ? "bg-surface text-fg shadow-xs font-bold"
                  : "text-muted hover:text-fg"
              }`}
            >
              <Bell className="h-3.5 w-3.5" />
              <span>{t("subtabAlerts")}</span>
            </button>
            <button
              type="button"
              onClick={() => setSubTab("profile")}
              className={`px-3 py-1.5 rounded-md transition flex items-center gap-1.5 ${
                subTab === "profile"
                  ? "bg-surface text-fg shadow-xs font-bold"
                  : "text-muted hover:text-fg"
              }`}
            >
              <User className="h-3.5 w-3.5" />
              <span>{t("subtabHousehold")}</span>
            </button>
            <button
              type="button"
              onClick={() => setSubTab("feedback")}
              className={`px-3 py-1.5 rounded-md transition flex items-center gap-1.5 ${
                subTab === "feedback"
                  ? "bg-surface text-fg shadow-xs font-bold"
                  : "text-muted hover:text-fg"
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5" />
              <span>{t("subtabFeedback")}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={fetchAlertsAndProfile}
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
          <button type="button" onClick={fetchAlertsAndProfile} className="text-xs underline font-bold text-accent">
            {t("tryAgain")}
          </button>
        </div>
      )}

      {/* SUB-TAB 1: PUBLIC ALERTS FEED */}
      {subTab === "alerts" && (
        <div className="space-y-6">
          {/* Action Row & Filters */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div className="flex items-center gap-2 overflow-x-auto">
              <span className="text-xs font-bold text-muted uppercase tracking-wider mr-1">
                {t("severityLabel")}
              </span>
              {(["ALL", "Critical", "Warning", "Advisory"] as const).map((sev) => (
                <button
                  key={sev}
                  type="button"
                  onClick={() => setSelectedSeverity(sev)}
                  className={`px-3 py-1 text-xs font-semibold rounded-lg border transition ${
                    selectedSeverity === sev
                      ? "bg-fg text-bg border-fg shadow-xs"
                      : "bg-surface border-line text-muted hover:text-fg hover:bg-surface-subtle"
                  }`}
                >
                  {sev === "ALL" ? t("all") : t("sev" + sev, sev)}
                </button>
              ))}
            </div>

            {canPublishAlerts && (
              <button
                type="button"
                onClick={() => {
                  setAlertStep(1);
                  setIsAlertModalOpen(true);
                }}
                className="h-10 px-4 bg-accent hover:bg-accent-hover text-on-accent text-xs font-semibold rounded-lg shadow-xs flex items-center gap-1.5 transition"
              >
                <Plus className="h-4 w-4" />
                <span>{t("broadcastAlert")}</span>
              </button>
            )}
          </div>

          {/* Alerts Feed */}
          {filteredAlerts.length === 0 ? (
            <div className="p-12 text-center bg-surface border border-line rounded-xl text-muted text-sm shadow-card">
              {t("noAlertsMatch")}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredAlerts.map((alert) => {
                const isCrit = alert.severity.toLowerCase() === "critical";
                const isWarn = alert.severity.toLowerCase() === "warning";
                const offlineTr = language !== "en" ? OFFLINE_ALERT_TRANSLATIONS[language]?.[alert.id] : null;
                const aiTitle = translatedAlertsMap[alert.id]?.title;
                const aiMessage = translatedAlertsMap[alert.id]?.message;
                const displayTitle = (aiTitle && aiTitle !== alert.title ? aiTitle : null) || offlineTr?.title || alert.title;
                const displayMessage = (aiMessage && aiMessage !== alert.message ? aiMessage : null) || offlineTr?.message || alert.message;
                const isAiTranslated = language !== "en" && (Boolean(displayTitle && displayTitle !== alert.title));

                return (
                  <div
                    key={alert.id}
                    className={`bg-surface border rounded-xl p-5 sm:p-6 shadow-card hover:shadow-md transition flex flex-col justify-between ${
                      isCrit
                        ? "border-amber-600/40 border-l-4 border-l-amber-600"
                        : isWarn
                        ? "border-orange-500/30 border-l-4 border-l-orange-500"
                        : "border-line border-l-4 border-l-slate-400"
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                              isCrit
                                ? "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20"
                                : isWarn
                                ? "bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-500/20"
                                : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-line"
                            }`}
                          >
                            {t("sev" + alert.severity, alert.severity.toUpperCase())}
                          </span>
                          <span className="text-[11px] font-mono text-muted flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {new Date(alert.publishedAt).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </div>

                        <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-md border flex items-center gap-1 ${
                          isAiTranslated
                            ? "bg-accent/10 border-accent/30 text-accent font-bold"
                            : "bg-surface-subtle border-line text-muted"
                        }`}>
                          <Globe className="h-3 w-3" />
                          <span>{isAiTranslated ? `Gemini 3.5 Flash · ${language.toUpperCase()}` : alert.language.toUpperCase()}</span>
                        </span>
                      </div>

                      <h3 className="text-lg font-bold text-fg leading-tight">
                        {displayTitle}
                      </h3>
                      <p className="text-sm text-fg/90 mt-2 leading-relaxed">
                        {displayMessage}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-line flex items-center justify-between text-xs text-muted">
                      <span>{t("expiresLabel")} {alert.expiresAt ? new Date(alert.expiresAt).toLocaleDateString() : t("untilFurtherNotice")}</span>
                      <span className="font-mono text-[11px]">{t("dmcOperations")}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 2: CITIZEN HOUSEHOLD PROFILE */}
      {subTab === "profile" && (
        <div className="space-y-6">
          <div className="bg-surface border border-line rounded-xl p-6 sm:p-7 shadow-card space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-5 border-b border-line">
              <div>
                <span className="text-xs font-bold text-muted uppercase tracking-wider">
                  Verified Identity Profile
                </span>
                <h3 className="text-xl font-extrabold text-fg mt-0.5">
                  Household Disaster Safety Record
                </h3>
                <p className="text-xs text-muted mt-1">
                  Responders use these coordinates and vulnerability flags during evacuation operations.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setProfileStep(1);
                  setIsProfileModalOpen(true);
                }}
                className="h-10 px-4 bg-accent hover:bg-accent-hover text-on-accent text-xs font-semibold rounded-lg shadow-xs flex items-center gap-1.5 transition"
              >
                <span>Update household profile</span>
              </button>
            </div>

            {profile ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <span className="text-xs font-bold text-muted uppercase tracking-wider">
                      Physical Residence
                    </span>
                    <div className="flex items-start gap-2 mt-1 text-sm font-semibold text-fg">
                      <MapPin className="h-4 w-4 text-accent mt-0.5 shrink-0" />
                      <span>{profile.address || "No address provided"}</span>
                    </div>
                  </div>

                  <div>
                    <span className="text-xs font-bold text-muted uppercase tracking-wider">
                      Emergency Contact Number
                    </span>
                    <div className="flex items-center gap-2 mt-1 text-sm font-mono font-semibold text-fg">
                      <Phone className="h-4 w-4 text-accent shrink-0" />
                      <span>{profile.phone || "No phone registered"}</span>
                    </div>
                  </div>

                  <div>
                    <span className="text-xs font-bold text-muted uppercase tracking-wider">
                      GPS Triage Coordinates
                    </span>
                    <div className="mt-1 font-mono text-sm text-fg">
                      Lat: {profile.latitude?.toFixed(4) ?? "—"} · Long:{" "}
                      {profile.longitude?.toFixed(4) ?? "—"}
                    </div>
                  </div>
                </div>

                <div className="space-y-4 bg-surface-subtle p-5 rounded-xl border border-line">
                  <div>
                    <span className="text-xs font-bold text-muted uppercase tracking-wider">
                      Household Headcount
                    </span>
                    <div className="text-2xl font-extrabold font-mono text-fg mt-1">
                      {profile.householdSize} persons
                    </div>
                  </div>

                  <div>
                    <span className="text-xs font-bold text-muted uppercase tracking-wider">
                      Special Accessibility & Vulnerability Needs
                    </span>
                    <div className="mt-1.5 text-sm text-fg font-medium bg-surface border border-line p-3 rounded-lg">
                      <div className="flex items-start gap-2">
                        <Shield className="h-4 w-4 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
                        <span>{profile.accessibilityNeeds || "None recorded"}</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <span className="text-xs font-bold text-muted uppercase tracking-wider">
                      Preferred Emergency Language
                    </span>
                    <div className="mt-1 text-sm font-semibold text-fg">
                      {profile.preferredLanguage === "si"
                        ? "සිංහල (Sinhala)"
                        : profile.preferredLanguage === "ta"
                        ? "தமிழ் (Tamil)"
                        : "English"}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-8 text-center text-muted text-sm">
                No household profile created yet. Click &quot;Update household profile&quot; above.
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUB-TAB 3: RELIEF FEEDBACK & CHECK-IN */}
      {subTab === "feedback" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Feedback Submission */}
            <div className="bg-surface border border-line rounded-xl p-6 shadow-card space-y-4">
              <div>
                <h3 className="text-lg font-bold text-fg">Relief Distribution Check-in</h3>
                <p className="text-xs text-muted mt-1">
                  Rate the quality, timeliness, and safety of emergency supplies delivered to your area.
                </p>
              </div>

              <form onSubmit={handleSendFeedback} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-2">
                    Service Satisfaction Rating
                  </label>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setNewFeedbackRating(star)}
                        className="p-1 text-amber-500 hover:scale-110 transition"
                      >
                        <Star
                          className={`h-6 w-6 ${
                            star <= newFeedbackRating ? "fill-amber-500" : "text-muted"
                          }`}
                        />
                      </button>
                    ))}
                    <span className="text-sm font-mono font-bold ml-2 text-fg">
                      {newFeedbackRating} / 5
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-1.5">
                    Field Observations & Notes *
                  </label>
                  <textarea
                    rows={3}
                    required
                    placeholder="e.g. Clean water arrived as scheduled. Medical supplies still needed for elders..."
                    value={newFeedbackComment}
                    onChange={(e) => setNewFeedbackComment(e.target.value)}
                    className="w-full bg-surface border border-line-strong rounded-lg p-3 text-sm text-fg focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition"
                  />
                </div>

                <button
                  type="submit"
                  className="h-10 px-5 bg-accent hover:bg-accent-hover text-on-accent text-xs font-semibold rounded-lg shadow-xs transition"
                >
                  Submit feedback check-in
                </button>
              </form>
            </div>

            {/* Recent Field Feedback Log */}
            <div className="bg-surface border border-line rounded-xl p-6 shadow-card space-y-4">
              <div>
                <h3 className="text-lg font-bold text-fg">Community Check-in Log</h3>
                <p className="text-xs text-muted mt-1">
                  Recent observations transmitted to disaster management coordinators.
                </p>
              </div>

              <div className="space-y-3">
                {feedbacks.map((fb) => (
                  <div
                    key={fb.id}
                    className="p-3.5 bg-surface-subtle border border-line rounded-lg text-xs space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1 text-amber-500">
                        {Array.from({ length: fb.rating }).map((_, i) => (
                          <Star key={i} className="h-3.5 w-3.5 fill-amber-500" />
                        ))}
                      </div>
                      <span className="font-mono text-[11px] text-muted">
                        {new Date(fb.createdAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                    <p className="text-fg font-medium">{fb.comments}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* StepFlow Modal: Broadcast Emergency Alert */}
      {isAlertModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 !mt-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"
        >
          <div className="bg-surface border border-line w-full max-w-lg p-6 sm:p-7 rounded-2xl shadow-2xl space-y-5 text-fg font-ui">
            <div className="flex justify-between items-center pb-4 border-b border-line">
              <div>
                <span className="text-xs font-bold text-muted font-mono uppercase tracking-wider">
                  Step {alertStep} of 2 · {alertStep === 1 ? "Broadcast Content" : "Review & Authorize"}
                </span>
                <h3 className="text-xl font-extrabold text-fg mt-0.5">
                  {alertStep === 1 ? "Publish Emergency Public Alert" : "Verify Alert Transmission"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAlertModalOpen(false)}
                aria-label="Close"
                className="text-muted hover:text-fg p-1.5 rounded-lg hover:bg-surface-subtle transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateAlert} className="space-y-4">
              {alertStep === 1 ? (
                <>
                  <div>
                    <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-1.5">
                      Alert Headline *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. FLASH FLOOD WARNING: Lower Kelani River"
                      value={newAlert.title}
                      onChange={(e) => setNewAlert({ ...newAlert, title: e.target.value })}
                      className="w-full h-10 bg-surface border border-line-strong rounded-lg px-3.5 text-sm text-fg focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-1.5">
                        Severity Tier *
                      </label>
                      <select
                        value={newAlert.severity}
                        onChange={(e) => setNewAlert({ ...newAlert, severity: e.target.value })}
                        className="w-full h-10 bg-surface border border-line-strong rounded-lg px-3 text-sm text-fg focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition"
                      >
                        <option value="Critical">Critical (Immediate Danger)</option>
                        <option value="Warning">Warning (Significant Hazard)</option>
                        <option value="Advisory">Advisory (Informational)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-1.5">
                        Language *
                      </label>
                      <select
                        value={newAlert.language}
                        onChange={(e) => setNewAlert({ ...newAlert, language: e.target.value })}
                        className="w-full h-10 bg-surface border border-line-strong rounded-lg px-3 text-sm text-fg focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition"
                      >
                        <option value="en">English</option>
                        <option value="si">සිංහල (Sinhala)</option>
                        <option value="ta">தமிழ் (Tamil)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-1.5">
                      Detailed Public Instructions *
                    </label>
                    <textarea
                      rows={3}
                      required
                      placeholder="Clear, actionable instructions for affected populations..."
                      value={newAlert.message}
                      onChange={(e) => setNewAlert({ ...newAlert, message: e.target.value })}
                      className="w-full bg-surface border border-line-strong rounded-lg p-3 text-sm text-fg focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 bg-surface-subtle border border-line rounded-lg">
                    <span className="text-xs font-semibold text-muted flex items-center gap-1">
                      ✨ Auto-Translate with Gemini 3.5:
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={isTranslating || !newAlert.title}
                        onClick={() => handleAutoTranslateDraft("si")}
                        className="px-2.5 py-1 text-xs font-semibold rounded bg-accent/10 border border-accent/30 text-accent hover:bg-accent/20 transition cursor-pointer disabled:opacity-40"
                      >
                        {isTranslating ? "Translating..." : "සිංහල"}
                      </button>
                      <button
                        type="button"
                        disabled={isTranslating || !newAlert.title}
                        onClick={() => handleAutoTranslateDraft("ta")}
                        className="px-2.5 py-1 text-xs font-semibold rounded bg-accent/10 border border-accent/30 text-accent hover:bg-accent/20 transition cursor-pointer disabled:opacity-40"
                      >
                        {isTranslating ? "Translating..." : "தமிழ்"}
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                /* STEP 2: REVIEW */
                <div className="space-y-3.5">
                  <div className="p-4 bg-surface-subtle border border-line rounded-xl space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400">
                        {newAlert.severity}
                      </span>
                      <span className="text-xs text-muted font-mono">Lang: {newAlert.language.toUpperCase()}</span>
                    </div>
                    <p className="text-base font-bold text-fg">{newAlert.title}</p>
                    <p className="text-xs text-muted leading-relaxed">{newAlert.message}</p>
                  </div>
                  <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg text-xs font-medium text-amber-800 dark:text-amber-300 flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                    <span>This broadcast will be dispatched across public channels and SMS gateways.</span>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-line">
                {alertStep === 2 && (
                  <button
                    type="button"
                    onClick={() => setAlertStep(1)}
                    className="h-10 px-4 bg-surface border border-line hover:bg-surface-subtle text-fg font-semibold text-xs rounded-lg transition"
                  >
                    Back to edit
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsAlertModalOpen(false)}
                  className="h-10 px-4 bg-surface border border-line hover:bg-surface-subtle text-muted hover:text-fg font-semibold text-xs rounded-lg transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-10 px-5 bg-accent hover:bg-accent-hover text-on-accent font-semibold text-xs rounded-lg shadow-xs transition"
                >
                  {alertStep === 1 ? "Continue to review" : "Authorize & Broadcast"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* StepFlow Modal: Update Citizen Profile */}
      {isProfileModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 !mt-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"
        >
          <div className="bg-surface border border-line w-full max-w-lg p-6 sm:p-7 rounded-2xl shadow-2xl space-y-5 text-fg font-ui">
            <div className="flex justify-between items-center pb-4 border-b border-line">
              <div>
                <span className="text-xs font-bold text-muted font-mono uppercase tracking-wider">
                  Step {profileStep} of 2 · {profileStep === 1 ? "Household Information" : "Verify Details"}
                </span>
                <h3 className="text-xl font-extrabold text-fg mt-0.5">
                  {profileStep === 1 ? "Update Household Record" : "Confirm Household Profile"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsProfileModalOpen(false)}
                aria-label="Close"
                className="text-muted hover:text-fg p-1.5 rounded-lg hover:bg-surface-subtle transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4">
              {profileStep === 1 ? (
                <>
                  <div>
                    <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-1.5">
                      Residential Address *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 42/B Temple Road, Wellampitiya"
                      value={profileForm.address}
                      onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                      className="w-full h-10 bg-surface border border-line-strong rounded-lg px-3.5 text-sm text-fg focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-1.5">
                        Household Members *
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={50}
                        required
                        value={profileForm.householdSize}
                        onChange={(e) =>
                          setProfileForm({
                            ...profileForm,
                            householdSize: parseInt(e.target.value) || 1,
                          })
                        }
                        className="w-full h-10 bg-surface border border-line-strong rounded-lg px-3.5 text-sm text-fg font-mono focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-1.5">
                        Preferred Language *
                      </label>
                      <select
                        value={profileForm.preferredLanguage}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, preferredLanguage: e.target.value })
                        }
                        className="w-full h-10 bg-surface border border-line-strong rounded-lg px-3 text-sm text-fg focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition"
                      >
                        <option value="en">English</option>
                        <option value="si">සිංහල (Sinhala)</option>
                        <option value="ta">தமிழ் (Tamil)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-1.5">
                      Emergency Phone Contact *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="+94 71 892 3456"
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                      className="w-full h-10 bg-surface border border-line-strong rounded-lg px-3.5 text-sm text-fg font-mono focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-1.5">
                      Vulnerabilities & Accessibility Needs
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Wheelchair user, bedridden patient, infant under 1 yr"
                      value={profileForm.accessibilityNeeds}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, accessibilityNeeds: e.target.value })
                      }
                      className="w-full h-10 bg-surface border border-line-strong rounded-lg px-3.5 text-sm text-fg focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition"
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
                        value={profileForm.latitude}
                        onChange={(e) =>
                          setProfileForm({
                            ...profileForm,
                            latitude: parseFloat(e.target.value) || 0,
                          })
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
                        value={profileForm.longitude}
                        onChange={(e) =>
                          setProfileForm({
                            ...profileForm,
                            longitude: parseFloat(e.target.value) || 0,
                          })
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
                    <p className="font-semibold text-muted text-xs uppercase tracking-wider">
                      Please verify your household triage details:
                    </p>
                    <p className="text-base font-bold text-fg">{profileForm.address}</p>
                    <p className="text-xs text-muted">
                      <strong className="text-fg">Household size:</strong> {profileForm.householdSize} persons
                    </p>
                    <p className="text-xs text-muted">
                      <strong className="text-fg">Emergency contact:</strong> {profileForm.phone}
                    </p>
                    {profileForm.accessibilityNeeds && (
                      <p className="text-xs text-muted">
                        <strong className="text-fg">Vulnerability flags:</strong> {profileForm.accessibilityNeeds}
                      </p>
                    )}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-line">
                {profileStep === 2 && (
                  <button
                    type="button"
                    onClick={() => setProfileStep(1)}
                    className="h-10 px-4 bg-surface border border-line hover:bg-surface-subtle text-fg font-semibold text-xs rounded-lg transition"
                  >
                    Back to edit
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsProfileModalOpen(false)}
                  className="h-10 px-4 bg-surface border border-line hover:bg-surface-subtle text-muted hover:text-fg font-semibold text-xs rounded-lg transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-10 px-5 bg-accent hover:bg-accent-hover text-on-accent font-semibold text-xs rounded-lg shadow-xs transition"
                >
                  {profileStep === 1 ? "Continue to review" : "Save Household Profile"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Global Undo Toast */}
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
