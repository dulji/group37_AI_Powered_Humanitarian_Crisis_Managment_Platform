import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "../context/AuthContext";
import { shelterService } from "../api/shelterService";
import type { Shelter, CreateShelterRequest } from "../types/api";
import {
    Home,
    RefreshCw,
    Plus,
    Pencil,
    Trash2,
    X,
    MapPin,
    Search,
    Accessibility,
    Building,
    Check,
    AlertCircle,
    ShieldCheck,
} from "lucide-react";
import { UndoToast } from "./UndoToast";

const emptyForm: CreateShelterRequest = {
    name: "",
    address: "",
    capacity: 50,
    latitude: 6.9271,
    longitude: 79.8612,
    isAccessible: false,
    facilities: "",
};

export function SheltersDashboard() {
    const { user } = useAuth();
    const canManageShelters = user?.role === "SuperAdmin" || user?.role === "CrisisManager" || user?.role === "ShelterManager";

    const [shelters, setShelters] = useState<Shelter[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [formOpen, setFormOpen] = useState(false);
    const [formStep, setFormStep] = useState<1 | 2>(1);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [form, setForm] = useState<CreateShelterRequest>(emptyForm);
    const [saving, setSaving] = useState(false);
    const [filterType, setFilterType] = useState<"ALL" | "ACCESSIBLE" | "AVAILABLE">("ALL");
    const [searchQuery, setSearchQuery] = useState("");

    // Undo Toast state
    const [undoMessage, setUndoMessage] = useState<string | null>(null);
    const [deletedBackup, setDeletedBackup] = useState<Shelter | null>(null);

    const loadShelters = async () => {
        try {
            setLoading(true);
            setError("");
            const data = await shelterService.getAll();
            setShelters(data);
        } catch (err) {
            console.error("Failed to load shelters:", err);
            setError("Unable to connect to live shelters backend.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        void loadShelters();
    }, []);

    const openCreateForm = () => {
        setEditingId(null);
        setForm({ ...emptyForm });
        setFormStep(1);
        setFormOpen(true);
    };

    const openEditForm = (shelter: Shelter) => {
        setEditingId(shelter.id);
        setForm({
            name: shelter.name,
            address: shelter.address,
            capacity: shelter.capacity,
            latitude: shelter.latitude,
            longitude: shelter.longitude,
            isAccessible: shelter.isAccessible,
            facilities: shelter.facilities ?? "",
        });
        setFormStep(1);
        setFormOpen(true);
    };

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (formStep === 1) {
            setFormStep(2);
            return;
        }

        try {
            setSaving(true);
            if (editingId) {
                await shelterService.update(editingId, form);
                setUndoMessage(`Shelter "${form.name}" updated successfully.`);
            } else {
                await shelterService.create(form);
                setUndoMessage(`Shelter "${form.name}" registered and accredited.`);
            }

            setFormOpen(false);
            setEditingId(null);
            setForm({ ...emptyForm });
            await loadShelters();
        } catch (err) {
            console.error("Failed to save shelter:", err);
            setError("Failed to persist shelter. Verify backend connectivity.");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (shelter: Shelter) => {
        try {
            await shelterService.delete(shelter.id);
            setDeletedBackup(shelter);
            setUndoMessage(`Shelter "${shelter.name}" decommissioned.`);
            await loadShelters();
        } catch (err) {
            console.error("Failed to delete shelter:", err);
            setError("Unable to delete shelter. Active evacuees may still be allocated.");
        }
    };

    const handleUndo = async () => {
        if (!deletedBackup) return;
        try {
            await shelterService.create({
                name: deletedBackup.name,
                address: deletedBackup.address,
                capacity: deletedBackup.capacity,
                latitude: deletedBackup.latitude,
                longitude: deletedBackup.longitude,
                isAccessible: deletedBackup.isAccessible,
                facilities: deletedBackup.facilities,
            });
            setUndoMessage(`Restored shelter "${deletedBackup.name}".`);
            setDeletedBackup(null);
            await loadShelters();
        } catch {
            setError("Failed to undo shelter deletion.");
        }
    };

    // Filter & Search Logic
    const filteredShelters = shelters.filter((s) => {
        const matchesSearch =
            s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            s.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (s.facilities && s.facilities.toLowerCase().includes(searchQuery.toLowerCase()));

        if (!matchesSearch) return false;
        if (filterType === "ACCESSIBLE") return s.isAccessible;
        if (filterType === "AVAILABLE") return s.availableCapacity > 0;
        return true;
    });

    const totalCapacity = shelters.reduce((sum, s) => sum + s.capacity, 0);
    const totalOccupancy = shelters.reduce((sum, s) => sum + s.occupancy, 0);
    const occupancyPercent = totalCapacity > 0 ? Math.round((totalOccupancy / totalCapacity) * 100) : 0;
    const accessibleCount = shelters.filter((s) => s.isAccessible).length;
    const availableCount = shelters.filter((s) => s.availableCapacity > 0).length;

    return (
        <div className="space-y-6">
            {/* Module Eyebrow Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-line pb-5">
                <div>
                    <span className="text-xs font-mono font-bold tracking-wider uppercase text-accent">
                        Module 3 · Logistics & Evacuation Infrastructure
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-fg mt-0.5">
                        Emergency Shelters & Safe Havens
                    </h2>
                    <p className="text-sm text-muted mt-1">
                        Accredited disaster safe havens, evacuation capacities, and live occupancy across crisis sectors.
                    </p>
                </div>

                <div className="flex items-center gap-2.5">
                    <button
                        type="button"
                        onClick={() => void loadShelters()}
                        disabled={loading}
                        className="h-10 px-3.5 bg-surface border border-line hover:bg-surface-subtle hover:border-line-strong text-fg text-sm font-semibold rounded-lg shadow-xs flex items-center gap-1.5 transition disabled:opacity-50 cursor-pointer"
                    >
                        <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
                        <span>Refresh</span>
                    </button>
                    {canManageShelters && (
                        <button
                            type="button"
                            onClick={openCreateForm}
                            className="h-10 px-4 bg-accent hover:bg-accent-hover text-on-accent text-sm font-semibold rounded-lg shadow-xs flex items-center gap-1.5 transition cursor-pointer"
                        >
                            <Plus className="h-4 w-4" />
                            <span>Register haven</span>
                        </button>
                    )}
                </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
                <div className="bg-surface border border-line rounded-xl p-5 shadow-card hover:border-line-strong transition">
                    <span className="text-xs font-bold text-muted uppercase tracking-wider">Total Shelters</span>
                    <div className="text-3xl font-extrabold text-fg mt-2 font-mono">
                        {shelters.length}
                    </div>
                    <p className="text-xs text-muted mt-1">Accredited safe havens in registry</p>
                </div>

                <div className="bg-surface border border-line rounded-xl p-5 shadow-card hover:border-line-strong transition">
                    <span className="text-xs font-bold text-muted uppercase tracking-wider">Total Haven Capacity</span>
                    <div className="text-3xl font-extrabold text-fg mt-2 font-mono">
                        {totalCapacity.toLocaleString()}
                    </div>
                    <p className="text-xs text-muted mt-1">Maximum accredited evacuee beds</p>
                </div>

                <div className="bg-surface border border-line rounded-xl p-5 shadow-card hover:border-line-strong transition">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-muted uppercase tracking-wider">Active Occupancy</span>
                        <span className="text-xs font-mono font-bold text-muted">{occupancyPercent}% load</span>
                    </div>
                    <div className="text-3xl font-extrabold text-fg mt-2 font-mono">
                        {totalOccupancy.toLocaleString()}
                    </div>
                    <div className="w-full bg-surface-subtle border border-line rounded-full h-1.5 mt-2.5 overflow-hidden">
                        <div
                            className={`h-full transition-all duration-300 ${occupancyPercent > 85 ? "bg-red-600" : occupancyPercent > 60 ? "bg-orange-500" : "bg-emerald-600"
                                }`}
                            style={{ width: `${Math.min(occupancyPercent, 100)}%` }}
                        />
                    </div>
                </div>
            </div>

            {/* Filter and Search Bar */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-1">
                <div className="flex items-center gap-2 overflow-x-auto pb-1 w-full sm:w-auto">
                    <button
                        type="button"
                        onClick={() => setFilterType("ALL")}
                        className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg border transition whitespace-nowrap ${filterType === "ALL"
                            ? "bg-fg text-bg border-fg shadow-xs"
                            : "bg-surface border-line text-muted hover:text-fg hover:bg-surface-subtle"
                            }`}
                    >
                        All Shelters ({shelters.length})
                    </button>
                    <button
                        type="button"
                        onClick={() => setFilterType("ACCESSIBLE")}
                        className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg border transition whitespace-nowrap flex items-center gap-1.5 ${filterType === "ACCESSIBLE"
                            ? "bg-fg text-bg border-fg shadow-xs"
                            : "bg-surface border-line text-muted hover:text-fg hover:bg-surface-subtle"
                            }`}
                    >
                        <Accessibility className="h-3.5 w-3.5" />
                        <span>Accessible Only ({accessibleCount})</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => setFilterType("AVAILABLE")}
                        className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg border transition whitespace-nowrap ${filterType === "AVAILABLE"
                            ? "bg-fg text-bg border-fg shadow-xs"
                            : "bg-surface border-line text-muted hover:text-fg hover:bg-surface-subtle"
                            }`}
                    >
                        Available Space ({availableCount})
                    </button>
                </div>

                <div className="relative w-full sm:w-72">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted" />
                    <input
                        type="text"
                        placeholder="Search shelters or locations..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-9 pr-3 py-1.5 text-xs bg-surface border border-line-strong rounded-lg text-fg placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-accent"
                    />
                </div>
            </div>

            {/* Error Notice */}
            {error && (
                <div className="p-4 bg-surface border border-line rounded-xl text-fg text-sm shadow-card flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <AlertCircle className="h-4 w-4 text-red-500" />
                        <span>{error}</span>
                    </div>
                    <button
                        type="button"
                        onClick={() => void loadShelters()}
                        className="text-xs underline font-bold text-accent"
                    >
                        Retry Connection
                    </button>
                </div>
            )}

            {/* Shelters Card Grid */}
            {loading ? (
                <div className="p-12 text-center text-muted text-sm">
                    <RefreshCw className="h-5 w-5 animate-spin mx-auto mb-2 text-accent" />
                    Loading registered safe havens...
                </div>
            ) : filteredShelters.length === 0 ? (
                <div className="p-12 text-center bg-surface border border-line rounded-xl text-muted text-sm shadow-card space-y-3">
                    <Home className="h-8 w-8 mx-auto text-muted/60" />
                    <p className="font-semibold text-fg">No shelters match the criteria</p>
                    <p className="text-xs text-muted max-w-sm mx-auto">
                        {searchQuery
                            ? "No records matched your search query. Try clearing the filter."
                            : "No emergency evacuation safe havens are registered in this sector."}
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {filteredShelters.map((shelter) => {
                        const percent = shelter.capacity > 0 ? Math.round((shelter.occupancy / shelter.capacity) * 100) : 0;
                        const isFull = shelter.availableCapacity <= 0;

                        return (
                            <div
                                key={shelter.id}
                                className="bg-surface border border-line rounded-xl p-5 shadow-card hover:shadow-md hover:border-line-strong transition flex flex-col justify-between"
                            >
                                <div>
                                    {/* Card Header */}
                                    <div className="flex items-start justify-between gap-3 mb-2.5">
                                        <h3 className="font-bold text-base text-fg leading-tight">
                                            {shelter.name}
                                        </h3>
                                        {shelter.isAccessible ? (
                                            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 shrink-0 flex items-center gap-1">
                                                <Accessibility className="h-3 w-3" />
                                                <span>Accessible</span>
                                            </span>
                                        ) : (
                                            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-surface-subtle text-muted border border-line shrink-0">
                                                Standard
                                            </span>
                                        )}
                                    </div>

                                    {/* Address & GPS */}
                                    <div className="space-y-1.5 text-xs text-muted mb-4">
                                        <div className="flex items-start gap-1.5 text-xs text-fg">
                                            <MapPin className="h-3.5 w-3.5 text-accent shrink-0 mt-0.5" />
                                            <span className="line-clamp-2">{shelter.address}</span>
                                        </div>
                                        <div className="text-[11px] font-mono text-muted pl-5">
                                            GPS: {shelter.latitude.toFixed(4)}, {shelter.longitude.toFixed(4)}
                                        </div>
                                    </div>

                                    {/* Facilities */}
                                    {shelter.facilities && (
                                        <div className="mb-4 text-xs text-muted bg-surface-subtle/60 border border-line/60 rounded-lg p-2.5 flex items-start gap-2">
                                            <Building className="h-3.5 w-3.5 text-muted shrink-0 mt-0.5" />
                                            <p className="line-clamp-2 text-[11px] leading-relaxed">{shelter.facilities}</p>
                                        </div>
                                    )}

                                    {/* Capacity Bar */}
                                    <div className="border-t border-line/60 pt-3">
                                        <div className="flex items-center justify-between text-xs mb-1.5">
                                            <span className="text-muted font-medium">Evacuee Load</span>
                                            <span className="font-mono font-bold text-fg">
                                                {shelter.occupancy} / {shelter.capacity} beds
                                            </span>
                                        </div>
                                        <div className="w-full bg-surface-subtle border border-line rounded-full h-2 overflow-hidden">
                                            <div
                                                className={`h-full transition-all ${isFull ? "bg-red-600" : percent > 80 ? "bg-orange-500" : "bg-accent"
                                                    }`}
                                                style={{ width: `${Math.min(percent, 100)}%` }}
                                            />
                                        </div>
                                        <div className="flex items-center justify-between text-[11px] font-mono mt-1 text-muted">
                                            <span>{percent}% full</span>
                                            <span className={isFull ? "text-red-500 font-bold" : "text-emerald-600 font-semibold"}>
                                                {isFull ? "Full capacity" : `${shelter.availableCapacity} available`}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Card Actions */}
                                {canManageShelters && (
                                    <div className="flex items-center justify-end gap-2 pt-4 mt-4 border-t border-line">
                                        <button
                                            type="button"
                                            onClick={() => openEditForm(shelter)}
                                            className="h-8 px-3 bg-surface border border-line hover:border-line-strong hover:bg-surface-subtle text-xs font-semibold rounded-lg text-fg shadow-xs flex items-center gap-1.5 transition cursor-pointer"
                                        >
                                            <Pencil className="h-3.5 w-3.5 text-muted" />
                                            <span>Edit</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => void handleDelete(shelter)}
                                            className="h-8 px-2.5 bg-surface border border-line hover:bg-red-500/10 hover:border-red-500/20 text-muted hover:text-red-600 text-xs font-semibold rounded-lg shadow-xs transition cursor-pointer"
                                            title="Decommission shelter"
                                        >
                                            <Trash2 className="h-3.5 w-3.5" />
                                        </button>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}

            {/* 2-Step StepFlow Registration / Edit Modal */}
            {formOpen && (
                <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
                    <div className="bg-surface border border-line rounded-2xl max-w-xl w-full p-6 shadow-2xl relative space-y-5 animate-in fade-in zoom-in-95 duration-150">
                        {/* Header */}
                        <div className="flex items-center justify-between border-b border-line pb-4">
                            <div>
                                <span className="text-xs font-mono font-bold tracking-wider uppercase text-accent">
                                    Step {formStep} of 2 · {formStep === 1 ? "Haven Identity & Location" : "Review & Verification"}
                                </span>
                                <h3 className="text-lg font-bold text-fg mt-0.5">
                                    {editingId ? "Update Shelter Details" : "Register Emergency Haven"}
                                </h3>
                            </div>
                            <button
                                type="button"
                                onClick={() => setFormOpen(false)}
                                className="text-muted hover:text-fg p-1 rounded-lg hover:bg-surface-subtle transition"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        {/* Form */}
                        <form onSubmit={handleSubmit} className="space-y-4">
                            {formStep === 1 ? (
                                <div className="space-y-3.5">
                                    <div>
                                        <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-1">
                                            Facility Name *
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            placeholder="e.g. Royal College Sports Complex"
                                            value={form.name}
                                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                                            className="w-full h-10 bg-surface border border-line-strong rounded-lg px-3 text-sm text-fg focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-1">
                                            Street Address *
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            placeholder="e.g. Rajakeeya Mawatha, Colombo 07"
                                            value={form.address}
                                            onChange={(e) => setForm({ ...form, address: e.target.value })}
                                            className="w-full h-10 bg-surface border border-line-strong rounded-lg px-3 text-sm text-fg focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition"
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-3">
                                        <div>
                                            <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-1">
                                                Latitude
                                            </label>
                                            <input
                                                type="number"
                                                step="any"
                                                value={form.latitude}
                                                onChange={(e) => setForm({ ...form, latitude: Number(e.target.value) })}
                                                className="w-full h-10 bg-surface font-mono border border-line-strong rounded-lg px-3 text-sm text-fg focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-1">
                                                Longitude
                                            </label>
                                            <input
                                                type="number"
                                                step="any"
                                                value={form.longitude}
                                                onChange={(e) => setForm({ ...form, longitude: Number(e.target.value) })}
                                                className="w-full h-10 bg-surface font-mono border border-line-strong rounded-lg px-3 text-sm text-fg focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-1">
                                            Maximum Capacity (Beds) *
                                        </label>
                                        <input
                                            type="number"
                                            min="1"
                                            max="100000"
                                            required
                                            value={form.capacity}
                                            onChange={(e) => setForm({ ...form, capacity: Number(e.target.value) })}
                                            className="w-full h-10 bg-surface font-mono border border-line-strong rounded-lg px-3 text-sm text-fg focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-1">
                                            On-Site Facilities
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="e.g. Clean drinking water, backup generator, medical room"
                                            value={form.facilities}
                                            onChange={(e) => setForm({ ...form, facilities: e.target.value })}
                                            className="w-full h-10 bg-surface border border-line-strong rounded-lg px-3 text-sm text-fg focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition"
                                        />
                                    </div>

                                    <label className="flex items-center gap-3 p-3 bg-surface-subtle border border-line rounded-lg cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={form.isAccessible}
                                            onChange={(e) => setForm({ ...form, isAccessible: e.target.checked })}
                                            className="h-4 w-4 text-accent border-line-strong rounded focus:ring-accent"
                                        />
                                        <div>
                                            <span className="text-xs font-semibold text-fg">Wheelchair & Mobility Accessible</span>
                                            <p className="text-[11px] text-muted">Facility equipped with ground floor ramps and accessible restrooms.</p>
                                        </div>
                                    </label>
                                </div>
                            ) : (
                                /* Step 2: Review Card */
                                <div className="space-y-4">
                                    <div className="bg-surface-subtle border border-line rounded-xl p-4 space-y-3">
                                        <div className="flex items-center justify-between pb-2 border-b border-line">
                                            <span className="text-xs font-bold text-muted uppercase">Shelter Summary</span>
                                            <span className="text-xs font-mono font-bold text-accent">
                                                {form.capacity} Beds
                                            </span>
                                        </div>

                                        <div className="space-y-1.5 text-xs text-fg">
                                            <div className="font-bold text-sm">{form.name}</div>
                                            <div className="text-muted flex items-center gap-1.5">
                                                <MapPin className="h-3.5 w-3.5 text-accent shrink-0" />
                                                <span>{form.address}</span>
                                            </div>
                                            <div className="text-[11px] font-mono text-muted pl-5">
                                                Coordinates: {form.latitude.toFixed(4)}, {form.longitude.toFixed(4)}
                                            </div>
                                            <div className="text-[11px] text-muted pl-5">
                                                Accessibility: {form.isAccessible ? "Wheelchair Accessible" : "Standard Mobility Access"}
                                            </div>
                                            {form.facilities && (
                                                <div className="text-[11px] text-muted pl-5">
                                                    Facilities: {form.facilities}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <div className="bg-blue-500/10 border border-blue-500/20 text-blue-700 dark:text-blue-400 p-3.5 rounded-lg text-xs flex items-start gap-2.5">
                                        <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5" />
                                        <div>
                                            <span className="font-semibold">Review before publishing:</span>
                                            <p className="mt-0.5 text-[11px] opacity-90">
                                                Once accredited, field dispatchers and crisis managers will allocate displaced citizens to this haven based on available capacity.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Modal Actions */}
                            <div className="flex items-center justify-between pt-4 border-t border-line">
                                {formStep === 2 ? (
                                    <button
                                        type="button"
                                        onClick={() => setFormStep(1)}
                                        className="h-10 px-4 text-xs font-semibold border border-line rounded-lg text-fg hover:bg-surface-subtle transition"
                                    >
                                        Back to edit
                                    </button>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => setFormOpen(false)}
                                        className="h-10 px-4 text-xs font-semibold border border-line rounded-lg text-fg hover:bg-surface-subtle transition"
                                    >
                                        Cancel
                                    </button>
                                )}

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="h-10 px-5 bg-accent hover:bg-accent-hover text-on-accent text-xs font-semibold rounded-lg shadow-xs transition flex items-center gap-1.5 disabled:opacity-50"
                                >
                                    {saving ? (
                                        <RefreshCw className="h-4 w-4 animate-spin" />
                                    ) : formStep === 1 ? (
                                        <span>Continue to review</span>
                                    ) : (
                                        <>
                                            <Check className="h-4 w-4" />
                                            <span>{editingId ? "Confirm update" : "Confirm registration"}</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* UndoToast Notification */}
            {undoMessage && (
                <UndoToast
                    message={undoMessage}
                    onUndo={handleUndo}
                    onDismiss={() => {
                        setUndoMessage(null);
                        setDeletedBackup(null);
                    }}
                />
            )}
        </div>
    );
}