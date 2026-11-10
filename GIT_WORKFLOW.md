# Git Branching Strategy & Workflow Guide
## AI-Powered Humanitarian Crisis Management Platform (Group 37)

This document describes the branching model, naming conventions, merge order and working rules for our 6-member team. Following it keeps parallel development smooth, prevents merge conflicts, protects database migrations, and leaves clear Git evidence of each member's contribution.

---

## 1. High-Level Branching Model

We use **GitHub Flow with one shared integration branch (`develop`)**:

```mermaid
gitGraph
   commit id: "Initial Repo Setup"
   branch develop
   checkout develop
   commit id: "Lead: Clean Arch Skeleton"
   branch feature/m1-auth-orgs-users
   checkout feature/m1-auth-orgs-users
   commit id: "User, Role, Org"
   checkout develop
   branch feature/m3-shelters-allocation
   checkout feature/m3-shelters-allocation
   commit id: "Shelter, ShelterAllocation"
   checkout develop
   merge feature/m1-auth-orgs-users id: "PR #1 Merged"
   merge feature/m3-shelters-allocation id: "PR #2 Merged"
   checkout main
   merge develop id: "Milestone: CRUD Complete" tag: "v0.2-crud"
```

### Core Branches
* **`main` (Protected)**: the submission-ready state.
  * No direct commits.
  * Only receives merges from `develop` through a pull request at a milestone.
  * Requires **1 approval**. The lead reviews milestone merges, and the person who opens the PR cannot approve it, so a different member opens it.
* **`develop` (Protected, Integration Branch)**: where all feature work comes together.
  * **Also protected.** No direct commits to `develop`; every change arrives through a pull request from a member's own branch. The author can merge their own PR once the build check is green.
  * All feature branches start from `develop` and merge back into `develop`.
* **`feature/*`, `chore/*`, `fix/*` (Member Branches)**: short-lived branches for one entity or one task. Delete them after merging.

---

## 2. Branch Naming Convention

```
<type>/m<member-number>-<entity-or-task>
```

Example: `feature/m3-shelters-allocation`

* **Types**:
  * `feature/`: new entity, business logic, service, or API endpoints.
  * `chore/`: project setup, dependencies, scaffolding, configuration.
  * `fix/`: bug fixes or migration issue resolutions.

### Team Branch Allocation Map

| Member | Focus Area | Branch Name | Target Entities / Deliverables |
| :--- | :--- | :--- | :--- |
| **Member 1 (Lead)** | Infrastructure & Auth | `chore/m1-clean-arch-skeleton` | Clean Architecture setup, BaseEntity, AppDbContext, Global Exception Handler, pre-wired `Program.cs` |
| | | `feature/m1-auth-orgs-users` | `Organisation`, `User`, `Role`, `RefreshToken`, JWT Auth, Rate Limiting |
| **Member 2** | Crises & AI Decisions | `feature/m2-crisis-requests` | `CrisisEvent`, `OperationalArea`, `AssistanceRequest`, `RequestHistory` |
| | | `feature/m2-audit-ai-decisions` | `AuditEvent`, `AiRecommendation`, `HumanDecision` |
| **Member 3** | Shelters & Inventory | `feature/m3-shelters-allocation` | `Shelter`, `ShelterAllocation` |
| | | `feature/m3-inventory-resources` | `Resource`, `InventoryRecord`, `ResourceAssignment`, Allocation Strategy |
| **Member 4** | Outbox & External APIs | `feature/m4-outbox-worker` | `OutboxMessage`, background worker |
| | | `feature/m4-notifications-location` | `Notification`, `GeocodedLocation`, AI/SMS/Email adapters |
| **Member 5** | Citizen Portal & Alerts | `feature/m5-citizen-profiles-alerts` | `CitizenProfile`, `PublicAlert`, `Feedback` |
| | | `feature/m5-citizen-portal-ui` | React frontend screens |
| **Member 6** | Volunteers & Donors | `feature/m6-volunteers-tasks` | `Volunteer`, `VolunteerSkill`, `VolunteerAvailability`, `VolunteerTask` |
| | | `feature/m6-donations-campaigns` | `Donor`, `Campaign`, `Donation`, `/api/metrics`, Postman & UAT scripts |

