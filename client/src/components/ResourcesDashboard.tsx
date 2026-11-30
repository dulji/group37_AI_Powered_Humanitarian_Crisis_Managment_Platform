
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import {
  Package,
  Plus,
  Search,
  AlertTriangle,
  RefreshCw,
  ArrowDownToLine,
  Truck,
  History,
  Pencil,
  Trash2,
  X,
  Boxes,
} from "lucide-react";
import {
  resourceService,
  type Resource,
  type InventoryRecord,
} from "../api/resourceService";
import { UndoToast } from "./UndoToast";
import { AccessNotice } from "./AccessNotice";

type FormMode = "create" | "edit";
type StockMode = "stock-in" | "dispatch";

interface ResourcesDashboardProps {
  onOpenLogin?: () => void;
}

export function ResourcesDashboard({ onOpenLogin }: ResourcesDashboardProps) {
  const { user, isAuthenticated } = useAuth();
  const { t } = useLanguage();
  const canViewResources =
    isAuthenticated &&
    user?.role !== "Citizen";
  const canManageResources =
    user?.role === "SuperAdmin" ||
    user?.role === "CrisisManager" ||
    user?.role === "LogisticsOfficer";

  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [undoMessage, setUndoMessage] = useState<string | null>(null);
  const [undoAction, setUndoAction] = useState<(() => void) | null>(null);
  const [lastUpdatedId, setLastUpdatedId] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [formMode, setFormMode] = useState<FormMode>("create");
  const [editingId, setEditingId] = useState<string | null>(null);

  const [showStockForm, setShowStockForm] = useState(false);
  const [stockMode, setStockMode] = useState<StockMode>("stock-in");
  const [selectedResource, setSelectedResource] = useState<Resource | null>(null);

  const [history, setHistory] = useState<InventoryRecord[]>([]);
  const [historyResource, setHistoryResource] = useState<Resource | null>(null);

  const [alternatives, setAlternatives] = useState<Resource[]>([]);
  const [alternativeResource, setAlternativeResource] = useState<Resource | null>(null);

  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: "",
    category: "",
    unit: "",
    totalQuantity: 0,
    minimumStockLevel: 0,
  });

  const [stockForm, setStockForm] = useState({
    quantity: 1,
    notes: "",
  });

  const loadResources = async () => {
    if (!canViewResources) {
      setResources([]);
      setError("");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");
      const data = await resourceService.getAll();
      setResources(data);
    } catch (err: unknown) {
      const status = (err as { response?: { status?: number } })?.response?.status;
      if (status === 401 || status === 403) {
        setResources([]);
        setError("");
      } else {
        setError(err instanceof Error ? err.message : "Unable to load resources.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadResources();
  }, [user, isAuthenticated]);

  const filteredResources = useMemo(() => {
    const term = search.toLowerCase();
    return resources.filter(
      (resource) =>
        resource.name.toLowerCase().includes(term) ||
        resource.category.toLowerCase().includes(term)
    );
  }, [resources, search]);

  const totalResources = resources.filter((r) => r.isActive).length;

  const totalAvailable = resources.reduce(
    (sum, resource) =>
      sum + (resource.isActive ? resource.availableQuantity : 0),
    0
  );

  const lowStockCount = resources.filter(
    (r) => r.isActive && r.isLowStock
  ).length;

  const openCreateForm = () => {
    setFormMode("create");
    setEditingId(null);
    setForm({
      name: "",
      category: "",
      unit: "",
      totalQuantity: 0,
      minimumStockLevel: 0,
    });
    setShowForm(true);
  };

  const openEditForm = (resource: Resource) => {
    setFormMode("edit");
    setEditingId(resource.id);
    setForm({
      name: resource.name,
      category: resource.category,
      unit: resource.unit,
      totalQuantity: resource.totalQuantity,
      minimumStockLevel: resource.minimumStockLevel,
    });
    setShowForm(true);
  };

  const saveResource = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      if (formMode === "create") {
        await resourceService.create(form);
      } else if (editingId) {
        await resourceService.update(editingId, {
          name: form.name,
          category: form.category,
          unit: form.unit,
          minimumStockLevel: form.minimumStockLevel,
        });
      }

      setShowForm(false);
      await loadResources();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save resource.");
    } finally {
      setSaving(false);
    }
  };

  const openStockForm = (resource: Resource, mode: StockMode) => {
    setSelectedResource(resource);
    setStockMode(mode);
    setStockForm({ quantity: 1, notes: "" });
    setShowStockForm(true);
  };

  const submitStockTransaction = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    if (!selectedResource) return;

    setSaving(true);
    setError("");

    try {
      const data = {
        quantity: Number(stockForm.quantity),
        notes: stockForm.notes.trim(),
      };
      const targetId = selectedResource.id;
      const currentMode = stockMode;

      let updated: Resource;
      if (currentMode === "stock-in") {
        updated = await resourceService.addStock(targetId, data);
      } else {
        updated = await resourceService.dispatchStock(targetId, data);
      }

      // Immediately update local state with fresh server response
      setResources((prev) =>
        prev.map((r) => (r.id === updated.id ? updated : r))
      );
      setLastUpdatedId(updated.id);
      setTimeout(() => setLastUpdatedId((curr) => (curr === updated.id ? null : curr)), 2500);

      // Refresh open panels if they belong to this resource
      if (historyResource?.id === updated.id) {
        const freshHistory = await resourceService.getHistory(updated.id);
        setHistory(freshHistory);
        setHistoryResource(updated);
      }
      if (alternativeResource) {
        const freshAlts = await resourceService.getAlternatives(alternativeResource.id);
        setAlternatives(freshAlts);
      }

      setShowStockForm(false);
      setUndoMessage(
        currentMode === "stock-in"
          ? `Added ${data.quantity} ${updated.unit} to ${updated.name}. Remaining stock: ${updated.availableQuantity.toLocaleString()}.`
          : `Dispatched ${data.quantity} ${updated.unit} from ${updated.name}. Remaining stock: ${updated.availableQuantity.toLocaleString()}.`
      );
      setUndoAction(() => async () => {
        try {
          const reversed =
            currentMode === "stock-in"
              ? await resourceService.dispatchStock(targetId, {
                  quantity: data.quantity,
                  notes: "Undo stock-in transaction",
                })
              : await resourceService.addStock(targetId, {
                  quantity: data.quantity,
                  notes: "Undo dispatch transaction",
                });
          setResources((prev) =>
            prev.map((r) => (r.id === reversed.id ? reversed : r))
          );
          if (historyResource?.id === reversed.id) {
            setHistory(await resourceService.getHistory(reversed.id));
            setHistoryResource(reversed);
          }
        } catch {
          // Ignore undo errors gracefully
        }
      });
      await loadResources();
    } catch (err: unknown) {
      const apiErr = err as { response?: { data?: { message?: string } }; message?: string };
      setError(
        apiErr?.response?.data?.message ||
          (err instanceof Error ? err.message : "Stock transaction failed.")
      );
    } finally {
      setSaving(false);
    }
  };

  const viewHistory = async (resource: Resource) => {
    try {
      setError("");
      const data = await resourceService.getHistory(resource.id);
      setHistory(data);
      setHistoryResource(resource);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load history.");
    }
  };

  const viewAlternatives = async (resource: Resource) => {
    try {
      setError("");
      const data = await resourceService.getAlternatives(resource.id);
      setAlternatives(data);
      setAlternativeResource(resource);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load alternatives.");
    }
  };

  const deleteResource = async (resource: Resource) => {
    if (!window.confirm(`Delete ${resource.name}?`)) return;

    try {
      setError("");
      await resourceService.delete(resource.id);
      await loadResources();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete resource.");
    }
  };

  const closePanels = () => {
    setHistoryResource(null);
    setAlternativeResource(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-line pb-5">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-fg">
            {t("inventoryTitle")}
          </h2>
          <p className="text-sm text-muted mt-1">
            {t("inventorySubtitle")}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => void loadResources()}
            disabled={loading}
            className="h-10 px-3.5 bg-surface border border-line hover:bg-surface-subtle hover:border-line-strong text-fg text-sm font-semibold rounded-lg shadow-xs flex items-center gap-1.5 transition disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            <span>{t("refresh")}</span>
          </button>
          {canManageResources && (
            <button
              type="button"
              onClick={openCreateForm}
              className="h-10 px-4 bg-accent hover:bg-accent-hover text-on-accent text-sm font-semibold rounded-lg shadow-xs flex items-center gap-1.5 transition cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>{t("addResource")}</span>
            </button>
          )}
        </div>
      </div>

      {/* Error message */}
      {error && (
        <div className="flex items-center justify-between gap-3 bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 p-4 rounded-xl shadow-xs">
          <p className="text-sm font-medium">{error}</p>
          <button onClick={() => setError("")} aria-label="Close error" className="text-red-500 hover:text-red-700 cursor-pointer">
            <X size={18} />
          </button>
        </div>
      )}

      {/* Role / Auth Gate for Unauthorized Users */}
      {!canViewResources ? (
        <AccessNotice
          title={
            isAuthenticated
              ? t("accessInventoryRestrictedTitle")
              : t("accessInventorySignInTitle")
          }
          description={
            isAuthenticated
              ? t("accessInventoryRestrictedDesc")
              : t("accessInventorySignInDesc")
          }
          currentRole={user?.role}
          isAuthenticated={isAuthenticated}
          onOpenLogin={onOpenLogin}
        />
      ) : (
      <>
      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
        <div className="bg-surface border border-line rounded-xl p-5 shadow-card hover:border-line-strong transition">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-muted uppercase tracking-wider">{t("kpiActiveResources")}</span>
            <Package className="text-accent" size={20} />
          </div>
          <p className="text-3xl font-extrabold text-fg mt-2 font-mono">
            {totalResources}
          </p>
          <p className="text-xs text-muted mt-1">{t("kpiActiveResourcesDesc")}</p>
        </div>

        <div className="bg-surface border border-line rounded-xl p-5 shadow-card hover:border-line-strong transition">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-muted uppercase tracking-wider">{t("kpiAvailableUnits")}</span>
            <Boxes className="text-emerald-600 dark:text-emerald-400" size={20} />
          </div>
          <p className="text-3xl font-extrabold text-fg mt-2 font-mono">
            {totalAvailable.toLocaleString()}
          </p>
          <p className="text-xs text-muted mt-1">{t("kpiAvailableUnitsDesc")}</p>
        </div>

        <div className="bg-surface border border-line rounded-xl p-5 shadow-card hover:border-line-strong transition">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-muted uppercase tracking-wider">{t("kpiLowStockAlerts")}</span>
            <AlertTriangle className={lowStockCount > 0 ? "text-amber-500" : "text-muted"} size={20} />
          </div>
          <p className="text-3xl font-extrabold text-fg mt-2 font-mono">
            {lowStockCount}
          </p>
          <p className="text-xs text-muted mt-1">{t("kpiLowStockAlertsDesc")}</p>
        </div>
      </div>

      {/* Low stock alert */}
      {lowStockCount > 0 && (
        <div className="flex items-start gap-3 bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 text-amber-800 dark:text-amber-300">
          <AlertTriangle className="text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" size={20} />
          <div>
            <h3 className="font-semibold text-sm">
              {t("lowStockWarning")}
            </h3>
            <p className="text-xs text-amber-700/80 dark:text-amber-300/80 mt-0.5">
              {lowStockCount} active resource(s) have reached or fallen below
              their minimum stock levels and require restocking.
            </p>
          </div>
        </div>
      )}

      {/* Inventory table */}
      <div className="bg-surface border border-line rounded-xl overflow-hidden shadow-card">
        <div className="p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-line">
          <div>
            <h3 className="text-lg font-bold text-fg">{t("inventoryTableTitle")}</h3>
            <p className="text-xs text-muted mt-0.5">
              {t("inventoryTableSubtitle")}
            </p>
          </div>

          <div className="relative flex items-center bg-surface border border-line rounded-lg px-3 py-2 focus-within:border-accent shadow-xs w-full sm:w-64">
            <Search size={16} className="text-muted shrink-0 mr-2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("search")}
              className="bg-transparent outline-none text-sm text-fg placeholder:text-muted w-full"
            />
          </div>
        </div>

        {loading ? (
          <div className="p-12 text-center text-muted">
            <RefreshCw className="animate-spin mx-auto mb-3 text-accent" size={24} />
            <p className="text-sm font-medium">{t("loading")}</p>
          </div>
        ) : filteredResources.length === 0 ? (
          <div className="p-12 text-center text-muted">
            <Package size={36} className="mx-auto mb-3 text-muted/50" />
            <p className="text-sm font-medium text-fg">{t("noData")}</p>
            <p className="text-xs text-muted mt-1">Try adjusting your search criteria or register a new resource.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-surface-subtle border-b border-line text-muted uppercase text-xs font-mono font-semibold">
                <tr>
                  <th className="px-5 py-3.5">{t("colResourceName")}</th>
                  <th className="px-5 py-3.5">{t("colCategory")}</th>
                  <th className="px-5 py-3.5">Total Received</th>
                  <th className="px-5 py-3.5">{t("colAvailableStock")}</th>
                  <th className="px-5 py-3.5">{t("colMinThreshold")}</th>
                  <th className="px-5 py-3.5">{t("status")}</th>
                  <th className="px-5 py-3.5 text-right">{t("actions")}</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-line">
                {filteredResources.map((resource) => {
                  const dispatchedCount = Math.max(0, resource.totalQuantity - resource.availableQuantity);
                  const isRecentlyUpdated = lastUpdatedId === resource.id;

                  return (
                  <tr
                    key={resource.id}
                    className={`transition-colors duration-500 ${
                      isRecentlyUpdated
                        ? "bg-emerald-500/10"
                        : "hover:bg-surface-subtle/50"
                    }`}
                  >
                    <td className="px-5 py-4">
                      <div className="font-semibold text-fg">{resource.name}</div>
                      <div className="text-xs text-muted font-mono mt-0.5">
                        Unit: {resource.unit}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-muted">
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-surface-subtle border border-line text-fg">
                        {t("cat" + resource.category, resource.category)}
                      </span>
                    </td>
                    <td className="px-5 py-4 font-mono text-muted">
                      {resource.totalQuantity.toLocaleString()}
                    </td>
                    <td className="px-5 py-4 font-mono">
                      <div className="font-bold text-fg">
                        {resource.availableQuantity.toLocaleString()}
                      </div>
                      {dispatchedCount > 0 && (
                        <div className="text-[11px] text-muted mt-0.5">
                          {dispatchedCount.toLocaleString()} dispatched
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-4 font-mono text-muted">
                      {resource.minimumStockLevel.toLocaleString()}
                    </td>
                    <td className="px-5 py-4">
                      {!resource.isActive ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-surface-subtle border border-line text-muted">
                          {t("statusInactive")}
                        </span>
                      ) : resource.isLowStock ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-400">
                          {t("statusLowStock")}
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400">
                          {t("statusAvailable")}
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {canManageResources && (
                          <>
                            <button
                              title="Edit resource"
                              onClick={() => openEditForm(resource)}
                              className="p-1.5 rounded-lg border border-line bg-surface hover:bg-surface-subtle text-muted hover:text-fg transition shadow-xs cursor-pointer"
                            >
                              <Pencil size={15} />
                            </button>
                            <button
                              title="Stock in"
                              onClick={() => openStockForm(resource, "stock-in")}
                              disabled={!resource.isActive}
                              className="p-1.5 rounded-lg border border-line bg-surface hover:bg-surface-subtle text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 transition shadow-xs disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowDownToLine size={15} />
                            </button>
                            <button
                              title="Dispatch stock"
                              onClick={() => openStockForm(resource, "dispatch")}
                              disabled={!resource.isActive}
                              className="p-1.5 rounded-lg border border-line bg-surface hover:bg-surface-subtle text-accent hover:text-accent-hover transition shadow-xs disabled:opacity-30 cursor-pointer"
                            >
                              <Truck size={15} />
                            </button>
                          </>
                        )}
                        <button
                          title="Inventory history"
                          onClick={() => viewHistory(resource)}
                          className="p-1.5 rounded-lg border border-line bg-surface hover:bg-surface-subtle text-muted hover:text-fg transition shadow-xs cursor-pointer"
                        >
                          <History size={15} />
                        </button>
                        <button
                          title="Alternative resources"
                          onClick={() => viewAlternatives(resource)}
                          className="p-1.5 rounded-lg border border-line bg-surface hover:bg-surface-subtle text-muted hover:text-fg transition shadow-xs cursor-pointer"
                        >
                          <Boxes size={15} />
                        </button>
                        {canManageResources && (
                          <button
                            title="Delete resource"
                            onClick={() => deleteResource(resource)}
                            className="p-1.5 rounded-lg border border-line bg-surface hover:bg-surface-subtle text-red-500 hover:text-red-700 transition shadow-xs cursor-pointer"
                          >
                            <Trash2 size={15} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="p-4 border-t border-line flex justify-between items-center bg-surface-subtle/30">
          <span className="text-xs text-muted font-mono">
            Showing {filteredResources.length} of {resources.length} resource(s)
          </span>
          <button
            onClick={loadResources}
            className="flex items-center gap-1.5 text-xs font-semibold text-accent hover:text-accent-hover transition cursor-pointer"
          >
            <RefreshCw size={13} />
            Refresh
          </button>
        </div>
      </div>

      {/* Create / Edit form */}
      {showForm && (
        <div className="fixed inset-0 !mt-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={saveResource}
            className="bg-surface border border-line rounded-2xl p-6 w-full max-w-lg shadow-2xl space-y-4"
          >
            <div className="flex justify-between items-center border-b border-line pb-3">
              <h2 className="text-lg font-bold text-fg">
                {formMode === "create" ? "Add New Resource" : "Edit Resource"}
              </h2>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="text-muted hover:text-fg p-1 rounded-lg hover:bg-surface-subtle transition cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {[
              { label: "Resource Name", key: "name", type: "text" },
              { label: "Category", key: "category", type: "text" },
              { label: "Unit", key: "unit", type: "text" },
            ].map((field) => (
              <label key={field.key} className="block space-y-1.5">
                <span className="text-xs font-semibold text-muted uppercase tracking-wider">{field.label}</span>
                <input
                  required
                  type={field.type}
                  value={form[field.key as keyof typeof form] as string}
                  onChange={(e) =>
                    setForm({ ...form, [field.key]: e.target.value })
                  }
                  className="w-full bg-surface-subtle/50 border border-line rounded-lg p-2.5 text-sm text-fg focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition"
                />
              </label>
            ))}

            {formMode === "create" && (
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-muted uppercase tracking-wider">Initial Total Quantity</span>
                <input
                  type="number"
                  min="0"
                  required
                  value={form.totalQuantity}
                  onChange={(e) =>
                    setForm({ ...form, totalQuantity: Number(e.target.value) })
                  }
                  className="w-full bg-surface-subtle/50 border border-line rounded-lg p-2.5 text-sm text-fg focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition"
                />
              </label>
            )}

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-muted uppercase tracking-wider">Minimum Stock Level</span>
              <input
                type="number"
                min="0"
                required
                value={form.minimumStockLevel}
                onChange={(e) =>
                  setForm({
                    ...form,
                    minimumStockLevel: Number(e.target.value),
                  })
                }
                className="w-full bg-surface-subtle/50 border border-line rounded-lg p-2.5 text-sm text-fg focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition"
              />
            </label>

            <div className="pt-2">
              <button
                disabled={saving}
                className="w-full bg-accent hover:bg-accent-hover text-on-accent rounded-lg p-2.5 font-semibold transition cursor-pointer shadow-xs disabled:opacity-50"
              >
                {saving ? "Saving..." : formMode === "create" ? "Create Resource" : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Stock-in / Dispatch form */}
      {showStockForm && selectedResource && (
        <div className="fixed inset-0 !mt-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={submitStockTransaction}
            className="bg-surface border border-line rounded-2xl p-6 w-full max-w-md shadow-2xl space-y-4"
          >
            <div className="flex justify-between items-center border-b border-line pb-3">
              <h2 className="text-lg font-bold text-fg">
                {stockMode === "stock-in" ? "Add Stock" : "Dispatch Stock"}
              </h2>
              <button
                type="button"
                onClick={() => setShowStockForm(false)}
                className="text-muted hover:text-fg p-1 rounded-lg hover:bg-surface-subtle transition cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="bg-surface-subtle border border-line rounded-lg p-3">
              <p className="text-sm font-semibold text-fg">{selectedResource.name}</p>
              <p className="text-xs text-muted mt-0.5">
                Currently available: <span className="font-mono font-bold text-fg">{selectedResource.availableQuantity}</span> {selectedResource.unit}
              </p>
            </div>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-muted uppercase tracking-wider">Quantity</span>
              <input
                type="number"
                min="1"
                max={stockMode === "dispatch" ? selectedResource.availableQuantity : undefined}
                required
                value={stockForm.quantity}
                onChange={(e) =>
                  setStockForm({
                    ...stockForm,
                    quantity: Number(e.target.value),
                  })
                }
                className="w-full bg-surface-subtle/50 border border-line rounded-lg p-2.5 text-sm text-fg focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-muted uppercase tracking-wider">Notes</span>
              <textarea
                maxLength={500}
                value={stockForm.notes}
                onChange={(e) =>
                  setStockForm({ ...stockForm, notes: e.target.value })
                }
                className="w-full bg-surface-subtle/50 border border-line rounded-lg p-2.5 text-sm text-fg focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition"
                rows={3}
                placeholder="Enter transaction details..."
              />
            </label>

            <div className="pt-2">
              <button
                disabled={saving}
                className="w-full bg-accent hover:bg-accent-hover text-on-accent rounded-lg p-2.5 font-semibold transition cursor-pointer shadow-xs disabled:opacity-50"
              >
                {saving ? "Processing..." : "Confirm Transaction"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Inventory history panel */}
      {historyResource && (
        <div className="bg-surface border border-line rounded-xl p-5 shadow-card space-y-4">
          <div className="flex justify-between items-center border-b border-line pb-3">
            <div>
              <h3 className="font-bold text-fg">
                Inventory History – {historyResource.name}
              </h3>
              <p className="text-xs text-muted mt-0.5">Audit log of all stock movements</p>
            </div>
            <button
              onClick={closePanels}
              className="text-muted hover:text-fg p-1 rounded-lg hover:bg-surface-subtle transition cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>

          {history.length === 0 ? (
            <p className="text-muted text-sm py-4 text-center">No inventory history found for this resource.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-surface-subtle border-b border-line text-muted uppercase text-xs font-mono font-semibold">
                  <tr>
                    <th className="py-2.5 px-3">Transaction</th>
                    <th className="py-2.5 px-3">Quantity</th>
                    <th className="py-2.5 px-3">Notes</th>
                    <th className="py-2.5 px-3">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line text-fg">
                  {history.map((record) => (
                    <tr key={record.id} className="hover:bg-surface-subtle/50 transition">
                      <td className="py-3 px-3">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                          record.transactionType === "IN" || record.transactionType === "StockIn" || record.transactionType === "Initial"
                            ? "bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400"
                            : "bg-accent/10 border border-accent/30 text-accent"
                        }`}>
                          {record.transactionType}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-mono font-semibold">{record.quantity}</td>
                      <td className="py-3 px-3 text-muted text-xs">{record.notes || "—"}</td>
                      <td className="py-3 px-3 text-muted text-xs font-mono">
                        {new Date(record.createdAt).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Alternative resources panel */}
      {alternativeResource && (
        <div className="bg-surface border border-line rounded-xl p-5 shadow-card space-y-4">
          <div className="flex justify-between items-center border-b border-line pb-3">
            <div>
              <h3 className="font-bold text-fg">Alternative Resources</h3>
              <p className="text-xs text-muted mt-0.5">
                Substitutes for <span className="font-semibold text-fg">{alternativeResource.name}</span> in category <span className="font-semibold text-fg">{alternativeResource.category}</span>
              </p>
            </div>
            <button
              onClick={closePanels}
              className="text-muted hover:text-fg p-1 rounded-lg hover:bg-surface-subtle transition cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>

          {alternatives.length === 0 ? (
            <p className="text-muted text-sm py-4 text-center">
              No available alternatives found in this category.
            </p>
          ) : (
            <div className="grid sm:grid-cols-2 gap-3">
              {alternatives.map((resource) => (
                <div key={resource.id} className="bg-surface-subtle border border-line rounded-lg p-4">
                  <p className="font-semibold text-fg">{resource.name}</p>
                  <p className="text-xs text-muted mt-0.5">{resource.category}</p>
                  <p className="text-sm text-emerald-600 dark:text-emerald-400 font-mono font-semibold mt-2">
                    {resource.availableQuantity} {resource.unit} available
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
      </>
      )}

      {/* Bottom-Right Undo Toast */}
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
