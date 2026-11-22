import React, { useEffect, useState } from "react";
import { apiClient } from "../api/apiClient";
import { useAuth } from "../context/AuthContext";
import {
    OrganisationType,
    OrganisationTypeLabels,
    type Organisation,
    type CreateOrganisationRequest,
} from "../types/api";
import {
    Building2,
    Plus,
    Mail,
    Phone,
    MapPin,
    CheckCircle2,
    Filter,
    RefreshCw,
    AlertCircle,
    X,
    ShieldCheck,
} from "lucide-react";

export const OrganisationsDashboard: React.FC = () => {
    const { user } = useAuth();
    const [organisations, setOrganisations] = useState<Organisation[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedType, setSelectedType] = useState<number | "ALL">("ALL");

    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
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
        } catch (err: any) {
            setError(err.response?.data?.message || "Failed to load organisations. Ensure the .NET API is running.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrganisations();
    }, [user]); // Re-fetch whenever login state changes

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        setModalSubmitting(true);
        setModalError(null);

        try {
            await apiClient.post("/organisations", formData);
            setIsModalOpen(false);
            setFormData({
                name: "",
                type: OrganisationType.Government,
                contactEmail: "",
                contactPhone: "",
                address: "",
            });
            await fetchOrganisations();
        } catch (err: any) {
            setModalError(
                err.response?.data?.message ||
                "Creation failed. Verify you are logged in as SuperAdmin or CrisisManager."
            );
        } finally {
            setModalSubmitting(false);
        }
    };

    const filteredOrgs = selectedType === "ALL"
        ? organisations
        : organisations.filter((o) => o.type === selectedType);

    const canCreateOrg = user?.role === "SuperAdmin";

    return (
        <div className="space-y-6">
            {/* Top Banner / Hero */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-gray-900/60 p-6 rounded-2xl border border-gray-800 backdrop-blur-md">
                <div>
                    <h1 className="text-2xl font-bold text-white tracking-tight flex items-center space-x-3">
                        <Building2 className="h-7 w-7 text-sky-400" />
                        <span>Relief Organisations & Agencies</span>
                    </h1>
                    <p className="text-sm text-gray-400 mt-1">
                        Official disaster management agencies, NGOs, and UN humanitarian partners.
                    </p>
                </div>

                <div className="flex items-center space-x-3">
                    <button
                        onClick={fetchOrganisations}
                        disabled={loading}
                        className="p-2.5 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-300 border border-gray-700 transition"
                        title="Refresh List"
                    >
                        <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
                    </button>

                    {canCreateOrg && (
                        <button
                            onClick={() => setIsModalOpen(true)}
                            className="flex items-center space-x-2 bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white font-semibold px-4 py-2.5 rounded-xl text-sm shadow-lg shadow-sky-500/20 transition"
                        >
                            <Plus className="h-4 w-4" />
                            <span>Register Organisation</span>
                        </button>
                    )}
                </div>
            </div>

            {/* Stats Bar */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-gray-900/80 p-5 rounded-2xl border border-gray-800">
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Total Agencies</p>
                    <p className="text-3xl font-extrabold text-white mt-1">{organisations.length}</p>
                </div>
                <div className="bg-gray-900/80 p-5 rounded-2xl border border-gray-800">
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Active Operations</p>
                    <p className="text-3xl font-extrabold text-emerald-400 mt-1">
                        {organisations.filter((o) => o.isActive).length}
                    </p>
                </div>
                <div className="bg-gray-900/80 p-5 rounded-2xl border border-gray-800">
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Role Access</p>
                    <p className="text-sm font-semibold text-sky-400 mt-2 flex items-center space-x-1.5">
                        <CheckCircle2 className="h-4 w-4" />
                        <span>{canCreateOrg ? `${user?.role} (Full Access)` : "Read-Only Access"}</span>
                    </p>
                </div>
            </div>

            {/* Filter Tabs */}
            <div className="flex items-center space-x-2 overflow-x-auto pb-2">
                <Filter className="h-4 w-4 text-gray-400 mr-2 flex-shrink-0" />
                <button
                    onClick={() => setSelectedType("ALL")}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${selectedType === "ALL"
                        ? "bg-sky-500 text-white"
                        : "bg-gray-800 text-gray-400 hover:text-white"
                        }`}
                >
                    All ({organisations.length})
                </button>
                {Object.entries(OrganisationTypeLabels).map(([typeKey, label]) => {
                    const typeNum = Number(typeKey);
                    const count = organisations.filter((o) => o.type === typeNum).length;
                    return (
                        <button
                            key={typeKey}
                            onClick={() => setSelectedType(typeNum)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition ${selectedType === typeNum
                                ? "bg-sky-500 text-white"
                                : "bg-gray-800 text-gray-400 hover:text-white"
                                }`}
                        >
                            {label} ({count})
                        </button>
                    );
                })}
            </div>

            {/* Error Message */}
            {error && (
                <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 p-4 rounded-xl flex items-center space-x-3 text-sm">
                    <AlertCircle className="h-5 w-5 text-rose-400 flex-shrink-0" />
                    <span>{error}</span>
                </div>
            )}

            {/* Cards Grid */}
            {loading ? (
                <div className="py-16 text-center text-gray-500">
                    <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-3 text-sky-400" />
                    <p>Querying SQL Server via .NET 10 API...</p>
                </div>
            ) : filteredOrgs.length === 0 ? (
                <div className="bg-gray-900/40 border border-gray-800 rounded-2xl p-12 text-center text-gray-400">
                    <Building2 className="h-12 w-12 mx-auto text-gray-600 mb-3" />
                    <p className="font-medium text-white">No organisations found</p>
                    <p className="text-xs text-gray-500 mt-1">Try selecting another filter or register a new one.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {filteredOrgs.map((org) => (
                        <div
                            key={org.id}
                            className="bg-gray-900/90 border border-gray-800 hover:border-gray-700/80 rounded-2xl p-6 shadow-lg transition flex flex-col justify-between"
                        >
                            <div>
                                <div className="flex items-start justify-between gap-3 mb-3">
                                    <h3 className="font-bold text-white text-lg tracking-tight">{org.name}</h3>
                                    <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-sky-500/15 text-sky-400 border border-sky-500/30 whitespace-nowrap">
                                        {OrganisationTypeLabels[org.type]}
                                    </span>
                                </div>

                                <div className="space-y-2 text-xs text-gray-400 mt-4">
                                    <div className="flex items-center space-x-2">
                                        <Mail className="h-3.5 w-3.5 text-gray-500" />
                                        <span>{org.contactEmail}</span>
                                    </div>
                                    {org.contactPhone && (
                                        <div className="flex items-center space-x-2">
                                            <Phone className="h-3.5 w-3.5 text-gray-500" />
                                            <span>{org.contactPhone}</span>
                                        </div>
                                    )}
                                    {org.address && (
                                        <div className="flex items-center space-x-2">
                                            <MapPin className="h-3.5 w-3.5 text-gray-500" />
                                            <span className="truncate">{org.address}</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="mt-5 pt-4 border-t border-gray-800/80 flex items-center justify-between text-xs">
                                <span className="flex items-center space-x-1.5 text-emerald-400 font-medium">
                                    <ShieldCheck className="h-4 w-4" />
                                    <span>Verified Agency</span>
                                </span>
                                <span className="text-gray-500 font-mono text-[11px]">
                                    {new Date(org.createdAt).toLocaleDateString()}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Modal: Register Organisation */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
                    <div className="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-lg p-6 shadow-2xl relative">
                        <button
                            onClick={() => setIsModalOpen(false)}
                            className="absolute top-5 right-5 text-gray-400 hover:text-white"
                        >
                            <X className="h-5 w-5" />
                        </button>

                        <h2 className="text-xl font-bold text-white mb-1 flex items-center space-x-2">
                            <Building2 className="h-5 w-5 text-sky-400" />
                            <span>Register Relief Organisation</span>
                        </h2>
                        <p className="text-xs text-gray-400 mb-4">
                            Requires SuperAdmin or CrisisManager authorization.
                        </p>

                        {modalError && (
                            <div className="mb-4 p-3 bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs rounded-xl">
                                {modalError}
                            </div>
                        )}

                        <form onSubmit={handleCreate} className="space-y-4 text-sm">
                            <div>
                                <label className="block text-xs font-semibold text-gray-300 mb-1">
                                    Organisation Name *
                                </label>
                                <input
                                    type="text"
                                    required
                                    placeholder="e.g. World Food Programme"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-sky-500"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-gray-300 mb-1">
                                    Agency Type *
                                </label>
                                <select
                                    value={formData.type}
                                    onChange={(e) =>
                                        setFormData({ ...formData, type: Number(e.target.value) as OrganisationType })
                                    }
                                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-sky-500"
                                >
                                    {Object.entries(OrganisationTypeLabels).map(([key, label]) => (
                                        <option key={key} value={key}>
                                            {label}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-gray-300 mb-1">
                                    Official Contact Email *
                                </label>
                                <input
                                    type="email"
                                    required
                                    placeholder="contact@agency.org"
                                    value={formData.contactEmail}
                                    onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-sky-500"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-gray-300 mb-1">
                                    Contact Phone
                                </label>
                                <input
                                    type="text"
                                    placeholder="+94 11 234 5678"
                                    value={formData.contactPhone}
                                    onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-sky-500"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-gray-300 mb-1">
                                    Headquarters / Field Address
                                </label>
                                <input
                                    type="text"
                                    placeholder="Colombo, Sri Lanka"
                                    value={formData.address}
                                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-sky-500"
                                />
                            </div>

                            <div className="pt-3 flex justify-end space-x-3">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-4 py-2 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 text-xs font-semibold"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={modalSubmitting}
                                    className="px-5 py-2 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white font-semibold text-xs shadow-lg shadow-sky-500/20"
                                >
                                    {modalSubmitting ? "Creating..." : "Confirm Registration"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};