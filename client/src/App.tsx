
import { useState, useEffect } from "react";
import { apiClient } from "./api/apiClient";
import { AuthProvider } from "./context/AuthContext";
import { Navbar } from "./components/Navbar";
import { StatusStrip } from "./components/StatusStrip";
import { AuthModal } from "./components/AuthModal";
import { OrganisationsDashboard } from "./components/OrganisationsDashboard";
import { VolunteersDonorsDashboard } from "./components/VolunteersDonorsDashboard";
import { CrisesRequestsDashboard } from "./components/CrisesRequestsDashboard";
import { CitizenPortalDashboard } from "./components/CitizenPortalDashboard";
import { SheltersDashboard } from "./components/SheltersDashboard";
import { ResourcesDashboard } from "./components/ResourcesDashboard";
import {
  Building2,
  AlertTriangle,
  Home,
  Users,
  HeartHandshake,
  Package
} from "lucide-react";

export function MainApp() {
  const [activeTab, setActiveTab] = useState<string>("organisations");
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [aiMode, setAiMode] = useState<"Gemini" | "Standard">("Standard");
  const [isOnline, setIsOnline] = useState<boolean>(true);

  useEffect(() => {
    const checkStatus = () => {
      apiClient
        .get("/system/status")
        .then((res) => {
          setAiMode(res.data.isAiLive ? "Gemini" : "Standard");
          setIsOnline(res.data.online ?? true);
        })
        .catch(() => {
          setAiMode("Standard");
          setIsOnline(false);
        });
    };

    checkStatus();
    const interval = setInterval(checkStatus, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-bg text-fg flex flex-col font-ui antialiased">
      <Navbar onOpenLogin={() => setIsLoginModalOpen(true)} />

      <StatusStrip online={isOnline} outboxPendingCount={0} aiMode={aiMode} />

      <nav aria-label="Modules" className="border-b border-line bg-surface shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-center gap-1.5 sm:gap-2 overflow-x-auto py-2">

          <button
            type="button"
            onClick={() => setActiveTab("organisations")}
            className={`flex items-center gap-2 px-3.5 py-2 text-sm font-semibold rounded-lg transition shrink-0 cursor-pointer ${
              activeTab === "organisations"
                ? "bg-accent/10 text-accent font-bold"
                : "text-muted hover:text-fg hover:bg-surface-subtle"
            }`}
          >
            <Building2 className="h-4 w-4" />
            <span>Organisations</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("crises")}
            className={`flex items-center gap-2 px-3.5 py-2 text-sm font-semibold rounded-lg transition shrink-0 cursor-pointer ${
              activeTab === "crises"
                ? "bg-accent/10 text-accent font-bold"
                : "text-muted hover:text-fg hover:bg-surface-subtle"
            }`}
          >
            <AlertTriangle className="h-4 w-4" />
            <span>Crises & Requests</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("shelters")}
            className={`flex items-center gap-2 px-3.5 py-2 text-sm font-semibold rounded-lg transition shrink-0 cursor-pointer ${
              activeTab === "shelters"
                ? "bg-accent/10 text-accent font-bold"
                : "text-muted hover:text-fg hover:bg-surface-subtle"
            }`}
          >
            <Home className="h-4 w-4" />
            <span>Shelters</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("resources")}
            className={`flex items-center gap-2 px-3.5 py-2 text-sm font-semibold rounded-lg transition shrink-0 cursor-pointer ${
              activeTab === "resources"
                ? "bg-accent/10 text-accent font-bold"
                : "text-muted hover:text-fg hover:bg-surface-subtle"
            }`}
          >
            <Package className="h-4 w-4" />
            <span>Emergency Inventory</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("citizens")}
            className={`flex items-center gap-2 px-3.5 py-2 text-sm font-semibold rounded-lg transition shrink-0 cursor-pointer ${
              activeTab === "citizens"
                ? "bg-accent/10 text-accent font-bold"
                : "text-muted hover:text-fg hover:bg-surface-subtle"
            }`}
          >
            <Users className="h-4 w-4" />
            <span>Citizen Portal</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("volunteers")}
            className={`flex items-center gap-2 px-3.5 py-2 text-sm font-semibold rounded-lg transition shrink-0 cursor-pointer ${
              activeTab === "volunteers"
                ? "bg-accent/10 text-accent font-bold"
                : "text-muted hover:text-fg hover:bg-surface-subtle"
            }`}
          >
            <HeartHandshake className="h-4 w-4" />
            <span>Volunteers & Donors</span>
          </button>

        </div>
      </nav>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === "organisations" && <OrganisationsDashboard />}
        {activeTab === "crises" && <CrisesRequestsDashboard />}
        {activeTab === "shelters" && <SheltersDashboard />}
        {activeTab === "resources" && <ResourcesDashboard />}
        {activeTab === "citizens" && <CitizenPortalDashboard />}
        {activeTab === "volunteers" && <VolunteersDonorsDashboard />}
      </main>

      <AuthModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
      />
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