Each branch has a matching **GitHub issue** (see section 7).

---

## 3. Merge Order

Only **one** thing blocks everyone else: the skeleton.

```
Phase 0: Skeleton (Lead)
   └── chore/m1-clean-arch-skeleton ──► merged to develop
Phase 1: Everyone works in parallel
   ├── feature/m1-auth-orgs-users
   ├── feature/m2-crisis-requests
   ├── feature/m3-shelters-allocation
   ├── feature/m4-outbox-worker
   ├── feature/m5-citizen-profiles-alerts
   └── feature/m6-volunteers-tasks
```

1. **Phase 0 (Lead skeleton):** project structure, `BaseEntity` (`Id`, `CreatedAt`), `AppDbContext`, DI setup, global error handling, and all six module registration lines already in `Program.cs` (see Rule 2).
2. **Phase 1 (parallel work):** once the skeleton is in `develop`, every member pulls `develop` and builds their own module. Because entities reference each other **by ID only** (Rule 1), nobody has to wait for another member's entities to be merged.
3. **Merge early where others depend on you** (recommended, not required):
   * Member 2 merges `AiRecommendation` early, because Member 4's worker writes those rows.
   * Member 1 merges the JWT login early, because the frontend needs it.

---

## 4. Golden Rules to Prevent Merge Conflicts

### Rule 1: Reference Other Entities by ID Only
* **Do not** add navigation properties to another member's entity class.
* Example, in `ShelterAllocation`:
  ```csharp
  // Correct:
  public Guid RequestId { get; set; }

  // Do NOT do this (it would force edits to Member 2's AssistanceRequest class):
  // public AssistanceRequest Request { get; set; }
  ```

### Rule 2: Register Services Through Extension Methods
* Six people must not edit the same lines of `Program.cs`.
* Each member creates one extension method inside their own module:
  ```csharp
  public static IServiceCollection AddShelterModule(this IServiceCollection services, IConfiguration config)
  {
      services.AddScoped<IShelterRepository, ShelterRepository>();
      services.AddScoped<IShelterService, ShelterService>();
      return services;
  }
  ```
* **The lead pre-wires `Program.cs`** with one call per member, each pointing at an empty module, in the skeleton PR:
  ```csharp
  builder.Services.AddIdentityModule(builder.Configuration);   // Member 1
  builder.Services.AddRequestsModule(builder.Configuration);   // Member 2
  builder.Services.AddShelterModule(builder.Configuration);    // Member 3
  builder.Services.AddMessagingModule(builder.Configuration);  // Member 4
  builder.Services.AddCitizenModule(builder.Configuration);    // Member 5
  builder.Services.AddVolunteerModule(builder.Configuration);  // Member 6
  ```
* Members then only edit the body of their own method. Nobody touches `Program.cs` again.

### Rule 3: Handling EF Core Migrations
Migrations are the most common source of conflicts, because they all touch `AppDbContextModelSnapshot.cs`.

* **Before creating a migration**, sync your branch with `develop`:
  ```powershell
  git checkout develop
  git pull origin develop
  git checkout feature/your-branch
  git merge develop
  ```
* Add your migration with a clear name (adjust the project names if your folders differ):
  ```powershell
  dotnet ef migrations add AddShelterModuleTables --project Infrastructure --startup-project Humanitarian_Crisis_Management_Platform
  ```
* **Announce migration PRs in the group chat** before merging ("Merging AddShelterModuleTables now").
* **Merge migration PRs one at a time.** Wait for the previous one to land before merging yours.
* **If someone else's migration lands first, or `AppDbContextModelSnapshot.cs` conflicts:**
  1. Delete your own migration files (`Migrations/<timestamp>_YourMigration.cs` and its `.Designer.cs`).
  2. Pull the latest `develop` into your branch.
  3. Re-run `dotnet ef migrations add <YourMigrationName>`.
