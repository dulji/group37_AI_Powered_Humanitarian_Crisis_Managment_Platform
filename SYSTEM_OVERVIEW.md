# CrisisSync — AI-Powered Humanitarian Crisis Management Platform
**Group 37 System Overview & UI Specification**

---

## 1. Executive Summary & Architecture

**CrisisSync** is an enterprise-grade humanitarian disaster response and coordination platform built with **.NET 10 Clean Architecture** and a modern **React 19 + TypeScript + Vite + Tailwind CSS** frontend.

### Technology Stack
* **Backend**: ASP.NET Core (.NET 10), Entity Framework Core 10, SQL Server.
* **Architecture**: Clean Architecture (Domain $\rightarrow$ Application $\rightarrow$ Infrastructure $\rightarrow$ API & Background Worker).
* **Security & Auth**: JWT Bearer Tokens, Refresh Token Rotation, BCrypt Password Hashing, Fixed-Window Rate Limiting, Role-Based Access Control (RBAC).
* **Async & Event-Driven**: Outbox Pattern with a background worker for resilient event publishing, mock geocoding, and email alerts.
* **Frontend**: React 19, TypeScript, Vite, Tailwind CSS (dark theme), Axios with silent 401 refresh token interceptors.

---

## 2. User Interfaces (UI) & Tab Specifications

The platform is designed around a single-page mission control dashboard with modular tabs corresponding to each group member's deliverables:

```
┌──────────────────────────────────────────────────────────────────────────────────┐
│  CrisisSync [Group 37]     Quick Role: [SuperAdmin] [CrisisManager] [Responder]  │
├──────────────────────────────────────────────────────────────────────────────────┤
│ [1. Organisations] [2. Crises] [3. Shelters] [4. Citizens] [5. Volunteers/Donors] │
└──────────────────────────────────────────────────────────────────────────────────┘
```

---

### Tab 1: Relief Organisations & Agencies UI (Member 1 - Dulaj)
* **Purpose**: Accreditation and directory management of disaster management agencies, NGOs, UN partners, and private sector responders.
* **Key Components**:
  * **Summary KPI Cards**: Total registered agencies, active operational deployments, and current user access tier.
  * **Classification Filter Pills**: 1-click filtering by agency type (`Government`, `NGO`, `UN`, `PrivateSector`, `CommunityGroup`) with live entity counters.
  * **Agency Contact Cards**: Cards displaying agency headquarters, emergency contact email, phone, and operational status.
  * **Agency Registration Modal**: Restricted to `SuperAdmin`, enabling rapid onboarding of relief entities.

---

### Tab 2: Volunteers & Donors Dashboard UI (Member 6 - Anne)
* **Purpose**: Capital fundraising tracking, anti-money laundering (AML) compliance, and field volunteer dispatching.
* **Sub-Tab A — Donations & Campaigns**:
  * **Metrics**: Total Active Appeals, Total Capital Raised (LKR), and AML Flagged Transactions.
  * **Campaigns Table**: Lists disaster appeals, target funding amounts, launch dates, and active status.
  * **Donation Ledger & AML Oversight**: Real-time ledger recording incoming contributions. **High-value donations ($\ge \text{LKR } 100,000$) are automatically flagged** with an amber alert badge for compliance review.
  * **Action Modals**: "New Campaign" modal to create disaster appeals; "Record Donation" modal with known donor shortcuts.
* **Sub-Tab B — Volunteer Roster & Tasks**:
  * **Metrics**: Total Volunteers, Verified Field Responders, and Dispatched Field Operations.
  * **Roster Table**: Field worker directory showing contact numbers, exact GPS coordinates (latitude/longitude), and status.
  * **1-Click Verification**: Allows managers to verify and certify volunteer identities on the spot.
  * **Registration Modal**: Fast onboarding for volunteer responders with coordinate capture.

---

### Tab 3: Shelters & Inventory UI (Member 3 - Rehan)
* **Purpose**: Disaster shelter occupancy management, bed capacity monitoring, and emergency supply allocations.
* **Key Components**:
  * **Shelter Occupancy Gauge**: Visual capacity meters showing total beds vs. occupied beds across designated evacuation shelters.
  * **Resource Inventory Grid**: Emergency aid stockpiles (medical kits, dry rations, clean water, blankets) tracked by location.
  * **Partner Resource Requests**: Workflow for NGOs and government partners to request resource allocations and track approvals.

---

### Tab 4: Crises & Assistance Requests UI (Member 2 - Janithi)
* **Purpose**: Rapid disaster incident reporting, victim assistance request intake, and dispatch prioritization.
* **Key Components**:
  * **Incident Log**: Live feed of reported crisis events (floods, landslides, severe weather) categorized by severity.
  * **Assistance Request Dispatcher**: Inbound victim aid requests scored by AI and rule-based priority engines (medical, rescue, shelter).
  * **Status Pipeline**: Progress tracking from `Reported` $\rightarrow$ `Dispatched` $\rightarrow$ `Resolved`.

---

### Tab 5: Citizen Portal & Public Alerts UI (Member 5 - Uththara)
* **Purpose**: Direct citizen communication, public safety broadcasts, and community feedback.
* **Key Components**:
  * **Public Emergency Broadcast Banner**: Critical real-time hazard warnings issued by emergency managers.
  * **Citizen Identity Verification**: Self-registration portal for affected citizens to verify identities and link dependents.
  * **Community Feedback Feed**: Ground-level situational reports submitted by local residents.

---

### Global Shell & Authentication UI
* **Top Navigation Bar (`Navbar.tsx`)**:
  * Brand badge (`CrisisSync Group 37`) with live system health indicators.
  * **1-Click Quick-Role Switcher**: Instant switching between `SuperAdmin`, `CrisisManager`, and `FieldResponder` test credentials for demonstration and grading.
* **Authentication Modal (`AuthModal.tsx`)**:
  * Secure email/password login modal powered by JWT authentication and refresh token cookies.
  * Quick-fill buttons for pre-seeded database accounts.

---

## 3. Background Services & Integration (Member 4 - Matheesha)
While background services operate headlessly, their telemetry surfaces across the UI:
* **Outbox Polling Loop**: Ensures zero message loss when dispatching events across network boundaries.
* **Notification Simulation**: Automatically triggers simulated email notifications when alerts and tasks are dispatched.
* **Resilient Geocoding**: Automatically converts shelter and incident addresses into GPS coordinates with in-memory caching.
* **AI Resilience**: Scores disaster priority using Gemini API with automatic fallback to rule-based algorithms during network interruptions.
