# Saven — AI-Powered Humanitarian Crisis Management & Aid Coordination Platform

**Module:** SE 205.3 — Software Architecture (NSBM Green University)  
**Group:** Group 37  
**Repository:** https://github.com/dulji/group37_AI_Powered_Humanitarian_Crisis_Managment_Platform

Saven is a modular, Clean Architecture humanitarian crisis coordination platform built with **.NET 10**, **Entity Framework Core 10**, **SQL Server LocalDB**, and **React 19 (TypeScript + Vite + Tailwind CSS)**.

---

## 1. Prerequisites & Installation

### Prerequisites
- **.NET 10 SDK** (`net10.0`)
- **Node.js 20+** and **npm**
- **SQL Server LocalDB** (`(localdb)\mssqllocaldb`, included with Visual Studio 2022/2026 or SQL Server Express LocalDB)

### Clone / Extract & Install Dependencies
```powershell
# 1. Restore and build the .NET solution
dotnet restore
dotnet build

# 2. Install frontend packages
cd client
npm install
cd ..
```

### Run the Application
Open **two terminals** from the repository root:

**Terminal 1 — Backend API (`http://localhost:5089`):**
```powershell
dotnet run --project Humanitarian_Crisis_Management_Platform --launch-profile http
```

**Terminal 2 — Frontend SPA (`http://localhost:5173`):**
```powershell
cd client
npm run dev
```

**Optional Terminal 3 — Background Outbox Worker (separate .NET 10 process):**
```powershell
dotnet run --project Humanitarian_Crisis_Management_Platform.Worker
```

### Run Automated Tests
```powershell
dotnet test Humanitarian_Crisis_Management_Platform.UnitTests
dotnet test Humanitarian_Crisis_Management_Platform.Tests
```
Expected result: **158 passing tests** (`140` in `UnitTests`, `18` in `Tests`), `0` failures.

---

## 2. Database Setup & Migrations

Saven uses **Entity Framework Core 10 Code-First Migrations** targeting SQL Server LocalDB (`HumanitarianCrisisDb`). **No manual SQL scripts are required.**

- **Automatic Migration & Seeding:** On first startup of the API project, `DbInitializer.SeedAsync()` automatically calls `Database.MigrateAsync()` to create `HumanitarianCrisisDb` (all 31 tables) and seeds the 7 system roles, 3 starter relief organisations (DMC, Sri Lanka Red Cross, UN OCHA), and 3 default staff accounts.
- **Manual Migration Command (if needed):**
  ```powershell
  dotnet ef database update --project Humanitarian_Crisis_Management_Platform.Infrastructure --startup-project Humanitarian_Crisis_Management_Platform
  ```
- **Default Connection String** (`Humanitarian_Crisis_Management_Platform/appsettings.json`):
  ```json
  "ConnectionStrings": {
    "DefaultConnection": "Server=(localdb)\\mssqllocaldb;Database=HumanitarianCrisisDb;Trusted_Connection=True;MultipleActiveResultSets=true;TrustServerCertificate=True"
  }
  ```

---

## 3. Configuration

Backend settings are loaded from `Humanitarian_Crisis_Management_Platform/appsettings.json`, .NET User Secrets, or environment variables:

| Key | Default / Description |
| :--- | :--- |
| `ConnectionStrings:DefaultConnection` | SQL Server LocalDB (`HumanitarianCrisisDb`) |
| `Jwt:SecretKey` | Development signing key (inject via environment variable / secret store in production) |
| `Jwt:Issuer` / `Jwt:Audience` | `HumanitarianCrisisPlatform` / `HumanitarianCrisisPlatformUsers` |
| `Jwt:ExpiryMinutes` | `15` (enforced with `ClockSkew = TimeSpan.Zero`) |
| `Gemini:ApiKey` | Empty (`""`) by default; optional Google Gemini API key |
| `Gemini:Model` | `gemini-3.5-flash` |
| `Smtp:Host` / `Smtp:Port` | Optional; defaults to `LoggingEmailSender` when `Smtp:Host` is blank |

