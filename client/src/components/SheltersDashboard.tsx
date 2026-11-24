
import { useEffect, useState, type FormEvent } from "react";
import { shelterService } from "../api/shelterService";
import type { Shelter, CreateShelterRequest } from "../types/api";
import { Home, RefreshCw, Plus, Pencil, Trash2, X } from "lucide-react";

const emptyForm: CreateShelterRequest = {
    name: "",
    address: "",
    capacity: 1,
    latitude: 0,
    longitude: 0,
    isAccessible: false,
    facilities: "",
};

export function SheltersDashboard() {
    const [shelters, setShelters] = useState<Shelter[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [formOpen, setFormOpen] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [form, setForm] = useState<CreateShelterRequest>(emptyForm);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");

    const loadShelters = async () => {
        try {
            setLoading(true);
            setError("");
            const data = await shelterService.getAll();
            setShelters(data);
        } catch (err) {
            console.error("Failed to load shelters:", err);
            setError("Unable to load shelters. Please check the backend API.");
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
        setMessage("");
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
        setMessage("");
        setFormOpen(true);
    };

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        try {
            setSaving(true);
            setMessage("");

            if (editingId) {
                await shelterService.update(editingId, form);
                setMessage("Shelter updated successfully.");
            } else {
                await shelterService.create(form);
                setMessage("Shelter created successfully.");
            }

            setFormOpen(false);
            setEditingId(null);
            setForm({ ...emptyForm });
            await loadShelters();
        } catch (err) {
            console.error("Failed to save shelter:", err);
            setMessage("Unable to save shelter. Please check the details and backend API.");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!window.confirm("Are you sure you want to delete this shelter?")) {
            return;
        }

        try {
            setMessage("");
            await shelterService.delete(id);
            setMessage("Shelter deleted successfully.");
            await loadShelters();
        } catch (err) {
            console.error("Failed to delete shelter:", err);
            setMessage("Unable to delete shelter. It may still have people allocated.");
        }
    };

    if (loading) {
        return <p className="text-gray-400">Loading shelters...</p>;
    }

    if (error) {
        return (
            <div className="text-center p-8">
                <p className="text-red-400 mb-4">{error}</p>
                <button onClick={() => void loadShelters()} className="bg-sky-600 px-4 py-2 rounded-lg">
                    Try Again
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap justify-between items-center gap-3">
                <div>
                    <h2 className="text-2xl font-bold text-white">Shelters & Resource Allocation</h2>
                    <p className="text-gray-400 text-sm">Manage registered emergency shelters.</p>
                </div>

                <div className="flex gap-2">
                    <button onClick={() => void loadShelters()} className="flex items-center gap-2 bg-gray-800 px-4 py-2 rounded-lg">
                        <RefreshCw size={16} /> Refresh
                    </button>
                    <button onClick={openCreateForm} className="flex items-center gap-2 bg-sky-600 px-4 py-2 rounded-lg text-white">
                        <Plus size={16} /> Add Shelter
                    </button>
                </div>
            </div>

            {message && (
                <p className="text-sm text-sky-300">{message}</p>
            )}

            {formOpen && (
                <form onSubmit={handleSubmit} className="bg-gray-900 border border-gray-800 rounded-xl p-5 space-y-4">
                    <div className="flex justify-between items-center">
                        <h3 className="text-lg font-semibold text-white">
                            {editingId ? "Edit Shelter" : "Add New Shelter"}
                        </h3>
                        <button type="button" onClick={() => setFormOpen(false)} className="text-gray-400">
                            <X size={20} />
                        </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <label className="text-sm text-gray-300">
                            Shelter Name *
                            <input required minLength={2} maxLength={200} value={form.name}
                                onChange={(e) => setForm({ ...form, name: e.target.value })}
                                className="mt-1 w-full rounded-lg bg-gray-800 p-3 text-white" />
                        </label>

                        <label className="text-sm text-gray-300">
                            Address *
                            <input required maxLength={500} value={form.address}
                                onChange={(e) => setForm({ ...form, address: e.target.value })}
                                className="mt-1 w-full rounded-lg bg-gray-800 p-3 text-white" />
                        </label>

                        <label className="text-sm text-gray-300">
                            Capacity *
                            <input required type="number" min="1" max="100000" value={form.capacity}
                                onChange={(e) => setForm({ ...form, capacity: Number(e.target.value) })}
                                className="mt-1 w-full rounded-lg bg-gray-800 p-3 text-white" />
                        </label>

                        <label className="text-sm text-gray-300">
                            Latitude
                            <input type="number" min="-90" max="90" step="any" value={form.latitude}
                                onChange={(e) => setForm({ ...form, latitude: Number(e.target.value) })}
                                className="mt-1 w-full rounded-lg bg-gray-800 p-3 text-white" />
                        </label>

                        <label className="text-sm text-gray-300">
                            Longitude
                            <input type="number" min="-180" max="180" step="any" value={form.longitude}
                                onChange={(e) => setForm({ ...form, longitude: Number(e.target.value) })}
                                className="mt-1 w-full rounded-lg bg-gray-800 p-3 text-white" />
                        </label>

                        <label className="text-sm text-gray-300">
                            Facilities
                            <input maxLength={1000} value={form.facilities}
                                onChange={(e) => setForm({ ...form, facilities: e.target.value })}
                                className="mt-1 w-full rounded-lg bg-gray-800 p-3 text-white" />
                        </label>
                    </div>

                    <label className="flex items-center gap-2 text-gray-300 text-sm">
                        <input type="checkbox" checked={form.isAccessible}
                            onChange={(e) => setForm({ ...form, isAccessible: e.target.checked })} />
                        Wheelchair accessible
                    </label>

                    <button disabled={saving} type="submit" className="bg-sky-600 disabled:opacity-50 px-5 py-2 rounded-lg text-white">
                        {saving ? "Saving..." : editingId ? "Update Shelter" : "Create Shelter"}
                    </button>
                </form>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
                    <p className="text-gray-400 text-sm">Total Shelters</p>
                    <p className="text-3xl font-bold text-white">{shelters.length}</p>
                </div>
                <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
                    <p className="text-gray-400 text-sm">Total Capacity</p>
                    <p className="text-3xl font-bold text-white">{shelters.reduce((sum, s) => sum + s.capacity, 0)}</p>
                </div>
                <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
                    <p className="text-gray-400 text-sm">Current Occupancy</p>
                    <p className="text-3xl font-bold text-white">{shelters.reduce((sum, s) => sum + s.occupancy, 0)}</p>
                </div>
            </div>

            {shelters.length === 0 ? (
                <div className="bg-gray-900 border border-gray-800 rounded-xl p-10 text-center">
                    <Home className="mx-auto mb-3 text-gray-500" size={36} />
                    <p className="text-gray-300">No shelters found.</p>
                </div>
            ) : (
                <div className="overflow-x-auto bg-gray-900 border border-gray-800 rounded-xl">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-gray-800 text-gray-300">
                            <tr>
                                <th className="p-4">Shelter</th>
                                <th className="p-4">Address</th>
                                <th className="p-4">Capacity</th>
                                <th className="p-4">Occupancy</th>
                                <th className="p-4">Available</th>
                                <th className="p-4">Accessible</th>
                                <th className="p-4">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {shelters.map((shelter) => (
                                <tr key={shelter.id} className="border-t border-gray-800">
                                    <td className="p-4 font-medium text-white">{shelter.name}</td>
                                    <td className="p-4 text-gray-400">{shelter.address}</td>
                                    <td className="p-4">{shelter.capacity}</td>
                                    <td className="p-4">{shelter.occupancy}</td>
                                    <td className="p-4 text-emerald-400">{shelter.availableCapacity}</td>
                                    <td className="p-4">{shelter.isAccessible ? "Yes" : "No"}</td>
                                    <td className="p-4">
                                        <div className="flex gap-3">
                                            <button onClick={() => openEditForm(shelter)} className="text-sky-400" title="Edit shelter">
                                                <Pencil size={16} />
                                            </button>
                                            <button onClick={() => void handleDelete(shelter.id)} className="text-red-400" title="Delete shelter">
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
