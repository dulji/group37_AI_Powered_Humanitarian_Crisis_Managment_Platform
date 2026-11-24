import { useState, useEffect } from "react";
import { apiClient } from "../api/apiClient";
import type {
  Campaign,
  Donation,
  Donor,
  Volunteer,
  VolunteerTask,
  CreateCampaignRequest,
  CreateDonationRequest,
  RegisterVolunteerRequest,
} from "../types/api";
import {
  HeartHandshake,
  DollarSign,
  Plus,
  AlertCircle,
  CheckCircle2,
  Users,
  ShieldCheck,
  TrendingUp,
  RefreshCw,
} from "lucide-react";

export function VolunteersDonorsDashboard() {
  const [subTab, setSubTab] = useState<"donations" | "volunteers">("donations");

  // State: Donors & Campaigns
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [donations, setDonations] = useState<Donation[]>([]);
  const [donors, setDonors] = useState<Donor[]>([]);

  // State: Volunteers & Tasks
  const [volunteers, setVolunteers] = useState<Volunteer[]>([]);
  const [tasks, setTasks] = useState<VolunteerTask[]>([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Modals
  const [isCampaignModalOpen, setIsCampaignModalOpen] = useState(false);
  const [isDonationModalOpen, setIsDonationModalOpen] = useState(false);
  const [isVolunteerModalOpen, setIsVolunteerModalOpen] = useState(false);

  // Forms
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
    amount: 1000,
    description: "Emergency relief contribution",
  });

  const [newVolunteer, setNewVolunteer] = useState<RegisterVolunteerRequest>({
    userId: "00000000-0000-0000-0000-000000000002",
    fullName: "",
    phone: "",
    latitude: 6.9271,
    longitude: 79.8612,
  });

  // Fetch data
  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      if (subTab === "donations") {
        const [cRes, dRes, donorsRes] = await Promise.all([
          apiClient.get<Campaign[]>("/campaigns"),
          apiClient.get<Donation[]>("/donations"),
          apiClient.get<Donor[]>("/donors"),
        ]);
        setCampaigns(cRes.data);
        setDonations(dRes.data);
        setDonors(donorsRes.data);

        // Pre-select first campaign and donor if available
        if (cRes.data.length > 0 && !newDonation.campaignId) {
          setNewDonation((prev) => ({ ...prev, campaignId: cRes.data[0].id }));
        }
        if (donorsRes.data.length > 0 && !newDonation.donorId) {
          setNewDonation((prev) => ({ ...prev, donorId: donorsRes.data[0].id }));
        }
      } else {
        const [vRes, tRes] = await Promise.all([
          apiClient.get<Volunteer[]>("/volunteers"),
          apiClient.get<VolunteerTask[]>("/volunteer-tasks"),
        ]);
        setVolunteers(vRes.data);
        setTasks(tRes.data);
      }
    } catch (err: unknown) {
      console.error("Failed to fetch M6 data", err);
      setError("Failed to load records from backend.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [subTab]);

  // Handlers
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
    } catch {
      setError("Failed to create campaign.");
    }
  };

  const handleCreateDonation = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiClient.post("/donations", newDonation);
      setIsDonationModalOpen(false);
      fetchData();
    } catch {
      setError("Failed to record donation. Ensure a valid Donor and Campaign are selected.");
    }
  };

  const handleRegisterVolunteer = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiClient.post("/volunteers", newVolunteer);
      setIsVolunteerModalOpen(false);
      setNewVolunteer({
        userId: "00000000-0000-0000-0000-000000000002",
        fullName: "",
        phone: "",
        latitude: 6.9271,
        longitude: 79.8612,
      });
      fetchData();
    } catch {
      setError("Failed to register volunteer.");
    }
  };

  const handleVerifyVolunteer = async (id: string) => {
    try {
      await apiClient.put(`/volunteers/${id}/verify`);
      fetchData();
    } catch {
      setError("Failed to verify volunteer.");
    }
  };

  const handleFlagDonation = async (id: string) => {
    try {
      await apiClient.put(`/donations/${id}/flag`);
      fetchData();
    } catch {
      setError("Failed to flag donation.");
    }
  };

  // Metrics
  const totalDonationAmount = donations.reduce((sum, d) => sum + Number(d.amount), 0);
  const flaggedCount = donations.filter((d) => d.isFlagged).length;
  const verifiedVolunteersCount = volunteers.filter((v) => v.isVerified).length;

  return (
    <div className="space-y-6">
      {/* Header & Sub-Tab Switcher */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-gray-900/60 p-5 rounded-2xl border border-gray-800">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <HeartHandshake className="h-6 w-6 text-emerald-400" />
            Volunteer Coordination & Donor Management (M6)
          </h2>
          <p className="text-sm text-gray-400 mt-1">
            Track disaster relief campaigns, monetary aid, volunteer rosters, and field task dispatches.
          </p>
        </div>

        {/* Sub-tab pills */}
        <div className="flex items-center gap-2 bg-gray-950 p-1 rounded-xl border border-gray-800">
          <button
            onClick={() => setSubTab("donations")}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition ${
              subTab === "donations"
                ? "bg-emerald-600 text-white shadow-md shadow-emerald-950"
                : "text-gray-400 hover:text-white"
            }`}
          >
            Donations & Campaigns
          </button>
          <button
            onClick={() => setSubTab("volunteers")}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition ${
              subTab === "volunteers"
                ? "bg-emerald-600 text-white shadow-md shadow-emerald-950"
                : "text-gray-400 hover:text-white"
            }`}
          >
            Volunteer Roster
          </button>
          <button
            onClick={fetchData}
            title="Refresh"
            className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-xl flex items-center gap-2 text-sm">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* SUB-TAB 1: DONATIONS & CAMPAIGNS */}
      {subTab === "donations" && (
        <div className="space-y-6">
          {/* Stat Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gray-900/40 border border-gray-800 rounded-xl p-5">
              <div className="flex items-center justify-between text-gray-400 mb-2">
                <span className="text-xs uppercase tracking-wider font-semibold">Active Campaigns</span>
                <TrendingUp className="h-5 w-5 text-emerald-400" />
              </div>
              <div className="text-2xl font-bold text-white">{campaigns.length}</div>
              <p className="text-xs text-gray-500 mt-1">Disaster relief appeals</p>
            </div>

            <div className="bg-gray-900/40 border border-gray-800 rounded-xl p-5">
              <div className="flex items-center justify-between text-gray-400 mb-2">
                <span className="text-xs uppercase tracking-wider font-semibold">Total Funds Raised</span>
                <DollarSign className="h-5 w-5 text-emerald-400" />
              </div>
              <div className="text-2xl font-bold text-emerald-400">
                LKR {totalDonationAmount.toLocaleString()}
              </div>
              <p className="text-xs text-gray-500 mt-1">Across all logged donations</p>
            </div>

            <div className="bg-gray-900/40 border border-gray-800 rounded-xl p-5">
              <div className="flex items-center justify-between text-gray-400 mb-2">
                <span className="text-xs uppercase tracking-wider font-semibold">AML / Fraud Flags</span>
                <AlertCircle className="h-5 w-5 text-amber-400" />
              </div>
              <div className="text-2xl font-bold text-amber-400">{flaggedCount}</div>
              <p className="text-xs text-gray-500 mt-1">High-value transactions (≥ 100k)</p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-3">
            <button
              onClick={() => setIsCampaignModalOpen(true)}
              className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 transition"
            >
              <Plus className="h-4 w-4" /> New Campaign
            </button>
            <button
              onClick={() => setIsDonationModalOpen(true)}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 transition shadow-lg shadow-emerald-950"
            >
              <DollarSign className="h-4 w-4" /> Record Donation
            </button>
          </div>

          {/* Campaigns Section */}
          <div className="bg-gray-900/40 border border-gray-800 rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-800">
              <h3 className="font-semibold text-white text-sm">Disaster Relief Campaigns</h3>
            </div>
            {campaigns.length === 0 ? (
              <div className="p-8 text-center text-gray-500 text-xs">
                No campaigns registered yet. Click &quot;New Campaign&quot; to launch one.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-gray-950/60 text-gray-400 uppercase tracking-wider">
                    <tr>
                      <th className="py-3 px-6">Title</th>
                      <th className="py-3 px-6">Target Amount</th>
                      <th className="py-3 px-6">Start Date</th>
                      <th className="py-3 px-6">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800">
                    {campaigns.map((c) => (
                      <tr key={c.id} className="hover:bg-gray-800/30 transition">
                        <td className="py-3.5 px-6 font-medium text-white">{c.title}</td>
                        <td className="py-3.5 px-6 text-emerald-400 font-semibold">
                          LKR {Number(c.targetAmount).toLocaleString()}
                        </td>
                        <td className="py-3.5 px-6 text-gray-400">
                          {new Date(c.startDate).toLocaleDateString()}
                        </td>
                        <td className="py-3.5 px-6">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                            {c.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Donations Ledger */}
          <div className="bg-gray-900/40 border border-gray-800 rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-800 flex justify-between items-center">
              <h3 className="font-semibold text-white text-sm">Donation Ledger & AML Oversight</h3>
              <span className="text-xs text-gray-500">Auto-flags high-value contributions (≥ LKR 100,000)</span>
            </div>
            {donations.length === 0 ? (
              <div className="p-8 text-center text-gray-500 text-xs">
                No donations recorded yet. Click &quot;Record Donation&quot; to log a contribution.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-gray-950/60 text-gray-400 uppercase tracking-wider">
                    <tr>
                      <th className="py-3 px-6">Date</th>
                      <th className="py-3 px-6">Type</th>
                      <th className="py-3 px-6">Amount</th>
                      <th className="py-3 px-6">Description</th>
                      <th className="py-3 px-6">AML Flag</th>
                      <th className="py-3 px-6">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800">
                    {donations.map((d) => (
                      <tr key={d.id} className="hover:bg-gray-800/30 transition">
                        <td className="py-3.5 px-6 text-gray-400">
                          {new Date(d.donatedAt).toLocaleDateString()}
                        </td>
                        <td className="py-3.5 px-6 text-gray-300 font-medium">{d.type}</td>
                        <td className="py-3.5 px-6 font-bold text-white">
                          LKR {Number(d.amount).toLocaleString()}
                        </td>
                        <td className="py-3.5 px-6 text-gray-400">{d.description || "N/A"}</td>
                        <td className="py-3.5 px-6">
                          {d.isFlagged ? (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/30">
                              FLAGGED (High Value)
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                              Verified
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-6">
                          {!d.isFlagged && (
                            <button
                              onClick={() => handleFlagDonation(d.id)}
                              className="text-amber-400 hover:text-amber-300 text-xs font-semibold"
                            >
                              Flag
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
        </div>
      )}

      {/* SUB-TAB 2: VOLUNTEER ROSTER & TASKS */}
      {subTab === "volunteers" && (
        <div className="space-y-6">
          {/* Stat Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gray-900/40 border border-gray-800 rounded-xl p-5">
              <div className="flex items-center justify-between text-gray-400 mb-2">
                <span className="text-xs uppercase tracking-wider font-semibold">Total Volunteers</span>
                <Users className="h-5 w-5 text-emerald-400" />
              </div>
              <div className="text-2xl font-bold text-white">{volunteers.length}</div>
              <p className="text-xs text-gray-500 mt-1">Registered field workers</p>
            </div>

            <div className="bg-gray-900/40 border border-gray-800 rounded-xl p-5">
              <div className="flex items-center justify-between text-gray-400 mb-2">
                <span className="text-xs uppercase tracking-wider font-semibold">Verified Responders</span>
                <ShieldCheck className="h-5 w-5 text-emerald-400" />
              </div>
              <div className="text-2xl font-bold text-emerald-400">{verifiedVolunteersCount}</div>
              <p className="text-xs text-gray-500 mt-1">Identity & skills certified</p>
            </div>

            <div className="bg-gray-900/40 border border-gray-800 rounded-xl p-5">
              <div className="flex items-center justify-between text-gray-400 mb-2">
                <span className="text-xs uppercase tracking-wider font-semibold">Dispatched Tasks</span>
                <CheckCircle2 className="h-5 w-5 text-sky-400" />
              </div>
              <div className="text-2xl font-bold text-sky-400">{tasks.length}</div>
              <p className="text-xs text-gray-500 mt-1">Field operations</p>
            </div>
          </div>

          {/* Action Button */}
          <div className="flex justify-end">
            <button
              onClick={() => setIsVolunteerModalOpen(true)}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 transition shadow-lg shadow-emerald-950"
            >
              <Plus className="h-4 w-4" /> Register Volunteer
            </button>
          </div>

          {/* Volunteers Table */}
          <div className="bg-gray-900/40 border border-gray-800 rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-800">
              <h3 className="font-semibold text-white text-sm">Volunteer Roster</h3>
            </div>
            {volunteers.length === 0 ? (
              <div className="p-8 text-center text-gray-500 text-xs">
                No volunteers registered yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-gray-950/60 text-gray-400 uppercase tracking-wider">
                    <tr>
                      <th className="py-3 px-6">Name</th>
                      <th className="py-3 px-6">Contact</th>
                      <th className="py-3 px-6">Coordinates (Lat, Lng)</th>
                      <th className="py-3 px-6">Status</th>
                      <th className="py-3 px-6">Verification</th>
                      <th className="py-3 px-6">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800">
                    {volunteers.map((v) => (
                      <tr key={v.id} className="hover:bg-gray-800/30 transition">
                        <td className="py-3.5 px-6 font-medium text-white">{v.fullName}</td>
                        <td className="py-3.5 px-6 text-gray-400">{v.phone}</td>
                        <td className="py-3.5 px-6 text-gray-400">
                          {v.latitude.toFixed(4)}, {v.longitude.toFixed(4)}
                        </td>
                        <td className="py-3.5 px-6">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                            {v.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-6">
                          {v.isVerified ? (
                            <span className="flex items-center gap-1 text-emerald-400 font-semibold">
                              <ShieldCheck className="h-4 w-4" /> Verified
                            </span>
                          ) : (
                            <span className="text-gray-500">Unverified</span>
                          )}
                        </td>
                        <td className="py-3.5 px-6">
                          {!v.isVerified && (
                            <button
                              onClick={() => handleVerifyVolunteer(v.id)}
                              className="px-2.5 py-1 bg-emerald-600/20 hover:bg-emerald-600/40 text-emerald-300 border border-emerald-500/30 rounded text-[10px] font-semibold transition"
                            >
                              Verify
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
        </div>
      )}

      {/* MODAL 1: Create Campaign */}
      {isCampaignModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-md p-6 space-y-4">
            <h3 className="text-base font-bold text-white">Create Disaster Appeal Campaign</h3>
            <form onSubmit={handleCreateCampaign} className="space-y-3 text-xs">
              <div>
                <label className="block text-gray-400 mb-1">Campaign Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Flash Flood Relief Galle"
                  value={newCampaign.title}
                  onChange={(e) => setNewCampaign({ ...newCampaign, title: e.target.value })}
                  className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-gray-400 mb-1">Target Amount (LKR)</label>
                <input
                  type="number"
                  required
                  min={100}
                  value={newCampaign.targetAmount}
                  onChange={(e) =>
                    setNewCampaign({ ...newCampaign, targetAmount: parseFloat(e.target.value) || 0 })
                  }
                  className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-gray-400 mb-1">Start Date</label>
                <input
                  type="date"
                  required
                  value={newCampaign.startDate}
                  onChange={(e) => setNewCampaign({ ...newCampaign, startDate: e.target.value })}
                  className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCampaignModalOpen(false)}
                  className="px-3 py-1.5 bg-gray-800 text-gray-300 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg"
                >
                  Launch Campaign
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Record Donation */}
      {isDonationModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-md p-6 space-y-4">
            <h3 className="text-base font-bold text-white">Record Donation</h3>
            <form onSubmit={handleCreateDonation} className="space-y-3 text-xs">
              <div>
                <label className="block text-gray-400 mb-1">Campaign</label>
                <select
                  required
                  value={newDonation.campaignId}
                  onChange={(e) => setNewDonation({ ...newDonation, campaignId: e.target.value })}
                  className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
                >
                  <option value="">Select a Campaign</option>
                  {campaigns.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-gray-400 mb-1">Donor ID (GUID)</label>
                <input
                  type="text"
                  required
                  placeholder="Donor GUID"
                  value={newDonation.donorId}
                  onChange={(e) => setNewDonation({ ...newDonation, donorId: e.target.value })}
                  className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-emerald-500 font-mono text-[11px]"
                />
                {donors.length > 0 && (
                  <div className="mt-1 flex flex-wrap gap-1">
                    <span className="text-[10px] text-gray-500">Known donors:</span>
                    {donors.map((d) => (
                      <button
                        type="button"
                        key={d.id}
                        onClick={() => setNewDonation({ ...newDonation, donorId: d.id })}
                        className="text-[10px] text-emerald-400 hover:underline"
                      >
                        {d.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div>
                <label className="block text-gray-400 mb-1">Amount (LKR)</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={newDonation.amount}
                  onChange={(e) =>
                    setNewDonation({ ...newDonation, amount: parseFloat(e.target.value) || 0 })
                  }
                  className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
                />
                {newDonation.amount >= 100000 && (
                  <p className="text-[10px] text-amber-400 mt-1">
                    ⚠️ Amounts ≥ 100,000 will be automatically flagged for AML review.
                  </p>
                )}
              </div>
              <div>
                <label className="block text-gray-400 mb-1">Description / Memo</label>
                <input
                  type="text"
                  placeholder="Optional memo"
                  value={newDonation.description}
                  onChange={(e) => setNewDonation({ ...newDonation, description: e.target.value })}
                  className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsDonationModalOpen(false)}
                  className="px-3 py-1.5 bg-gray-800 text-gray-300 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg"
                >
                  Submit Donation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: Register Volunteer */}
      {isVolunteerModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-md p-6 space-y-4">
            <h3 className="text-base font-bold text-white">Register Field Volunteer</h3>
            <form onSubmit={handleRegisterVolunteer} className="space-y-3 text-xs">
              <div>
                <label className="block text-gray-400 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Kasun Perera"
                  value={newVolunteer.fullName}
                  onChange={(e) => setNewVolunteer({ ...newVolunteer, fullName: e.target.value })}
                  className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-gray-400 mb-1">Phone Number</label>
                <input
                  type="text"
                  required
                  placeholder="+94 77 123 4567"
                  value={newVolunteer.phone}
                  onChange={(e) => setNewVolunteer({ ...newVolunteer, phone: e.target.value })}
                  className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-gray-400 mb-1">Latitude</label>
                  <input
                    type="number"
                    step="0.0001"
                    required
                    value={newVolunteer.latitude}
                    onChange={(e) =>
                      setNewVolunteer({ ...newVolunteer, latitude: parseFloat(e.target.value) || 0 })
                    }
                    className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-gray-400 mb-1">Longitude</label>
                  <input
                    type="number"
                    step="0.0001"
                    required
                    value={newVolunteer.longitude}
                    onChange={(e) =>
                      setNewVolunteer({ ...newVolunteer, longitude: parseFloat(e.target.value) || 0 })
                    }
                    className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsVolunteerModalOpen(false)}
                  className="px-3 py-1.5 bg-gray-800 text-gray-300 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg"
                >
                  Save Volunteer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
