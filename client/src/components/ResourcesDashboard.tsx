
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";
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

type FormMode = "create" | "edit";
type StockMode = "stock-in" | "dispatch";

export function ResourcesDashboard() {
  const { user } = useAuth();
  const canManageResources =
    user?.role === "SuperAdmin" ||
    user?.role === "CrisisManager" ||
    user?.role === "LogisticsOfficer";

  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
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
    try {
      setError("");
      const data = await resourceService.getAll();
      setResources(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load resources.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadResources();
  }, []);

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
        notes: stockForm.notes,
      };

      if (stockMode === "stock-in") {
        await resourceService.addStock(selectedResource.id, data);
      } else {
        await resourceService.dispatchStock(selectedResource.id, data);
      }

      setShowStockForm(false);
      await loadResources();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Stock transaction failed."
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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-sky-400 mb-2">
            <Package size={22} />
            <span className="text-sm font-semibold uppercase tracking-wider">
              Resource Management
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">
            Emergency Inventory & Resources
          </h1>
          <p className="text-gray-400 text-sm mt-2">
            Manage emergency supplies, stock levels and resource movements.
          </p>
        </div>

        {canManageResources && (
          <button
            onClick={openCreateForm}
            className="flex items-center justify-center gap-2 bg-sky-600 hover:bg-sky-500 text-white px-4 py-3 rounded-lg font-semibold transition cursor-pointer"
          >
            <Plus size={18} />
            Add Resource
          </button>
        )}
      </div>

      {/* Error message */}
      {error && (
        <div className="flex items-center justify-between gap-3 bg-red-950/50 border border-red-800 text-red-300 p-4 rounded-lg">
          <p className="text-sm">{error}</p>
          <button onClick={() => setError("")} aria-label="Close error">
            <X size={18} />
          </button>
        </div>
      )}

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
          <div className="flex justify-between items-center">
            <p className="text-gray-400 text-sm">Active Resources</p>
            <Package className="text-sky-400" size={22} />
          </div>
          <p className="text-3xl font-bold text-white mt-3">
            {totalResources}
          </p>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
          <div className="flex justify-between items-center">
            <p className="text-gray-400 text-sm">Available Stock Units</p>
            <Boxes className="text-emerald-400" size={22} />
          </div>
          <p className="text-3xl font-bold text-white mt-3">
            {totalAvailable.toLocaleString()}
          </p>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
          <div className="flex justify-between items-center">
            <p className="text-gray-400 text-sm">Low Stock Alerts</p>
            <AlertTriangle className="text-amber-400" size={22} />
          </div>
          <p className="text-3xl font-bold text-white mt-3">
            {lowStockCount}
          </p>
        </div>
      </div>

      {/* Low stock alert */}
      {lowStockCount > 0 && (
        <div className="flex items-start gap-3 bg-amber-950/30 border border-amber-800/60 rounded-xl p-4">
          <AlertTriangle className="text-amber-400 mt-0.5" size={20} />
          <div>
            <h3 className="font-semibold text-amber-300">
              Low stock warning
            </h3>
            <p className="text-sm text-amber-200/70 mt-1">
              {lowStockCount} active resource(s) have reached or fallen below
              their minimum stock levels.
            </p>
          </div>
        </div>
      )}

      {/* Inventory table */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
        <div className="p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gray-800">
          <div>
            <h2 className="text-lg font-bold text-white">Resource Inventory</h2>
            <p className="text-xs text-gray-500 mt-1">
              Current resource quantities from the backend
            </p>
          </div>

          <div className="flex items-center gap-2 bg-gray-950 border border-gray-700 rounded-lg px-3 py-2">
            <Search size={17} className="text-gray-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search resources..."
              className="bg-transparent outline-none text-sm text-white w-full sm:w-52"
            />
          </div>
        </div>

        {loading ? (
          <div className="p-12 text-center text-gray-400">
            <RefreshCw className="animate-spin mx-auto mb-3" size={24} />
            Loading inventory...
          </div>
        ) : filteredResources.length === 0 ? (
          <div className="p-12 text-center text-gray-400">
            <Package size={32} className="mx-auto mb-3 text-gray-600" />
            <p>No resources found.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-950 text-gray-400 uppercase text-xs">
                <tr>
                  <th className="px-5 py-4">Resource</th>
                  <th className="px-5 py-4">Category</th>
                  <th className="px-5 py-4">Total</th>
                  <th className="px-5 py-4">Available</th>
                  <th className="px-5 py-4">Minimum</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-800">
                {filteredResources.map((resource) => (
                  <tr key={resource.id} className="hover:bg-gray-800/40">
                    <td className="px-5 py-4 font-medium text-white">
                      {resource.name}
                      <p className="text-xs text-gray-500 mt-1">
                        {resource.unit}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-gray-300">
                      {resource.category}
                    </td>
                    <td className="px-5 py-4 text-gray-300">
                      {resource.totalQuantity}
                    </td>
                    <td className="px-5 py-4 text-white font-semibold">
                      {resource.availableQuantity}
                    </td>
                    <td className="px-5 py-4 text-gray-300">
                      {resource.minimumStockLevel}
                    </td>
                    <td className="px-5 py-4">
                      {!resource.isActive ? (
                        <span className="text-gray-400 bg-gray-800 px-2 py-1 rounded text-xs">
                          Inactive
                        </span>
                      ) : resource.isLowStock ? (
                        <span className="text-amber-300 bg-amber-950 px-2 py-1 rounded text-xs">
                          Low Stock
                        </span>
                      ) : (
                        <span className="text-emerald-300 bg-emerald-950 px-2 py-1 rounded text-xs">
                          Available
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        {canManageResources && (
                          <>
                            <button
                              title="Edit resource"
                              onClick={() => openEditForm(resource)}
                              className="p-2 rounded hover:bg-gray-700 text-sky-400 cursor-pointer"
                            >
                              <Pencil size={16} />
                            </button>
                            <button
                              title="Stock in"
                              onClick={() => openStockForm(resource, "stock-in")}
                              disabled={!resource.isActive}
                              className="p-2 rounded hover:bg-gray-700 text-emerald-400 disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowDownToLine size={16} />
                            </button>
                            <button
                              title="Dispatch stock"
                              onClick={() => openStockForm(resource, "dispatch")}
                              disabled={!resource.isActive}
                              className="p-2 rounded hover:bg-gray-700 text-amber-400 disabled:opacity-30 cursor-pointer"
                            >
                              <Truck size={16} />
                            </button>
                          </>
                        )}
                        <button
                          title="Inventory history"
                          onClick={() => viewHistory(resource)}
                          className="p-2 rounded hover:bg-gray-700 text-purple-400 cursor-pointer"
                        >
                          <History size={16} />
                        </button>
                        <button
                          title="Alternative resources"
                          onClick={() => viewAlternatives(resource)}
                          className="p-2 rounded hover:bg-gray-700 text-cyan-400 cursor-pointer"
                        >
                          <Boxes size={16} />
                        </button>
                        {canManageResources && (
                          <button
                            title="Delete resource"
                            onClick={() => deleteResource(resource)}
                            className="p-2 rounded hover:bg-gray-700 text-red-400 cursor-pointer"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="p-4 border-t border-gray-800 flex justify-between items-center">
          <span className="text-xs text-gray-500">
            Showing {filteredResources.length} resource(s)
          </span>
          <button
            onClick={loadResources}
            className="flex items-center gap-2 text-sm text-sky-400 hover:text-sky-300"
          >
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>
      </div>

      {/* Create / Edit form */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <form
            onSubmit={saveResource}
            className="bg-gray-900 border border-gray-700 rounded-xl p-6 w-full max-w-lg space-y-4"
          >
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold text-white">
                {formMode === "create" ? "Add New Resource" : "Edit Resource"}
              </h2>
              <button type="button" onClick={() => setShowForm(false)}>
                <X className="text-gray-400" />
              </button>
            </div>

            {[
              { label: "Resource Name", key: "name", type: "text" },
              { label: "Category", key: "category", type: "text" },
              { label: "Unit", key: "unit", type: "text" },
            ].map((field) => (
              <label key={field.key} className="block space-y-2">
                <span className="text-sm text-gray-300">{field.label}</span>
                <input
                  required
                  type={field.type}
                  value={form[field.key as keyof typeof form] as string}
                  onChange={(e) =>
                    setForm({ ...form, [field.key]: e.target.value })
                  }
                  className="w-full bg-gray-950 border border-gray-700 rounded-lg p-3 text-white outline-none focus:border-sky-500"
                />
              </label>
            ))}

            {formMode === "create" && (
              <label className="block space-y-2">
                <span className="text-sm text-gray-300">Initial Total Quantity</span>
                <input
                  type="number"
                  min="0"
                  required
                  value={form.totalQuantity}
                  onChange={(e) =>
                    setForm({ ...form, totalQuantity: Number(e.target.value) })
                  }
                  className="w-full bg-gray-950 border border-gray-700 rounded-lg p-3 text-white"
                />
              </label>
            )}

            <label className="block space-y-2">
              <span className="text-sm text-gray-300">Minimum Stock Level</span>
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
                className="w-full bg-gray-950 border border-gray-700 rounded-lg p-3 text-white"
              />
            </label>

            <button
              disabled={saving}
              className="w-full bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white rounded-lg p-3 font-semibold"
            >
              {saving ? "Saving..." : formMode === "create" ? "Create Resource" : "Save Changes"}
            </button>
          </form>
        </div>
      )}

      {/* Stock-in / Dispatch form */}
      {showStockForm && selectedResource && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <form
            onSubmit={submitStockTransaction}
            className="bg-gray-900 border border-gray-700 rounded-xl p-6 w-full max-w-md space-y-4"
          >
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold text-white">
                {stockMode === "stock-in" ? "Add Stock" : "Dispatch Stock"}
              </h2>
              <button type="button" onClick={() => setShowStockForm(false)}>
                <X className="text-gray-400" />
              </button>
            </div>

            <p className="text-sm text-gray-400">{selectedResource.name}</p>
            <p className="text-xs text-gray-500">
              Currently available: {selectedResource.availableQuantity} {selectedResource.unit}
            </p>

            <label className="block space-y-2">
              <span className="text-sm text-gray-300">Quantity</span>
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
                className="w-full bg-gray-950 border border-gray-700 rounded-lg p-3 text-white"
              />
            </label>

            <label className="block space-y-2">
              <span className="text-sm text-gray-300">Notes</span>
              <textarea
                maxLength={500}
                value={stockForm.notes}
                onChange={(e) =>
                  setStockForm({ ...stockForm, notes: e.target.value })
                }
                className="w-full bg-gray-950 border border-gray-700 rounded-lg p-3 text-white"
                rows={3}
                placeholder="Enter transaction details..."
              />
            </label>

            <button
              disabled={saving}
              className="w-full bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white rounded-lg p-3 font-semibold"
            >
              {saving ? "Processing..." : "Confirm Transaction"}
            </button>
          </form>
        </div>
      )}

      {/* Inventory history panel */}
      {historyResource && (
        <div className="bg-gray-900 border border-gray-700 rounded-xl p-5 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="font-bold text-white">
              Inventory History – {historyResource.name}
            </h2>
            <button onClick={closePanels}>
              <X className="text-gray-400" />
            </button>
          </div>

          {history.length === 0 ? (
            <p className="text-gray-400 text-sm">No inventory history found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-gray-400 border-b border-gray-700">
                  <tr>
                    <th className="py-3 pr-4">Transaction</th>
                    <th className="py-3 pr-4">Quantity</th>
                    <th className="py-3 pr-4">Notes</th>
                    <th className="py-3">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800 text-gray-300">
                  {history.map((record) => (
                    <tr key={record.id}>
                      <td className="py-3 pr-4">{record.transactionType}</td>
                      <td className="py-3 pr-4">{record.quantity}</td>
                      <td className="py-3 pr-4">{record.notes}</td>
                      <td className="py-3">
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
        <div className="bg-gray-900 border border-gray-700 rounded-xl p-5 space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="font-bold text-white">Alternative Resources</h2>
              <p className="text-xs text-gray-400 mt-1">
                Alternatives for {alternativeResource.name}
              </p>
            </div>
            <button onClick={closePanels}>
              <X className="text-gray-400" />
            </button>
          </div>

          {alternatives.length === 0 ? (
            <p className="text-gray-400 text-sm">
              No available alternatives found in this category.
            </p>
          ) : (
            <div className="grid sm:grid-cols-2 gap-3">
              {alternatives.map((resource) => (
                <div key={resource.id} className="bg-gray-950 border border-gray-800 rounded-lg p-4">
                  <p className="font-semibold text-white">{resource.name}</p>
                  <p className="text-sm text-gray-400">{resource.category}</p>
                  <p className="text-sm text-emerald-400 mt-2">
                    {resource.availableQuantity} {resource.unit} available
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
