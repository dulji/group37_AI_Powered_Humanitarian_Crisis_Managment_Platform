import React, { useEffect, useState } from "react";
import { apiClient } from "../api/apiClient";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import {
  OrganisationType,
  OrganisationTypeLabels,
  type Organisation,
  type CreateOrganisationRequest,
} from "../types/api";
import {
  Plus,
  Mail,
  Phone,
  MapPin,
  RefreshCw,
  X,
  Check,
  ShieldCheck,
} from "lucide-react";

export const OrganisationsDashboard: React.FC = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [organisations, setOrganisations] = useState<Organisation[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedType, setSelectedType] = useState<number | "ALL">("ALL");

  // StepFlow modal for registration
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [step, setStep] = useState<1 | 2>(1); // 1: Details, 2: Review
  const [formData, setFormData] = useState<CreateOrganisationRequest>({
    name: "",
    type: OrganisationType.Government,
    contactEmail: "",
    contactPhone: "",
    address: "",
  });
  const [modalSubmitting, setModalSubmitting] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  const fetchOrganisations = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.get<Organisation[]>("/organisations");
      setOrganisations(res.data);
    } catch {
      setError("We could not load the organisations list. The database may be offline.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrganisations();
  }, [user]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 1) {
      setStep(2); // Move to review step
      return;
    }

    setModalSubmitting(true);
    setModalError(null);
    try {
      await apiClient.post("/organisations", formData);
      setIsModalOpen(false);
      setStep(1);
      setFormData({
        name: "",
        type: OrganisationType.Government,
        contactEmail: "",
        contactPhone: "",
        address: "",
      });
      await fetchOrganisations();
    } catch {
      setModalError("Could not register agency. Verify you have SuperAdmin privileges.");
    } finally {
      setModalSubmitting(false);
    }
  };

  const filteredOrgs =
    selectedType === "ALL"
      ? organisations
      : organisations.filter((o) => o.type === selectedType);

  const canCreateOrg = user?.role === "SuperAdmin";

  const getOrgTypeLabel = (type: number): string => {
    switch (type) {
      case OrganisationType.Government:
        return t("orgTypeGov");
      case OrganisationType.NonGovernmental:
        return t("orgTypeNgo");
      case OrganisationType.UnitedNations:
        return t("orgTypeUN");
      case OrganisationType.PrivateSector:
        return t("orgTypePrivate");
      case OrganisationType.CommunityGroup:
        return t("orgTypeCommunity");
      default:
        return t("orgPartner");
    }
  };

  return (
    <div className="space-y-6 font-ui">
      {/* Screen Title & Action */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-5 border-b border-line">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-fg">
            {t("orgTitle")}
          </h2>
          <p className="text-sm text-muted mt-1">
            {t("orgSubtitle")}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={fetchOrganisations}
            disabled={loading}
            className="h-10 px-3.5 bg-surface border border-line hover:bg-surface-subtle hover:border-line-strong text-fg text-sm font-semibold rounded-lg shadow-xs flex items-center gap-1.5 transition"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            <span>{t("refresh")}</span>
          </button>

          {canCreateOrg && (
            <button
              type="button"
              onClick={() => {
                setStep(1);
                setIsModalOpen(true);
              }}
              className="h-10 px-4 bg-accent hover:bg-accent-hover text-on-accent text-sm font-semibold rounded-lg shadow-xs flex items-center gap-1.5 transition"
            >
              <Plus className="h-4 w-4" />
              <span>{t("btnRegisterAgency")}</span>
            </button>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
        <div className="bg-surface border border-line rounded-xl p-5 shadow-card hover:border-line-strong transition">
          <span className="text-xs font-bold text-muted uppercase tracking-wider">{t("kpiTotalAgencies")}</span>
          <div className="text-3xl font-extrabold text-fg mt-2 font-mono">
            {organisations.length}
          </div>
          <p className="text-xs text-muted mt-1">{t("kpiTotalAgenciesDesc")}</p>
        </div>

        <div className="bg-surface border border-line rounded-xl p-5 shadow-card hover:border-line-strong transition">
          <span className="text-xs font-bold text-muted uppercase tracking-wider">{t("kpiOperationalDeployments")}</span>
          <div className="text-3xl font-extrabold text-fg mt-2 font-mono">
            {organisations.filter((o) => o.isActive).length}
          </div>
          <p className="text-xs text-muted mt-1">{t("kpiOperationalDeploymentsDesc")}</p>
        </div>

        <div className="bg-surface border border-line rounded-xl p-5 shadow-card hover:border-line-strong transition">
          <span className="text-xs font-bold text-muted uppercase tracking-wider">{t("kpiAccessLevel")}</span>
          <div className="text-xl font-bold text-fg mt-2 flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-accent" />
            <span>{canCreateOrg ? `${user?.role} (${t("fullAccess")})` : t("directoryView")}</span>
          </div>
          <p className="text-xs text-muted mt-1">
            {canCreateOrg ? t("canRegisterAccredit") : t("readOnlyAccess")}
          </p>
        </div>
      </div>

      {/* Filter by Organisation Type */}
      <div className="pt-2">
        <span className="block text-xs font-bold text-muted mb-2 uppercase tracking-wider">
          {t("agencyTypeLabel")}
        </span>
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedType("ALL")}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg border transition ${
              selectedType === "ALL"
                ? "bg-fg text-bg border-fg shadow-xs"
                : "bg-surface border-line text-muted hover:text-fg hover:bg-surface-subtle"
            }`}
          >
            {t("all")} ({organisations.length})
          </button>
          {Object.entries(OrganisationTypeLabels).map(([typeKey]) => {
            const typeNum = Number(typeKey);
            const count = organisations.filter((o) => o.type === typeNum).length;
            return (
              <button
                key={typeKey}
                type="button"
                onClick={() => setSelectedType(typeNum)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg border transition whitespace-nowrap ${
                  selectedType === typeNum
                    ? "bg-fg text-bg border-fg shadow-xs"
                    : "bg-surface border-line text-muted hover:text-fg hover:bg-surface-subtle"
                }`}
              >
                {getOrgTypeLabel(typeNum)} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Feedback Banner */}
      {error && (
        <div className="p-4 bg-surface border border-line rounded-xl text-fg text-sm shadow-card flex items-center justify-between">
          <span>{error}</span>
          <button
            type="button"
            onClick={fetchOrganisations}
            className="text-xs underline font-bold text-accent"
          >
            {t("tryAgain")}
          </button>
        </div>
      )}

      {/* Directory Grid */}
      {loading ? (
        <div className="p-12 text-center text-muted text-sm">
          {t("loading")}
        </div>
      ) : filteredOrgs.length === 0 ? (
        <div className="p-12 text-center bg-surface border border-line rounded-xl text-muted text-sm shadow-card">
          {t("noData")}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredOrgs.map((org) => (
            <div
              key={org.id}
              className="bg-surface border border-line rounded-xl p-5 shadow-card hover:shadow-md hover:border-line-strong transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <h3 className="font-bold text-lg text-fg leading-tight">
                    {org.name}
                  </h3>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-surface-subtle text-muted border border-line shrink-0">
                    {getOrgTypeLabel(org.type)}
                  </span>
                </div>

                <div className="space-y-2 text-xs text-muted">
                  <div className="flex items-center gap-2">
                    <Mail className="h-3.5 w-3.5 text-muted shrink-0" />
                    <span className="truncate">{org.contactEmail}</span>
                  </div>
                  {org.contactPhone && (
                    <div className="flex items-center gap-2 font-mono">
                      <Phone className="h-3.5 w-3.5 text-muted shrink-0" />
                      <span>{org.contactPhone}</span>
                    </div>
                  )}
                  {org.address && (
                    <div className="flex items-start gap-2">
                      <MapPin className="h-3.5 w-3.5 text-muted shrink-0 mt-0.5" />
                      <span className="line-clamp-2">{org.address}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-5 pt-3.5 border-t border-line flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5 font-semibold text-fg">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  <span>{t("activePartner")}</span>
                </div>
                <span className="text-muted font-mono text-[11px]">
                  {new Date(org.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 2-Step Registration Modal */}
      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 !mt-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"
        >
          <div className="bg-surface border border-line w-full max-w-lg p-6 sm:p-7 rounded-2xl shadow-2xl space-y-5 text-fg font-ui">
            {/* Modal Header */}
            <div className="flex justify-between items-center pb-4 border-b border-line">
              <div>
                <span className="text-xs font-bold text-muted font-mono uppercase tracking-wider">
                  Step {step} of 2 · {step === 1 ? "Agency Details" : "Review & Confirm"}
                </span>
                <h3 className="text-xl font-extrabold text-fg mt-0.5">
                  {step === 1 ? "Register Relief Organisation" : "Verify Information"}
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

            {modalError && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-600 rounded-lg text-xs font-semibold">
                {modalError}
              </div>
            )}

            <form onSubmit={handleCreate} className="space-y-4">
              {step === 1 ? (
                <>
                  <div>
                    <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-1.5">
                      Organisation Legal Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Disaster Management Centre"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full h-10 bg-surface border border-line-strong rounded-lg px-3.5 text-sm text-fg focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-1.5">
                      Sector / Agency Type *
                    </label>
                    <select
                      value={formData.type}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          type: Number(e.target.value) as OrganisationType,
                        })
                      }
                      className="w-full h-10 bg-surface border border-line-strong rounded-lg px-3 text-sm text-fg focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition"
                    >
                      {Object.entries(OrganisationTypeLabels).map(([val, label]) => (
                        <option key={val} value={val}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-1.5">
                        Official Contact Email *
                      </label>
                      <input
                        type="email"
                        required
                        placeholder="agency@gov.lk"
                        value={formData.contactEmail}
                        onChange={(e) =>
                          setFormData({ ...formData, contactEmail: e.target.value })
                        }
                        className="w-full h-10 bg-surface border border-line-strong rounded-lg px-3.5 text-sm text-fg focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-1.5">
                        Emergency Hotline Phone
                      </label>
                      <input
                        type="tel"
                        placeholder="+94 11 234 5678"
                        value={formData.contactPhone}
                        onChange={(e) =>
                          setFormData({ ...formData, contactPhone: e.target.value })
                        }
                        className="w-full h-10 bg-surface border border-line-strong rounded-lg px-3.5 text-sm text-fg font-mono focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-1.5">
                      HQ / Operation Office Address
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Street, City, Province"
                      value={formData.address}
                      onChange={(e) =>
                        setFormData({ ...formData, address: e.target.value })
                      }
                      className="w-full bg-surface border border-line-strong rounded-lg p-3 text-sm text-fg focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition"
                    />
                  </div>
                </>
              ) : (
                /* STEP 2: REVIEW */
                <div className="space-y-3.5">
                  <div className="p-4 bg-surface-subtle border border-line rounded-xl space-y-2 text-sm">
                    <p className="font-semibold text-muted text-xs uppercase tracking-wider">
                      Please verify these accredited details:
                    </p>
                    <p className="text-lg font-bold text-fg">{formData.name}</p>
                    <p className="text-sm text-muted">
                      <strong className="text-fg">Sector:</strong>{" "}
                      {OrganisationTypeLabels[formData.type]}
                    </p>
                    <p className="text-sm text-muted">
                      <strong className="text-fg">Email:</strong> {formData.contactEmail}
                    </p>
                    {formData.contactPhone && (
                      <p className="text-sm text-muted">
                        <strong className="text-fg">Phone:</strong> {formData.contactPhone}
                      </p>
                    )}
                    {formData.address && (
                      <p className="text-sm text-muted">
                        <strong className="text-fg">Address:</strong> {formData.address}
                      </p>
                    )}
                  </div>
                  <div className="p-3 bg-accent/10 border border-accent/20 rounded-lg text-xs font-medium text-accent">
                    This organisation will be accredited and immediately visible to crisis responders.
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-line">
                {step === 2 && (
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    disabled={modalSubmitting}
                    className="h-10 px-4 bg-surface border border-line hover:bg-surface-subtle text-fg font-semibold text-xs rounded-lg transition"
                  >
                    Back to edit
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  disabled={modalSubmitting}
                  className="h-10 px-4 bg-surface border border-line hover:bg-surface-subtle text-muted hover:text-fg font-semibold text-xs rounded-lg transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={modalSubmitting}
                  className="h-10 px-5 bg-accent hover:bg-accent-hover text-on-accent font-semibold text-xs rounded-lg shadow-xs transition flex items-center gap-1.5"
                >
                  {modalSubmitting ? (
                    <RefreshCw className="h-4 w-4 animate-spin" />
                  ) : step === 1 ? (
                    <span>Continue to review</span>
                  ) : (
                    <>
                      <Check className="h-4 w-4" />
                      <span>Confirm accreditation</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
