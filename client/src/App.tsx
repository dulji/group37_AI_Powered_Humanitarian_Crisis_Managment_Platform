import { useState } from "react";
import { AuthProvider } from "./context/AuthContext";
import { Navbar } from "./components/Navbar";
import { AuthModal } from "./components/AuthModal";
import { OrganisationsDashboard } from "./components/OrganisationsDashboard";
import { Building2, AlertTriangle, Home, Users, HeartHandshake } from "lucide-react";

export function MainApp() {
  const [activeTab, setActiveTab] = useState<string>("organisations");
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 flex flex-col font-sans">
      <Navbar onOpenLogin={() => setIsLoginModalOpen(true)} />

      {/* Tabbed Navigation Bar */}
      <div className="border-b border-gray-800 bg-gray-900/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex space-x-1 sm:space-x-4 overflow-x-auto">
          <button
            onClick={() => setActiveTab("organisations")}
            className={`flex items-center space-x-2 py-3 px-3 border-b-2 font-medium text-xs sm:text-sm whitespace-nowrap transition ${activeTab === "organisations"
              ? "border-sky-500 text-sky-400"
              : "border-transparent text-gray-400 hover:text-gray-200"
              }`}
          >
            <Building2 className="h-4 w-4" />
            <span>Relief Organisations (M1 Lead)</span>
          </button>

          <button
            onClick={() => setActiveTab("crises")}
            className={`flex items-center space-x-2 py-3 px-3 border-b-2 font-medium text-xs sm:text-sm whitespace-nowrap transition ${activeTab === "crises"
              ? "border-sky-500 text-sky-400"
              : "border-transparent text-gray-400 hover:text-gray-200"
              }`}
          >
            <AlertTriangle className="h-4 w-4" />
            <span>Crises & Requests (M2)</span>
          </button>

          <button
            onClick={() => setActiveTab("shelters")}
            className={`flex items-center space-x-2 py-3 px-3 border-b-2 font-medium text-xs sm:text-sm whitespace-nowrap transition ${activeTab === "shelters"
              ? "border-sky-500 text-sky-400"
              : "border-transparent text-gray-400 hover:text-gray-200"
              }`}
          >
            <Home className="h-4 w-4" />
            <span>Shelters & Inventory (M3)</span>
          </button>

          <button
            onClick={() => setActiveTab("citizens")}
            className={`flex items-center space-x-2 py-3 px-3 border-b-2 font-medium text-xs sm:text-sm whitespace-nowrap transition ${activeTab === "citizens"
              ? "border-sky-500 text-sky-400"
              : "border-transparent text-gray-400 hover:text-gray-200"
              }`}
          >
            <Users className="h-4 w-4" />
            <span>Citizen Portal (M5)</span>
          </button>

          <button
            onClick={() => setActiveTab("volunteers")}
            className={`flex items-center space-x-2 py-3 px-3 border-b-2 font-medium text-xs sm:text-sm whitespace-nowrap transition ${activeTab === "volunteers"
              ? "border-sky-500 text-sky-400"
              : "border-transparent text-gray-400 hover:text-gray-200"
              }`}
          >
            <HeartHandshake className="h-4 w-4" />
            <span>Volunteers & Donors (M6)</span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === "organisations" && <OrganisationsDashboard />}

        {activeTab === "crises" && (
          <div className="bg-gray-900/50 border border-gray-800 rounded-2xl p-12 text-center text-gray-400">
            <AlertTriangle className="h-10 w-10 mx-auto text-amber-500 mb-2" />
            <h3 className="text-lg font-bold text-white">Crisis Management & Request Dispatching</h3>
            <p className="text-xs text-gray-500 mt-1">
              Owned by Member 2 (Janithi). Will plug in AssistanceRequest endpoints upon merge.
            </p>
          </div>
        )}

        {activeTab === "shelters" && (
          <div className="bg-gray-900/50 border border-gray-800 rounded-2xl p-12 text-center text-gray-400">
            <Home className="h-10 w-10 mx-auto text-indigo-400 mb-2" />
            <h3 className="text-lg font-bold text-white">Shelters & Resource Allocation</h3>
            <p className="text-xs text-gray-500 mt-1">
              Owned by Member 3 (Rehan). Will plug in Shelter & Inventory endpoints upon merge.
            </p>
          </div>
        )}

        {activeTab === "citizens" && (
          <div className="bg-gray-900/50 border border-gray-800 rounded-2xl p-12 text-center text-gray-400">
            <Users className="h-10 w-10 mx-auto text-purple-400 mb-2" />
            <h3 className="text-lg font-bold text-white">Citizen Portal & Public Alerts</h3>
            <p className="text-xs text-gray-500 mt-1">
              Owned by Member 5 (Uththara). Will connect PublicAlerts and Citizen Feedback upon merge.
            </p>
          </div>
        )}

        {activeTab === "volunteers" && (
          <div className="bg-gray-900/50 border border-gray-800 rounded-2xl p-12 text-center text-gray-400">
            <HeartHandshake className="h-10 w-10 mx-auto text-emerald-400 mb-2" />
            <h3 className="text-lg font-bold text-white">Volunteer Coordination & Donor Campaigns</h3>
            <p className="text-xs text-gray-500 mt-1">
              Owned by Member 6 (Anne). Will connect Volunteer matching and donation metrics upon merge.
            </p>
          </div>
        )}
      </main>

      <AuthModal isOpen={isLoginModalOpen} onClose={() => setIsLoginModalOpen(false)} />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}