### Optional: Configure a Gemini API Key Locally (Without Touching Git)
```powershell
dotnet user-secrets --project Humanitarian_Crisis_Management_Platform set "Gemini:ApiKey" "YOUR_GEMINI_API_KEY"
```
> **Offline / Keyless Fallback:** When `Gemini:ApiKey` is left empty (or if Gemini times out / returns HTTP 5xx), AI triage automatically falls back to `RuleBasedScoringService` and the frontend falls back to built-in Sinhala (`si`) and Tamil (`ta`) dictionaries.

Frontend API base URL is configured in `client/src/api/apiClient.ts` (`http://localhost:5089/api`).

---

## 4. Test Credentials

The following accounts are automatically seeded on startup by `DbInitializer.cs`:

| Role | Email | Password | Permissions |
| :--- | :--- | :--- | :--- |
| **SuperAdmin** | `admin@crisis.org` | `Admin@12345!` | Full access: organisations, status strip, shelters, inventory, AML ledger, volunteers, crises |
| **CrisisManager** | `manager@dmc.gov.lk` | `Manager@12345!` | Crisis events, triage, AI decisions, shelters, alerts, campaigns/donations, volunteers |
| **FieldResponder** | `responder@redcross.lk` | `Responder@12345!` | Triage dispatch/resolve, volunteer roster & verification |
| **Citizen / Volunteer** | *Self-register via UI* | *Min. 6 chars* | Click **Log In → Self-register here** (public self-registration is restricted to `Citizen` and `Volunteer` roles) |

---

## 5. API Information

- **Base URL:** `http://localhost:5089/api`
- **Interactive OpenAPI Reference (Scalar):** `http://localhost:5089/scalar/v1` *(available in Development mode)*
- **Authentication:** Bearer JWT (`Authorization: Bearer <accessToken>`) obtained from `POST /api/auth/login` or `POST /api/auth/register`.

### Core Endpoint Groups (15 Controllers + 3 Minimal Endpoints)
- **Auth & Security:** `/api/auth/register`, `/api/auth/login` (rate-limited: 5 req/min → HTTP 429), `/api/auth/refresh-token` (single-use rotation with replay revocation), `/api/auth/revoke-token`
- **Organisations:** `/api/organisations`
- **Crises & Requests:** `/api/CrisisEvents`, `/api/AssistanceRequests` (AI scoring, duplicate detection, `/mine`, `PATCH /{id}/status`, `/{id}/history`, `/{id}/recommendations`, `/recommendations/{id}/decisions`)
- **Shelters, Allocations & Inventory:** `/api/Shelters`, `/api/Allocations`, `/api/Resources`, `/api/ResourceAssignments`, `/api/PartnerResourceRequests`
- **Citizen Portal:** `/api/CitizenProfiles`, `/api/PublicAlerts`, `/api/Feedbacks`
- **Volunteers, Donors & Metrics:** `/api/volunteers`, `/api/volunteer-tasks`, `/api/donors`, `/api/campaigns`, `/api/donations` (auto AML flag ≥ LKR 100,000), `/api/metrics`
- **Minimal Utility Endpoints:** `GET /api/system/status`, `POST /api/ai/translate`, `GET /api/geocode?address=...` (OpenStreetMap Nominatim + SQL Server cache)

---

## 6. Known Limitations

1. **Development Database:** Configured for SQL Server LocalDB (`(localdb)\mssqllocaldb`); production deployment would require a managed SQL Server instance and externalised secret management.
2. **Refresh Token Storage:** Refresh tokens are stored in plain text in the `RefreshTokens` table; hashing refresh tokens at rest is recommended for production hardening.
3. **External Service Quotas & Fallbacks:** Free-tier Gemini API keys are subject to rate limits and latency; when unavailable, the rule-based keyword scorer does not interpret complex negation or context.
4. **Email Delivery in Local Mode:** Without `Smtp:Host` configured, notifications are logged via `LoggingEmailSender` rather than sending live external emails.
5. **No Payment Gateway or IoT Hardware:** Monetary donations are recorded in a verified compliance ledger without live card-clearing integration.
6. **Module Boundary Enforcement:** Cross-module ID-only boundaries (Rule 1) are enforced by team convention across the shared `AppDbContext` rather than separate compiled module assemblies.