* **Never edit the database by hand.** All structure changes go through committed migrations.

---

## 5. Daily Git Workflow Cheatsheet

### 1. Starting a New Feature
```powershell
# Always start from the latest develop branch
git checkout develop
git pull origin develop

# Create your feature branch
git checkout -b feature/m3-shelters-allocation
```

### 2. Saving Work Locally
```powershell
git status
git add .
git commit -m "feat(shelter): implement Shelter entity and DbContext configuration"
```
Commit small and often, using the format `type(scope): what changed`.

### 3. Syncing with `develop` Before Opening a PR
```powershell
git checkout develop
git pull origin develop

git checkout feature/m3-shelters-allocation
git merge develop

git push -u origin feature/m3-shelters-allocation
```

### 4. Opening and Merging a Pull Request
1. On GitHub, click **Compare & pull request** with:
   * **Base branch:** `develop` (not `main`)
   * **Compare branch:** your feature branch
2. Title format: `feat(shelter): add CRUD endpoints and unit tests`
3. In the description, write **`Closes #<issue number>`** so the PR links to its issue.
4. Go through the PR checklist (section 6) yourself and wait for the automated build check to go green. Approval is not required, but tag a teammate for a second look when your change touches shared code (the skeleton, migrations, or another member's module).
5. Merge your own PR using **Create a merge commit**.
   * **Do not use Squash and merge.** It collapses a member's individual commits into one, which weakens the contribution evidence.
6. Delete the branch after merging, then everyone runs `git checkout develop` and `git pull` before starting new work.

---

## 6. Pull Request Checklist

A PR is ready to merge when:

- [ ] The project builds without errors.
- [ ] New endpoints appear in Swagger.
- [ ] Unit tests pass.
- [ ] If tables changed: the migration was added after syncing with `develop`.
- [ ] No secrets, passwords or `.env` files are committed.
- [ ] The automated build check on the PR is green.
- [ ] The PR description contains `Closes #<issue number>`.

---

## 7. Issues and Contribution Evidence

The brief grades individual contribution through commits, branches, pull requests and issues. To make that automatic:

* Create **one GitHub issue per branch** in the allocation map, assigned to its owner.
* Link every PR to its issue with `Closes #<number>`.
* Keep each member's commits visible: small commits, real commit messages, merge commits (no squashing).
* Use the same email in Git as on your GitHub account, so commits are credited to you:
  ```powershell
  git config user.name "Your Name"
  git config user.email "you@example.com"
  ```
* Never upload files through the GitHub website. Always work through branches and PRs.

---

## 8. Automated Checks

A GitHub Actions workflow runs `dotnet build` and `dotnet test` on every pull request. A PR should not be merged while this check is failing.

---

## 9. Milestones & Release Schedule

| Target Date | Milestone | Git Target |
| :--- | :--- | :--- |
| **Wed, Nov 11** | Skeleton merged (Phase 0), all six `Add...Module` lines pre-wired | Merge to `develop` |
| **Fri, Nov 13** | Entity classes, database setup and migrations merged for every module | Merge to `develop` |
| **Mon, Nov 16** | Basic CRUD endpoints visible in Swagger for all entities | Merge `develop` into `main` (`tag: v0.2-crud`) |
| **Tue, Nov 17 – Thu, Nov 19** | Business logic, strategy patterns, AI review/override flow, validation, unit tests | Feature branches merged into `develop` |
| **Fri, Nov 20** | **Feature freeze**, release candidate | Merge `develop` into `main` (`tag: v1.0-rc`) |
| **Mon, Nov 23 – Thu, Nov 26** | Bug fixes only, UAT evidence, report, demo video | `fix/*` branches into `develop`, then `main` |
| **Fri, Nov 27** | Submission | Final merge to `main` (`tag: v1.0-submission`) |

