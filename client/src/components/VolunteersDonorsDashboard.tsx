import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { apiClient } from "../api/apiClient";
import type {
  Campaign,
  Donation,
  Donor,
  Volunteer,
  CreateCampaignRequest,
  CreateDonationRequest,
  RegisterVolunteerRequest,
  RegisterDonorRequest,
} from "../types/api";
import {
  DollarSign,
  Plus,
  RefreshCw,
  Flag,
  Check,
  X,
  HeartHandshake,
  Users,
} from "lucide-react";
import { UndoToast } from "./UndoToast";
import { AccessNotice } from "./AccessNotice";

interface VolunteersDonorsDashboardProps {
  onOpenLogin?: () => void;
}

export function VolunteersDonorsDashboard({ onOpenLogin }: VolunteersDonorsDashboardProps) {
  const { user, isAuthenticated } = useAuth();
  const { t } = useLanguage();
  const canManageFinancials = user?.role === "SuperAdmin" || user?.role === "CrisisManager";
  const canManageVolunteers =
    user?.role === "SuperAdmin" ||
    user?.role === "CrisisManager" ||
    user?.role === "FieldResponder";

  const [subTab, setSubTab] = useState<"donations" | "volunteers">("donations");

  // State
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [donations, setDonations] = useState<Donation[]>([]);
  const [donors, setDonors] = useState<Donor[]>([]);
  const [volunteers, setVolunteers] = useState<Volunteer[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Undo Toast state
  const [undoMessage, setUndoMessage] = useState<string | null>(null);
  const [undoAction, setUndoAction] = useState<(() => void) | null>(null);

  // Modals & Flows
  const [isCampaignModalOpen, setIsCampaignModalOpen] = useState(false);
  const [isDonationModalOpen, setIsDonationModalOpen] = useState(false);
  const [isDonorModalOpen, setIsDonorModalOpen] = useState(false);
  const [donationStep, setDonationStep] = useState<1 | 2>(1); // 1: Inputs, 2: Review
  const [isVolunteerModalOpen, setIsVolunteerModalOpen] = useState(false);

  // Forms
  const [newDonor, setNewDonor] = useState<RegisterDonorRequest>({
    userId: crypto.randomUUID(),
    name: "",
    type: "Individual",
    email: "",
  });

  const [newCampaign, setNewCampaign] = useState<CreateCampaignRequest>({
    crisisEventId: "00000000-0000-0000-0000-000000000001",
    title: "",
    targetAmount: 50000,
    startDate: new Date().toISOString().split("T")[0],
  });

  const [newDonation, setNewDonation] = useState<CreateDonationRequest>({
    donorId: "",
    campaignId: "",
    type: "Monetary",
    amount: 5000,
    description: "Emergency relief contribution",
  });

  const [newVolunteer, setNewVolunteer] = useState<RegisterVolunteerRequest>({
    userId: crypto.randomUUID(),
    fullName: "",
    phone: "",
    latitude: 6.9271,
    longitude: 79.8612,
  });

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      if (subTab === "donations") {
        // Campaigns are public for all roles
        const cRes = await apiClient.get<Campaign[]>("/campaigns");
        setCampaigns(cRes.data);
        if (cRes.data.length > 0 && !newDonation.campaignId) {
          setNewDonation((prev) => ({ ...prev, campaignId: cRes.data[0].id }));
        }

        // Donations & Donors ledgers are restricted to SuperAdmin and CrisisManager
        if (canManageFinancials) {
          const [dRes, donorsRes] = await Promise.all([
            apiClient.get<Donation[]>("/donations"),
            apiClient.get<Donor[]>("/donors"),
          ]);
          setDonations(dRes.data);
          setDonors(donorsRes.data);
          if (donorsRes.data.length > 0 && !newDonation.donorId) {
            setNewDonation((prev) => ({ ...prev, donorId: donorsRes.data[0].id }));
          }
        } else {
          setDonations([]);
          setDonors([]);
        }
      } else {
        // Volunteer Roster is restricted to SuperAdmin, CrisisManager, and FieldResponder
        if (canManageVolunteers) {
          const vRes = await apiClient.get<Volunteer[]>("/volunteers");
          setVolunteers(vRes.data);
        } else {
          setVolunteers([]);
        }
      }
    } catch (err: unknown) {
      const status = (err as { response?: { status?: number } })?.response?.status;
      if (status !== 401 && status !== 403) {
        setError(t("errServerUnreachable"));
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [subTab, user]);

  const handleRegisterDonor = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiClient.post<Donor>("/donors", {
        ...newDonor,
        userId: crypto.randomUUID(),
      });
      setIsDonorModalOpen(false);
      const donorName = newDonor.name;
      setNewDonor({
        userId: crypto.randomUUID(),
        name: "",
        type: "Individual",
        email: "",
      });
      await fetchData();
      setNewDonation((prev) => ({ ...prev, donorId: res.data.id }));
      setUndoMessage(`Donor ${donorName} registered.`);
      setUndoAction(() => () => {});
    } catch {
      setError("Could not register donor. Ensure email is valid.");
    }
  };

  const handleCreateCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiClient.post("/campaigns", newCampaign);
      setIsCampaignModalOpen(false);
      setNewCampaign({
        crisisEventId: "00000000-0000-0000-0000-000000000001",
        title: "",
        targetAmount: 50000,
        startDate: new Date().toISOString().split("T")[0],
      });
      fetchData();
      setUndoMessage("Campaign launched successfully.");
      setUndoAction(() => () => {});
    } catch {
      setError("We could not launch this campaign. Check your connection.");
    }
  };

  const handleCreateDonation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (donationStep === 1) {
      setDonationStep(2); // Move to review step
      return;
    }

    try {
      await apiClient.post("/donations", newDonation);
      setIsDonationModalOpen(false);
      setDonationStep(1);
      fetchData();
      setUndoMessage(`Donation of LKR ${Number(newDonation.amount).toLocaleString()} recorded.`);
      setUndoAction(() => () => {});
    } catch {
      setError("We could not record this donation. Ensure a valid donor and campaign are selected.");
    }
  };

  const handleRegisterVolunteer = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...newVolunteer,
        userId: newVolunteer.userId || crypto.randomUUID(),
      };
      await apiClient.post("/volunteers", payload);
      const registeredName = newVolunteer.fullName;
      setIsVolunteerModalOpen(false);
      setNewVolunteer({
        userId: crypto.randomUUID(),
        fullName: "",
        phone: "",
        latitude: 6.9271,
        longitude: 79.8612,
      });
      fetchData();
      setUndoMessage(`Volunteer ${registeredName} registered.`);
      setUndoAction(() => () => {});
    } catch {
      setError("Could not register volunteer. Check required fields.");
    }
  };

  const handleVerifyVolunteer = async (id: string, name: string) => {
    try {
      await apiClient.put(`/volunteers/${id}/verify`);
      fetchData();
      setUndoMessage(`Volunteer ${name} verified.`);
      setUndoAction(() => () => {});
    } catch {
      setError("Could not verify volunteer.");
    }
  };

  const handleFlagDonation = async (id: string) => {
    try {
      await apiClient.put(`/donations/${id}/flag`);
      fetchData();
      setUndoMessage("Donation flagged for compliance review.");
      setUndoAction(() => () => {});
    } catch {
      setError("Could not flag donation.");
    }
  };

  const totalDonationAmount = donations.reduce((sum, d) => sum + Number(d.amount), 0);
  const flaggedCount = donations.filter((d) => d.isFlagged).length;
  const verifiedVolunteersCount = volunteers.filter((v) => v.isVerified).length;

  return (
    <div className="space-y-6 font-ui">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-5 border-b border-line">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-fg">
            {t("volunteersTitle")}
          </h2>
          <p className="text-sm text-muted mt-1">
            {t("volunteersSubtitle")}
          </p>
        </div>

        {/* Sub-tab pills */}
        <div className="flex items-center gap-2.5">
          <div className="flex border border-line bg-surface-subtle p-0.5 rounded-lg text-xs font-semibold">
            <button
              type="button"
              onClick={() => setSubTab("donations")}
              className={`px-3 py-1.5 rounded-md transition flex items-center gap-1.5 ${
                subTab === "donations"
                  ? "bg-surface text-fg shadow-xs font-bold"
                  : "text-muted hover:text-fg"
              }`}
            >
              <HeartHandshake className="h-3.5 w-3.5" />
              <span>{t("subtabDonations")}</span>
            </button>
            <button
              type="button"
              onClick={() => setSubTab("volunteers")}
              className={`px-3 py-1.5 rounded-md transition flex items-center gap-1.5 ${
                subTab === "volunteers"
                  ? "bg-surface text-fg shadow-xs font-bold"
                  : "text-muted hover:text-fg"
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              <span>{t("subtabVolunteers")}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={fetchData}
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
          <button type="button" onClick={fetchData} className="text-xs underline font-bold text-accent">
            Try again
          </button>
        </div>
      )}

      {/* SUB-TAB 1: DONATIONS & CAMPAIGNS */}
      {subTab === "donations" && (
        <div className="space-y-6">
          {/* KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            <div className="bg-surface border border-line rounded-xl p-5 shadow-card hover:border-line-strong transition">
              <span className="text-xs font-bold text-muted uppercase tracking-wider">{t("kpiActiveAppeals")}</span>
              <div className="text-3xl font-extrabold text-fg mt-2 font-mono">
                {campaigns.length}
              </div>
              <p className="text-xs text-muted mt-1">{t("ongoingHumanitarianAppeals")}</p>
            </div>

            <div className="bg-surface border border-line rounded-xl p-5 shadow-card hover:border-line-strong transition">
              <span className="text-xs font-bold text-muted uppercase tracking-wider">{t("kpiCapitalRaised")}</span>
              <div className="text-3xl font-extrabold text-fg mt-2 font-mono">
                {canManageFinancials
                  ? `LKR ${totalDonationAmount.toLocaleString()}`
                  : t("accessRestrictedValue")}
              </div>
              <p className="text-xs text-muted mt-1">{t("directPublicAid")}</p>
            </div>

            <div className="bg-surface border border-line rounded-xl p-5 shadow-card hover:border-line-strong transition">
              <span className="text-xs font-bold text-muted uppercase tracking-wider">{t("kpiAmlFlagged")}</span>
              <div className="text-3xl font-extrabold text-fg mt-2 font-mono">
                {canManageFinancials ? flaggedCount : t("accessRestrictedValue")}
              </div>
              <p className="text-xs text-muted mt-1">{t("highValueContribs")}</p>
            </div>
          </div>

          {/* Action Row */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pt-2">
            <h3 className="text-lg font-bold text-fg">{t("activeReliefAppeals")}</h3>
            {canManageFinancials && (
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsDonorModalOpen(true)}
                  className="h-10 px-3.5 bg-surface border border-line hover:bg-surface-subtle text-fg text-xs font-semibold rounded-lg shadow-xs flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  <span>{t("btnRegisterDonor")}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsCampaignModalOpen(true)}
                  className="h-10 px-3.5 bg-surface border border-line hover:bg-surface-subtle text-fg text-xs font-semibold rounded-lg shadow-xs flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  <span>{t("btnLaunchCampaign")}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDonationStep(1);
                    setIsDonationModalOpen(true);
                  }}
                  className="h-10 px-4 bg-accent hover:bg-accent-hover text-on-accent text-xs font-semibold rounded-lg shadow-xs flex items-center gap-1.5 transition cursor-pointer"
                >
                  <DollarSign className="h-4 w-4" />
                  <span>{t("btnRecordDonation")}</span>
                </button>
              </div>
            )}
          </div>

          {/* Campaigns Table */}
          <div className="border border-line rounded-xl bg-surface overflow-hidden shadow-card">
            <div className="px-5 py-3 border-b border-line bg-surface-subtle/50 flex justify-between items-center">
              <span className="font-semibold text-xs text-fg uppercase tracking-wider">{t("activeReliefAppeals")}</span>
              <span className="text-xs font-mono text-muted">{campaigns.length} {t("total")}</span>
            </div>
            {campaigns.length === 0 ? (
              <div className="p-8 text-center text-muted text-sm">
                {t("noAppealsYet")}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm font-ui">
                  <thead className="border-b border-line text-muted uppercase text-[11px] font-mono bg-surface-subtle/30">
                    <tr>
                      <th className="py-3 px-5">{t("appealTitle")}</th>
                      <th className="py-3 px-5">{t("targetFunding")}</th>
                      <th className="py-3 px-5">{t("startDate")}</th>
                      <th className="py-3 px-5">{t("status")}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {campaigns.map((c) => (
                      <tr key={c.id} className="hover:bg-surface-subtle/40 transition">
                        <td className="py-3 px-5 font-semibold text-fg">{c.title}</td>
                        <td className="py-3 px-5 font-mono text-fg">
                          LKR {Number(c.targetAmount).toLocaleString()}
                        </td>
                        <td className="py-3 px-5 font-mono text-muted text-xs">
                          {new Date(c.startDate).toLocaleDateString()}
                        </td>
                        <td className="py-3 px-5">
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                            <Check className="h-3.5 w-3.5" />
                            {t("status" + c.status, c.status)}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Donations Ledger Table */}
          {!canManageFinancials ? (
            <AccessNotice
              compact
              title={t("accessLedgerRestrictedTitle")}
              description={t("accessLedgerRestrictedDesc")}
              currentRole={user?.role}
              isAuthenticated={isAuthenticated}
              onOpenLogin={onOpenLogin}
            />
          ) : (
          <div className="border border-line rounded-xl bg-surface overflow-hidden shadow-card">
            <div className="px-5 py-3 border-b border-line bg-surface-subtle/50 flex justify-between items-center">
              <div>
                <span className="font-semibold text-xs text-fg uppercase tracking-wider">{t("donationForensicLedger")}</span>
                <p className="text-xs text-muted">{t("amlThresholdCheck")}</p>
              </div>
              <span className="text-xs font-mono text-muted">{donations.length} {t("records")}</span>
            </div>
            {donations.length === 0 ? (
              <div className="p-8 text-center text-muted text-sm">
                {t("noDonationsYet")}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm font-ui">
                  <thead className="border-b border-line text-muted uppercase text-[11px] font-mono bg-surface-subtle/30">
                    <tr>
                      <th className="py-3 px-5">{t("date")}</th>
                      <th className="py-3 px-5">{t("type")}</th>
                      <th className="py-3 px-5">{t("amount")}</th>
                      <th className="py-3 px-5">{t("memo")}</th>
                      <th className="py-3 px-5">{t("complianceState")}</th>
                      <th className="py-3 px-5">{t("actions")}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {donations.map((d) => (
                      <tr key={d.id} className="hover:bg-surface-subtle/40 transition">
                        <td className="py-3 px-5 font-mono text-muted text-xs">
                          {new Date(d.donatedAt).toLocaleDateString()}
                        </td>
                        <td className="py-3 px-5 font-semibold text-fg">{d.type}</td>
                        <td className="py-3 px-5 font-mono font-bold text-fg">
                          LKR {Number(d.amount).toLocaleString()}
                        </td>
                        <td className="py-3 px-5 text-muted text-xs">{d.description || "—"}</td>
                        <td className="py-3 px-5">
                          {d.isFlagged ? (
                            <span className="inline-flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400 px-2.5 py-0.5 rounded-full text-xs font-semibold">
                              <Flag className="h-3 w-3 shrink-0" />
                              <span>{t("amlReviewBadge")}</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 text-xs font-medium">
                              <Check className="h-3.5 w-3.5" />
                              <span>{t("verifiedBadge")}</span>
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-5">
                          {!d.isFlagged && (
                            <button
                              type="button"
                              onClick={() => handleFlagDonation(d.id)}
                              className="text-xs text-muted hover:text-accent font-semibold transition cursor-pointer"
                            >
                              {t("flagBtn")}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
          )}
        </div>
      )}

      {/* SUB-TAB 2: VOLUNTEER ROSTER */}
      {subTab === "volunteers" && (
        <div className="space-y-6">
          {!canManageVolunteers ? (
            <AccessNotice
              title={t("accessRosterRestrictedTitle")}
              description={t("accessRosterRestrictedDesc")}
              currentRole={user?.role}
              isAuthenticated={isAuthenticated}
              onOpenLogin={onOpenLogin}
            />
          ) : (
          <>
          {/* KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            <div className="bg-surface border border-line rounded-xl p-5 shadow-card hover:border-line-strong transition">
              <span className="text-xs font-bold text-muted uppercase tracking-wider">{t("kpiTotalVolunteers")}</span>
              <div className="text-3xl font-extrabold text-fg mt-2 font-mono">
                {volunteers.length}
              </div>
              <p className="text-xs text-muted mt-1">Registered disaster responders</p>
            </div>

            <div className="bg-surface border border-line rounded-xl p-5 shadow-card hover:border-line-strong transition">
              <span className="text-xs font-bold text-muted uppercase tracking-wider">{t("kpiVerifiedResponders")}</span>
              <div className="text-3xl font-extrabold text-fg mt-2 font-mono">
                {verifiedVolunteersCount}
              </div>
              <p className="text-xs text-muted mt-1">Field-tested & background checked</p>
            </div>
          </div>

          {/* Action Row */}
          <div className="flex justify-between items-center pt-2">
            <h3 className="text-lg font-bold text-fg">Field Responder Personnel</h3>
            {canManageVolunteers && (
              <button
                type="button"
                onClick={() => setIsVolunteerModalOpen(true)}
                className="h-10 px-4 bg-accent hover:bg-accent-hover text-on-accent text-xs font-semibold rounded-lg shadow-xs flex items-center gap-1.5 transition cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Register volunteer</span>
              </button>
            )}
          </div>

          {/* Volunteers Table */}
          <div className="border border-line rounded-xl bg-surface overflow-hidden shadow-card">
            <div className="px-5 py-3 border-b border-line bg-surface-subtle/50 flex justify-between items-center">
              <span className="font-semibold text-xs text-fg uppercase tracking-wider">Active Volunteers</span>
              <span className="text-xs font-mono text-muted">{volunteers.length} total</span>
            </div>
            {volunteers.length === 0 ? (
              <div className="p-8 text-center text-muted text-sm">
                No volunteers registered yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm font-ui">
                  <thead className="border-b border-line text-muted uppercase text-[11px] font-mono bg-surface-subtle/30">
                    <tr>
                      <th className="py-3 px-5">Name</th>
                      <th className="py-3 px-5">Phone</th>
                      <th className="py-3 px-5">Coordinates</th>
                      <th className="py-3 px-5">Status</th>
                      <th className="py-3 px-5">Credentials</th>
                      <th className="py-3 px-5">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {volunteers.map((v) => (
                      <tr key={v.id} className="hover:bg-surface-subtle/40 transition">
                        <td className="py-3 px-5 font-semibold text-fg">{v.fullName}</td>
                        <td className="py-3 px-5 font-mono text-fg text-xs">{v.phone}</td>
                        <td className="py-3 px-5 font-mono text-muted text-xs">
                          {v.latitude.toFixed(4)}, {v.longitude.toFixed(4)}
                        </td>
                        <td className="py-3 px-5">
                          <span className="text-xs font-medium px-2 py-0.5 rounded-md bg-surface-subtle text-fg border border-line">
                            {v.status}
                          </span>
                        </td>
                        <td className="py-3 px-5">
                          {v.isVerified ? (
                            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                              <Check className="h-3.5 w-3.5" />
                              <span>Certified</span>
                            </span>
                          ) : (
                            <span className="text-muted text-xs">Unverified</span>
                          )}
                        </td>
                        <td className="py-3 px-5">
                          {!v.isVerified ? (
                            canManageVolunteers ? (
                              <button
                                type="button"
                                onClick={() => handleVerifyVolunteer(v.id, v.fullName)}
                                className="h-8 px-3 bg-surface border border-line hover:bg-surface-subtle text-fg text-xs font-semibold rounded-lg shadow-xs transition cursor-pointer"
                              >
                                Verify credentials
                              </button>
                            ) : (
                              <span className="text-muted text-xs">Pending review</span>
                            )
                          ) : (
                            <span className="text-muted text-xs font-mono">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
          </>
          )}
        </div>
      )}

      {/* StepFlow Modal: Record Donation */}
      {isDonationModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 !mt-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"
        >
          <div className="bg-surface border border-line w-full max-w-lg p-6 sm:p-7 rounded-2xl shadow-2xl space-y-5 text-fg font-ui">
            <div className="flex justify-between items-center pb-4 border-b border-line">
              <div>
                <span className="text-xs font-bold text-muted font-mono uppercase tracking-wider">
                  Step {donationStep} of 2 · {donationStep === 1 ? "Contribution Details" : "Review & Submit"}
                </span>
                <h3 className="text-xl font-extrabold text-fg mt-0.5">
                  {donationStep === 1 ? "Record Relief Donation" : "Verify Contribution"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsDonationModalOpen(false)}
                aria-label="Close"
                className="text-muted hover:text-fg p-1.5 rounded-lg hover:bg-surface-subtle transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateDonation} className="space-y-4">
              {donationStep === 1 ? (
                <>
                  <div>
                    <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-1.5">
                      Target Humanitarian Appeal *
                    </label>
                    <select
                      required
                      value={newDonation.campaignId}
                      onChange={(e) =>
                        setNewDonation({ ...newDonation, campaignId: e.target.value })
                      }
                      className="w-full h-10 bg-surface border border-line-strong rounded-lg px-3 text-sm text-fg focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition"
                    >
                      <option value="">Select a Campaign</option>
                      {campaigns.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  {donors.length > 0 ? (
                    <div>
                      <div className="flex justify-between items-center mb-1.5">
                        <label className="block text-xs font-bold text-muted uppercase tracking-wider">
                          Select Registered Donor *
                        </label>
                        <button
                          type="button"
                          onClick={() => setIsDonorModalOpen(true)}
                          className="text-xs underline font-semibold text-accent hover:text-accent-hover"
                        >
                          + Register new donor
                        </button>
                      </div>
                      <select
                        required
                        value={newDonation.donorId}
                        onChange={(e) => setNewDonation({ ...newDonation, donorId: e.target.value })}
                        className="w-full h-10 bg-surface border border-line-strong rounded-lg px-3 text-sm text-fg focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition"
                      >
                        <option value="">Select a Donor</option>
                        {donors.map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.name} ({d.type}) — {d.email}
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    <div className="p-4 bg-surface-subtle border border-line rounded-xl text-center space-y-2">
                      <p className="font-semibold text-sm text-fg">No donors registered yet</p>
                      <p className="text-xs text-muted">A donor profile is required to attach the contribution.</p>
                      <button
                        type="button"
                        onClick={() => setIsDonorModalOpen(true)}
                        className="h-9 px-4 bg-accent hover:bg-accent-hover text-on-accent text-xs font-semibold rounded-lg shadow-xs transition"
                      >
                        Register donor profile now
                      </button>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-1.5">
                      Amount (LKR) *
                    </label>
                    <input
                      type="number"
                      required
                      min={1}
                      value={newDonation.amount}
                      onChange={(e) =>
                        setNewDonation({
                          ...newDonation,
                          amount: parseFloat(e.target.value) || 0,
                        })
                      }
                      className="w-full h-10 bg-surface border border-line-strong rounded-lg px-3.5 text-base font-mono font-bold text-fg focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition"
                    />
                    <p className="text-xs font-mono text-muted mt-1">
                      Formatted: LKR {Number(newDonation.amount).toLocaleString()}
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-1.5">
                      Description / Purpose
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Flash flood relief supplies"
                      value={newDonation.description}
                      onChange={(e) =>
                        setNewDonation({ ...newDonation, description: e.target.value })
                      }
                      className="w-full h-10 bg-surface border border-line-strong rounded-lg px-3.5 text-sm text-fg focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition"
                    />
                  </div>
                </>
              ) : (
                /* STEP 2: REVIEW */
                <div className="space-y-3.5">
                  <div className="bg-surface-subtle border border-line p-4 rounded-xl space-y-2 text-sm">
                    <p className="font-semibold text-muted text-xs uppercase tracking-wider">Summary of contribution:</p>
                    <p className="text-2xl font-mono font-extrabold text-fg">
                      LKR {Number(newDonation.amount).toLocaleString()}
                    </p>
                    <p className="text-xs text-muted">
                      <strong className="text-fg">Target Appeal:</strong>{" "}
                      {campaigns.find((c) => c.id === newDonation.campaignId)?.title || "Selected Campaign"}
                    </p>
                    <p className="text-xs text-muted">
                      <strong className="text-fg">Donor:</strong>{" "}
                      {donors.find((d) => d.id === newDonation.donorId)?.name || newDonation.donorId}
                    </p>
                    {newDonation.description && (
                      <p className="text-xs text-muted">
                        <strong className="text-fg">Memo:</strong> {newDonation.description}
                      </p>
                    )}
                  </div>

                  {newDonation.amount >= 100000 && (
                    <div className="bg-amber-500/10 border border-amber-500/20 text-amber-800 dark:text-amber-300 p-3.5 rounded-xl text-xs font-medium flex items-center gap-2.5">
                      <Flag className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                      <div>
                        <p className="font-bold">Compliance Review Triggered (≥ LKR 100,000)</p>
                        <p className="text-[11px] opacity-90">This transaction will be flagged in the forensic ledger.</p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-line">
                {donationStep === 2 && (
                  <button
                    type="button"
                    onClick={() => setDonationStep(1)}
                    className="h-10 px-4 bg-surface border border-line hover:bg-surface-subtle text-fg font-semibold text-xs rounded-lg transition"
                  >
                    Back to edit
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsDonationModalOpen(false)}
                  className="h-10 px-4 bg-surface border border-line hover:bg-surface-subtle text-muted hover:text-fg font-semibold text-xs rounded-lg transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-10 px-5 bg-accent hover:bg-accent-hover text-on-accent font-semibold text-xs rounded-lg shadow-xs transition"
                >
                  {donationStep === 1 ? "Continue to review" : "Confirm donation"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Launch Campaign */}
      {isCampaignModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 !mt-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"
        >
          <div className="bg-surface border border-line w-full max-w-md p-6 sm:p-7 rounded-2xl shadow-2xl space-y-5 text-fg font-ui">
            <div className="flex justify-between items-center pb-4 border-b border-line">
              <h3 className="text-xl font-extrabold text-fg">Launch Relief Appeal</h3>
              <button
                type="button"
                onClick={() => setIsCampaignModalOpen(false)}
                aria-label="Close"
                className="text-muted hover:text-fg p-1.5 rounded-lg hover:bg-surface-subtle transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCampaign} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-1.5">
                  Appeal Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Flash Flood Relief Galle"
                  value={newCampaign.title}
                  onChange={(e) => setNewCampaign({ ...newCampaign, title: e.target.value })}
                  className="w-full h-10 bg-surface border border-line-strong rounded-lg px-3.5 text-sm text-fg focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-1.5">
                  Target Amount (LKR) *
                </label>
                <input
                  type="number"
                  required
                  min={100}
                  value={newCampaign.targetAmount}
                  onChange={(e) =>
                    setNewCampaign({ ...newCampaign, targetAmount: parseFloat(e.target.value) || 0 })
                  }
                  className="w-full h-10 bg-surface border border-line-strong rounded-lg px-3.5 text-base font-mono font-bold text-fg focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-1.5">
                  Start Date *
                </label>
                <input
                  type="date"
                  required
                  value={newCampaign.startDate}
                  onChange={(e) => setNewCampaign({ ...newCampaign, startDate: e.target.value })}
                  className="w-full h-10 bg-surface border border-line-strong rounded-lg px-3.5 text-sm text-fg font-mono focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-line">
                <button
                  type="button"
                  onClick={() => setIsCampaignModalOpen(false)}
                  className="h-10 px-4 bg-surface border border-line hover:bg-surface-subtle text-muted hover:text-fg font-semibold text-xs rounded-lg transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-10 px-5 bg-accent hover:bg-accent-hover text-on-accent font-semibold text-xs rounded-lg shadow-xs transition"
                >
                  Launch appeal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Register Donor */}
      {isDonorModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 !mt-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"
        >
          <div className="bg-surface border border-line w-full max-w-md p-6 sm:p-7 rounded-2xl shadow-2xl space-y-5 text-fg font-ui">
            <div className="flex justify-between items-center pb-4 border-b border-line">
              <h3 className="text-xl font-extrabold text-fg">Register Donor Profile</h3>
              <button
                type="button"
                onClick={() => setIsDonorModalOpen(false)}
                aria-label="Close"
                className="text-muted hover:text-fg p-1.5 rounded-lg hover:bg-surface-subtle transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleRegisterDonor} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-1.5">
                  Donor Legal Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. John Doe or Red Cross Relief Fund"
                  value={newDonor.name}
                  onChange={(e) => setNewDonor({ ...newDonor, name: e.target.value })}
                  className="w-full h-10 bg-surface border border-line-strong rounded-lg px-3.5 text-sm text-fg focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-1.5">
                  Donor Type *
                </label>
                <select
                  value={newDonor.type}
                  onChange={(e) => setNewDonor({ ...newDonor, type: e.target.value })}
                  className="w-full h-10 bg-surface border border-line-strong rounded-lg px-3 text-sm text-fg focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition"
                >
                  <option value="Individual">Individual</option>
                  <option value="Organisation">Organisation</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-1.5">
                  Contact Email *
                </label>
                <input
                  type="email"
                  required
                  placeholder="donor@example.com"
                  value={newDonor.email}
                  onChange={(e) => setNewDonor({ ...newDonor, email: e.target.value })}
                  className="w-full h-10 bg-surface border border-line-strong rounded-lg px-3.5 text-sm text-fg focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-line">
                <button
                  type="button"
                  onClick={() => setIsDonorModalOpen(false)}
                  className="h-10 px-4 bg-surface border border-line hover:bg-surface-subtle text-muted hover:text-fg font-semibold text-xs rounded-lg transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-10 px-5 bg-accent hover:bg-accent-hover text-on-accent font-semibold text-xs rounded-lg shadow-xs transition"
                >
                  Save donor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Register Volunteer */}
      {isVolunteerModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 !mt-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"
        >
          <div className="bg-surface border border-line w-full max-w-lg p-6 sm:p-7 rounded-2xl shadow-2xl space-y-5 text-fg font-ui">
            <div className="flex justify-between items-center pb-4 border-b border-line">
              <h3 className="text-xl font-extrabold text-fg">Register Field Volunteer</h3>
              <button
                type="button"
                onClick={() => setIsVolunteerModalOpen(false)}
                aria-label="Close"
                className="text-muted hover:text-fg p-1.5 rounded-lg hover:bg-surface-subtle transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleRegisterVolunteer} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-1.5">
                  Full Legal Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Kasun Perera"
                  value={newVolunteer.fullName}
                  onChange={(e) => setNewVolunteer({ ...newVolunteer, fullName: e.target.value })}
                  className="w-full h-10 bg-surface border border-line-strong rounded-lg px-3.5 text-sm text-fg focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-1.5">
                  Phone Contact *
                </label>
                <input
                  type="tel"
                  required
                  placeholder="+94 77 123 4567"
                  value={newVolunteer.phone}
                  onChange={(e) => setNewVolunteer({ ...newVolunteer, phone: e.target.value })}
                  className="w-full h-10 bg-surface border border-line-strong rounded-lg px-3.5 text-sm text-fg font-mono focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition"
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
                    required
                    value={newVolunteer.latitude}
                    onChange={(e) =>
                      setNewVolunteer({ ...newVolunteer, latitude: parseFloat(e.target.value) || 0 })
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
                    required
                    value={newVolunteer.longitude}
                    onChange={(e) =>
                      setNewVolunteer({ ...newVolunteer, longitude: parseFloat(e.target.value) || 0 })
                    }
                    className="w-full h-10 bg-surface border border-line-strong rounded-lg px-3.5 text-sm text-fg font-mono focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-line">
                <button
                  type="button"
                  onClick={() => setIsVolunteerModalOpen(false)}
                  className="h-10 px-4 bg-surface border border-line hover:bg-surface-subtle text-muted hover:text-fg font-semibold text-xs rounded-lg transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-10 px-5 bg-accent hover:bg-accent-hover text-on-accent font-semibold text-xs rounded-lg shadow-xs transition"
                >
                  Save volunteer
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
}
