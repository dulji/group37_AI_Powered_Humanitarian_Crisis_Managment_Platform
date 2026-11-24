import { useState } from "react";
import { AuthProvider } from "./context/AuthContext";
import { Navbar } from "./components/Navbar";
import { StatusStrip } from "./components/StatusStrip";
import { AuthModal } from "./components/AuthModal";
import { OrganisationsDashboard } from "./components/OrganisationsDashboard";
import { VolunteersDonorsDashboard } from "./components/VolunteersDonorsDashboard";
import { CrisesRequestsDashboard } from "./components/CrisesRequestsDashboard";
import { CitizenPortalDashboard } from "./components/CitizenPortalDashboard";
import { SheltersDashboard } from "./components/SheltersDashboard";
import { Building2, AlertTriangle, Home, Users, HeartHandshake } from "lucide-react";

export function MainApp() {
  const [activeTab, setActiveTab] = useState<string>("organisations");
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-bg text-fg flex flex-col font-ui antialiased">
      {/* Top Navbar */}
      <Navbar onOpenLogin={() => setIsLoginModalOpen(true)} />

      {/* Global Status Strip */}
      <StatusStrip online={true} outboxPendingCount={0} aiMode="Standard" />

      {/* Module Navigation Tabs */}
      <nav aria-label="Modules" className="border-b border-line bg-surface shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex space-x-1 sm:space-x-2 overflow-x-auto py-2">
          <button
            type="button"
            onClick={() => setActiveTab("organisations")}
            className={`flex items-center gap-2 px-3.5 py-2 text-sm font-semibold rounded-lg transition shrink-0 ${activeTab === "organisations"
              ? "bg-accent/10 text-accent font-bold"
              : "text-muted hover:text-fg hover:bg-surface-subtle"
              }`}
          >
            <Building2 className="h-4 w-4" />
            <span>1. Organisations (M1)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("crises")}
            className={`flex items-center gap-2 px-3.5 py-2 text-sm font-semibold rounded-lg transition shrink-0 ${activeTab === "crises"
              ? "bg-accent/10 text-accent font-bold"
              : "text-muted hover:text-fg hover:bg-surface-subtle"
              }`}
          >
            <AlertTriangle className="h-4 w-4" />
            <span>2. Crises & Requests (M2)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("shelters")}
            className={`flex items-center gap-2 px-3.5 py-2 text-sm font-semibold rounded-lg transition shrink-0 ${activeTab === "shelters"
              ? "bg-accent/10 text-accent font-bold"
              : "text-muted hover:text-fg hover:bg-surface-subtle"
              }`}
          >
            <Home className="h-4 w-4" />
            <span>3. Shelters & Inventory (M3)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("citizens")}
            className={`flex items-center gap-2 px-3.5 py-2 text-sm font-semibold rounded-lg transition shrink-0 ${activeTab === "citizens"
              ? "bg-accent/10 text-accent font-bold"
              : "text-muted hover:text-fg hover:bg-surface-subtle"
              }`}
          >
            <Users className="h-4 w-4" />
            <span>4. Citizen Portal (M5)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("volunteers")}
            className={`flex items-center gap-2 px-3.5 py-2 text-sm font-semibold rounded-lg transition shrink-0 ${activeTab === "volunteers"
              ? "bg-accent/10 text-accent font-bold"
              : "text-muted hover:text-fg hover:bg-surface-subtle"
              }`}
          >
            <HeartHandshake className="h-4 w-4" />
            <span>5. Volunteers & Donors (M6)</span>
          </button>
        </div>
      </nav>

      {/* Main Task Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === "organisations" && <OrganisationsDashboard />}

        {activeTab === "crises" && <CrisesRequestsDashboard />}

        {activeTab === "organisations" && <OrganisationsDashboard />}
        {activeTab === "crises" && <CrisesRequestsDashboard />}
        {activeTab === "shelters" && <SheltersDashboard />}
        {activeTab === "citizens" && <CitizenPortalDashboard />}
        {activeTab === "volunteers" && <VolunteersDonorsDashboard />}

        {activeTab === "citizens" && <CitizenPortalDashboard />}

        {activeTab === "volunteers" && <VolunteersDonorsDashboard />}
      </main>

      {/* Auth Modal */}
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
