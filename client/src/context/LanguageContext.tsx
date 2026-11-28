import React, { createContext, useContext, useState } from "react";

export type Language = "en" | "si" | "ta";

export interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string, fallback?: string) => string;
}

const translations: Record<Language, Record<string, string>> = {
  en: {
    // Navbar & Global Brand
    brandTitle: "Saven",
    brandSubtitle: "Humanitarian Crisis Management Platform",
    groupBadge: "Group 37",
    logIn: "Sign In",
    logOut: "Log out",
    lightMode: "Light",
    darkMode: "Dark",

    // Navigation Tabs
    tabOrganisations: "Organisations",
    tabCrises: "Crises & Requests",
    tabShelters: "Shelters",
    tabResources: "Emergency Inventory",
    tabCitizens: "Citizen Portal",
    tabVolunteers: "Volunteers & Donors",

    // Status Strip
    statusOnline: "System Online",
    statusOffline: "Offline · Local Queue Mode",
    outboxLabel: "Outbox",
    outboxAllDelivered: "All events delivered",
    outboxPending: "pending",
    aiEngineLabel: "AI Engine",
    aiGeminiLive: "Google Gemini 3.5 Flash (Live)",
    aiStandard: "Standard Rules Engine",
    aiUnavailable: "Unavailable (Offline)",

    // Common Actions & Filters
    refresh: "Refresh",
    add: "Add",
    search: "Search...",
    save: "Save",
    cancel: "Cancel",
    delete: "Delete",
    edit: "Edit",
    status: "Status",
    actions: "Actions",
    loading: "Loading...",
    noData: "No records found",
    close: "Close",
    all: "ALL",
    scoreLabel: "Score",
    statusLabel: "Status",

    // Crises & Triage Dashboard
    subtabTriage: "Assistance Triage",
    subtabCrises: "Active Crises",
    kpiTotalRequests: "TOTAL TRIAGE REQUESTS",
    kpiTotalRequestsDesc: "Incoming field calls & citizen reports",
    kpiImmediateUrgency: "IMMEDIATE URGENCY",
    kpiImmediateUrgencyDesc: "High-risk life-safety tickets",
    kpiDuplicateWarnings: "AI DUPLICATE WARNINGS",
    kpiDuplicateWarningsDesc: "Nearby incidents flagged by AI logic",
    urgencyLabel: "Urgency:",
    urgencyImmediate: "Immediate",
    urgencyHigh: "High",
    urgencyMedium: "Medium",
    urgencyLow: "Low",
    logAssistanceRequest: "Log assistance request",
    aiTriageActive: "AI Triage Active",
    aiDuplicateOf: "AI Duplicate of",
    dispatchResponders: "Dispatch Responders",
    markResolved: "Mark Resolved",

    // Statuses
    statusPending: "Pending",
    statusTriageReview: "TriageReview",
    statusDispatched: "Dispatched",
    statusResolved: "Resolved",
    statusAvailable: "Available",
    statusLowStock: "Low Stock",
    statusInactive: "Inactive",

    // Categories
    catEvacuation: "Evacuation",
    catMedical: "Medical",
    catRescue: "Rescue",
    catFood: "Food",
    catFoodWater: "Food & Water",
    catSearchRescue: "Search & Rescue",
    catShelter: "Shelter",
    catWater: "Water",
    catOther: "Other",

    // Crises Extra
    viewTickets: "View tickets",
    activeTickets: "active tickets",
    started: "Started:",
    noMatchingRequests: "No assistance requests match the selected filter.",

    // Modal
    stepIncidentDetails: "Incident Details",
    stepReviewPrioritize: "Review & Prioritize",
    step1Title: "Log Field Assistance Request",
    step2Title: "Verify Request Data",
    labelCategory: "Assistance Category *",
    labelUrgency: "Urgency Level *",
    labelTargetCrisis: "Target Crisis Event *",
    labelDescription: "Field Situation Description *",
    labelLatitude: "Latitude",
    labelLongitude: "Longitude",
    descPlaceholder: "Describe what assistance is required, headcounts, flood water levels...",
    btnContinueReview: "Continue to review",
    btnBackEdit: "Back to edit",
    btnSubmitRequest: "Submit assistance request",
    modalAiNote: "This ticket will enter the live queue and trigger AI proximity checks.",

    // Organisations Extra
    btnRegisterAgency: "Register agency",
    agencyTypeLabel: "TYPE:",
    tableColAgencyName: "Agency Name",
    tableColType: "Type",
    tableColContact: "Contact",
    tableColAddress: "Address",
    tableColStatus: "Status",
    orgTypeGov: "Government Agency",
    orgTypeNgo: "Non-Governmental (NGO)",
    orgTypeUN: "United Nations (UN)",
    orgTypePrivate: "Private Sector",
    orgTypeCommunity: "Community Group",
    orgPartner: "Partner",
    activePartner: "Active Partner",
    directoryView: "Directory View",
    readOnlyAccess: "Read-only access",
    canRegisterAccredit: "Can register & accredit partners",
    fullAccess: "Full Access",

    // Volunteers Extra
    btnRegisterDonor: "Register donor",
    btnLaunchCampaign: "Launch campaign",
    btnRecordDonation: "Record donation",
    btnRegisterVolunteer: "Register volunteer",
    activeReliefAppeals: "Active Relief Appeals",
    ongoingHumanitarianAppeals: "Ongoing humanitarian appeals",
    directPublicAid: "Direct public & partner aid",
    highValueContribs: "High-value contributions (≥ LKR 100,000)",
    volunteerRosterTable: "Emergency Field Responder Roster",

    // Citizen Portal Extra
    subtabAlerts: "Public Alerts",
    subtabHousehold: "My Household",
    subtabFeedback: "Check-in Feedback",
    broadcastAlert: "Broadcast alert",
    severityLabel: "Severity:",
    sevCritical: "Critical",
    sevWarning: "Warning",
    sevAdvisory: "Advisory",
    noAlertsMatch: "No active public hazard alerts for the selected filter.",
    expiresLabel: "Expires:",
    untilFurtherNotice: "Until further notice",
    dmcOperations: "DMC Emergency Operations",
    householdTitle: "Vulnerable Household Profile",
    householdSubtitle: "Register vulnerability criteria to receive priority drone & boat dispatch during crises.",
    feedbackTitle: "Citizen Relief Feedback",
    feedbackSubtitle: "Share field response ratings and report aid distribution bottlenecks directly.",

    // Shelters Extra
    allShelters: "All Shelters",
    accessibleOnly: "Accessible Only",
    availableSpace: "Available Space",
    searchSheltersPlaceholder: "Search shelters or locations...",
    retryConnection: "Retry Connection",
    loadingShelters: "Loading registered safe havens...",
    noSheltersTitle: "No shelters match the criteria",
    noSheltersSearch: "No records matched your search query. Try clearing the filter.",
    noSheltersDesc: "No emergency evacuation safe havens are registered in this sector.",
    badgeAccessible: "Accessible",
    badgeStandard: "Standard",
    evacueeLoad: "Evacuee Load",
    beds: "beds",
    percentFull: "% full",
    fullCapacity: "Full capacity",
    available: "available",
    decommissionShelter: "Decommission shelter",
    stepHavenLocation: "Haven Identity & Location",
    stepReviewVerification: "Review & Verification",
    updateShelterDetails: "Update Shelter Details",
    registerEmergencyHaven: "Register Emergency Haven",

    // Volunteers Extra
    errServerUnreachable: "Could not load latest records. The server may be unreachable.",
    tryAgain: "Try again",
    noAppealsYet: "No active appeals registered yet. Use \"Launch campaign\" above.",
    donationForensicLedger: "Donation Forensic Ledger",
    amlThresholdCheck: "Automated AML threshold check (≥ LKR 100,000)",
    noDonationsYet: "No donations recorded yet.",
    records: "records",
    total: "total",
    appealTitle: "Appeal Title",
    targetFunding: "Target Funding",
    startDate: "Start Date",
    date: "Date",
    type: "Type",
    amount: "Amount (LKR)",
    memo: "Memo",
    complianceState: "Compliance State",
    amlReviewBadge: "AML Review (≥ 100k)",
    verifiedBadge: "Verified",
    flagBtn: "Flag",

    // Inventory Extra
    lowStockWarning: "Low Stock Warning",
    inventoryTableSubtitle: "Manage and dispatch active emergency resource supplies",
    colResourceName: "Resource Name",
    colCategory: "Category",
    colAvailableStock: "Available Stock",
    colMinThreshold: "Min Threshold",
    btnStockIn: "Stock In",
    btnDispatch: "Dispatch",
    btnHistory: "History",
    btnAlternatives: "Alternatives",

    // Access Control Notices
    accessSignedInAs: "You are signed in as",
    accessNotSignedIn: "You are not currently signed in",
    accessRequiredRoles: "Authorized Roles",
    accessSignInBtn: "Sign In with Authorized Account",
    accessInventorySignInTitle: "Sign-In Required for Emergency Inventory",
    accessInventorySignInDesc: "Warehouse stockpile records and logistics dispatch controls are reserved for authenticated humanitarian personnel. Please sign in with an authorized account to view or manage emergency inventory.",
    accessInventoryRestrictedTitle: "Restricted Module — Relief Operations Personnel Only",
    accessInventoryRestrictedDesc: "Emergency warehouse inventory and stock dispatching are reserved for accredited relief coordinators and logistics personnel. If you require emergency aid, please use the Crises & Requests or Citizen Portal tabs.",
    accessLedgerRestrictedTitle: "Compliance Ledger Restricted to Financial Coordinators",
    accessLedgerRestrictedDesc: "To safeguard donor privacy and anti-money laundering (AML) oversight, individual donation records are accessible only to authorized financial coordinators. Active public relief appeals remain visible above.",
    accessRosterRestrictedTitle: "Volunteer Roster Restricted to Field Coordinators",
    accessRosterRestrictedDesc: "The Emergency Field Responder Roster contains private volunteer phone numbers and live GPS coordinates, and is restricted to authorized coordination personnel.",
    accessRestrictedValue: "Restricted",

    // Shelters Dashboard
    kpiTotalShelters: "Total Shelters",
    kpiTotalSheltersDesc: "Accredited safe havens in registry",
    kpiTotalHavenCapacity: "Total Haven Capacity",
    kpiTotalHavenCapacityDesc: "Maximum accredited evacuee beds",
    kpiActiveOccupancy: "Active Occupancy",
    kpiOccupancyLoad: "load",
    registerHaven: "Register haven",

    // Inventory Dashboard
    kpiActiveResources: "Active Resources",
    kpiActiveResourcesDesc: "Cataloged emergency resource types",
    kpiAvailableUnits: "Available Stock Units",
    kpiAvailableUnitsDesc: "Total physical items ready for dispatch",
    kpiLowStockAlerts: "Low Stock Alerts",
    kpiLowStockAlertsDesc: "Items at or below minimum threshold",
    addResource: "Add Resource",
    inventoryTableTitle: "Resource Inventory",

    // Organisations Dashboard
    kpiTotalAgencies: "Total Agencies",
    kpiTotalAgenciesDesc: "Accredited partners in directory",
    kpiOperationalDeployments: "Operational Deployments",
    kpiOperationalDeploymentsDesc: "Operating in response sectors",
    kpiAccessLevel: "Access Level",
    registerOrganisation: "Register Organisation",

    // Volunteers & Donors
    subtabDonations: "Donations & Appeals",
    subtabVolunteers: "Volunteer Roster",
    kpiActiveAppeals: "Active Appeals",
    kpiCapitalRaised: "Capital Raised (LKR)",
    kpiAmlFlagged: "AML Flagged",
    kpiTotalVolunteers: "Total Volunteers",
    kpiVerifiedResponders: "Verified Responders",
    kpiDispatchedOps: "Dispatched Operations",

    // Auth Modal
    authSignInTitle: "Sign in to Saven",
    authRegisterTitle: "Register New Account",
    authEmail: "Email Address",
    authPassword: "Password",
    authFirstName: "First Name",
    authLastName: "Last Name",
    authPhone: "Phone Number (Optional)",
    authRole: "Account Role",
    authCitizenRole: "Citizen (Distressed Public)",
    authVolunteerRole: "Volunteer (Field Responder)",
    authSubmitLogin: "Sign In",
    authSubmitRegister: "Complete Registration",
    authNoAccount: "Don't have an account?",
    authHaveAccount: "Already have an account?",
    authRegisterLink: "Self-register here",
    authLoginLink: "Sign in instead",

    // Dashboard Titles & Subtitles
    orgTitle: "Relief Organisations & Agencies",
    orgSubtitle: "Accredited disaster management agencies, UN humanitarian partners, and NGOs.",
    crisesTitle: "Crisis Operations & Triage",
    crisesSubtitle: "Real-time rescue request triage, AI duplicate flagging, and responder dispatching.",
    sheltersTitle: "Emergency Shelters & Safe Havens",
    sheltersSubtitle: "Accredited disaster safe havens, evacuation capacities, and live occupancy across crisis sectors.",
    inventoryTitle: "Emergency Inventory & Resources",
    inventorySubtitle: "Real-time emergency aid stockpiles, warehouse inventory levels, and logistics dispatching.",
    citizenTitle: "Citizen Emergency Portal",
    citizenSubtitle: "Real-time disaster broadcasts, vulnerable household profiles, and responder feedback.",
    volunteersTitle: "Volunteers & Donor Campaigns",
    volunteersSubtitle: "Disaster relief appeals, contribution ledgers, and emergency volunteer coordination."
  },

  si: {
    // Navbar & Global Brand
    brandTitle: "Saven",
    brandSubtitle: "මානුෂීය ආපදා කළමනාකරණ පද්ධතිය",
    groupBadge: "කණ්ඩායම 37",
    logIn: "පිවිසෙන්න",
    logOut: "ඉවත් වන්න",
    lightMode: "ආලෝක මාදිලිය",
    darkMode: "අඳුරු මාදිලිය",

    // Navigation Tabs
    tabOrganisations: "සහන සංවිධාන",
    tabCrises: "ආපදා සහ ඉල්ලීම්",
    tabShelters: "ආරක්ෂිත ස්ථාන",
    tabResources: "හදිසි සම්පත් තොග",
    tabCitizens: "පුරවැසි ද්වාරය",
    tabVolunteers: "ස්වේච්ඡා සහ ආධාර",

    // Status Strip
    statusOnline: "පද්ධතිය සක්‍රීයයි",
    statusOffline: "නොබැඳි · දේශීය පෝලිම් මාදිලිය",
    outboxLabel: "පිටතට යන පණිවිඩ",
    outboxAllDelivered: "සියලු සිදුවීම් බෙදා හරින ලදී",
    outboxPending: "පොරොත්තුවේ",
    aiEngineLabel: "කෘතිම බුද්ධි එන්ජිම",
    aiGeminiLive: "Google Gemini 3.5 Flash (සජීවී)",
    aiStandard: "සම්මත නීති එන්ජිම",
    aiUnavailable: "ලබාගත නොහැක (නොබැඳි)",

    // Common Actions & Filters
    refresh: "යාවත්කාලීන කරන්න",
    add: "එක් කරන්න",
    search: "සොයන්න...",
    save: "සුරකින්න",
    cancel: "අවලංගු කරන්න",
    delete: "මකන්න",
    edit: "සංස්කරණය",
    status: "තත්ත්වය",
    actions: "ක්‍රියාමාර්ග",
    loading: "පූරණය වෙමින්...",
    noData: "දත්ත හමු නොවීය",
    close: "වසන්න",
    all: "සියල්ල",
    scoreLabel: "ලකුණු",
    statusLabel: "තත්ත්වය",

    // Crises & Triage Dashboard
    subtabTriage: "සහන ඉල්ලීම් වර්ගීකරණය",
    subtabCrises: "සක්‍රීය ආපදා",
    kpiTotalRequests: "සමස්ත වර්ගීකරණ ඉල්ලීම්",
    kpiTotalRequestsDesc: "ලැබෙන ක්ෂේත්‍ර ඇමතුම් සහ පුරවැසි වාර්තා",
    kpiImmediateUrgency: "ක්ෂණික හදිසි අවස්ථා",
    kpiImmediateUrgencyDesc: "ඉහළ අවදානම් සහිත ජීවිත ආරක්ෂණ ඉල්ලීම්",
    kpiDuplicateWarnings: "AI අනුපිටපත් අනතුරු ඇඟවීම්",
    kpiDuplicateWarningsDesc: "AI මගින් හඳුනාගත් අසල සිදුවීම්",
    urgencyLabel: "හදිසිභාවය:",
    urgencyImmediate: "ක්ෂණික",
    urgencyHigh: "ඉහළ",
    urgencyMedium: "මධ්‍යම",
    urgencyLow: "අඩු",
    logAssistanceRequest: "සහන ඉල්ලීමක් ලියාපදිංචි කරන්න",
    aiTriageActive: "AI වර්ගීකරණය සක්‍රීයයි",
    aiDuplicateOf: "AI අනුපිටපතකි:",
    dispatchResponders: "ප්‍රතිචාරකයන් යොමු කරන්න",
    markResolved: "විසඳූ බව සලකුණු කරන්න",

    // Statuses
    statusPending: "පොරොත්තුවේ",
    statusTriageReview: "සමාලෝචනයේ",
    statusDispatched: "යොමු කරන ලදී",
    statusResolved: "විසඳන ලදී",
    statusAvailable: "ලබාගත හැක",
    statusLowStock: "අඩු තොග",
    statusInactive: "අක්‍රීයයි",

    // Categories
    catEvacuation: "ඉවත් කිරීම්",
    catMedical: "වෛද්‍ය ආධාර",
    catRescue: "ගලවා ගැනීම්",
    catFood: "ආහාර",
    catFoodWater: "ආහාර සහ පානීය ජලය",
    catSearchRescue: "සෙවීම් සහ ගලවා ගැනීම්",
    catShelter: "නවාතැන්",
    catWater: "පානීය ජලය",
    catOther: "වෙනත්",

    // Crises Extra
    viewTickets: "ඉල්ලීම් බලන්න",
    activeTickets: "සක්‍රීය ඉල්ලීම්",
    started: "ආරම්භ කළ දිනය:",
    noMatchingRequests: "තෝරාගත් පෙරහනට ගැලපෙන සහන ඉල්ලීම් නොමැත.",

    // Modal
    stepIncidentDetails: "සිදුවීම් විස්තර",
    stepReviewPrioritize: "සමාලෝචනය සහ ප්‍රමුඛතාවය",
    step1Title: "ක්ෂේත්‍ර සහන ඉල්ලීමක් සටහන් කරන්න",
    step2Title: "ඉල්ලීම් දත්ත තහවුරු කරන්න",
    labelCategory: "සහාය කාණ්ඩය *",
    labelUrgency: "හදිසිභාවය මට්ටම *",
    labelTargetCrisis: "අදාළ ආපදා සිදුවීම *",
    labelDescription: "ක්ෂේත්‍ර තත්ත්ව විස්තරය *",
    labelLatitude: "අක්ෂාංශ (Latitude)",
    labelLongitude: "දේශාංශ (Longitude)",
    descPlaceholder: "අවශ්‍ය සහාය, පුද්ගල ගණන, ජල මට්ටම් ආදිය විස්තර කරන්න...",
    btnContinueReview: "සමාලෝචනයට යන්න",
    btnBackEdit: "සංස්කරණයට ආපසු",
    btnSubmitRequest: "සහන ඉල්ලීම ඉදිරිපත් කරන්න",
    modalAiNote: "මෙම ඉල්ලීම සජීවී පෝලිමට ඇතුළත් වී AI ආසන්නතා පරීක්ෂාව සක්‍රීය කරනු ඇත.",

    // Organisations Extra
    btnRegisterAgency: "නියෝජිතායතනයක් ලියාපදිංචි කරන්න",
    agencyTypeLabel: "වර්ගය:",
    tableColAgencyName: "නියෝජිතායතනයේ නම",
    tableColType: "වර්ගය",
    tableColContact: "සබඳතා",
    tableColAddress: "ලිපිනය",
    tableColStatus: "තත්ත්වය",
    orgTypeGov: "රාජ්‍ය ආයතන",
    orgTypeNgo: "රාජ්‍ය නොවන සංවිධාන (NGO)",
    orgTypeUN: "එක්සත් ජාතීන්ගේ සංවිධානය (UN)",
    orgTypePrivate: "පෞද්ගලික අංශය",
    orgTypeCommunity: "ප්‍රජා කණ්ඩායම්",
    orgPartner: "හවුල්කරු",
    activePartner: "සක්‍රීය හවුල්කරු",
    directoryView: "නාමාවලි දැක්ම",
    readOnlyAccess: "කියවීමට පමණක් අවසර ඇත",
    canRegisterAccredit: "හවුල්කරුවන් ලියාපදිංචි කිරීමට සහ අනුමත කිරීමට හැකිය",
    fullAccess: "පූර්ණ ප්‍රවේශය",

    // Volunteers Extra
    btnRegisterDonor: "දායකයකු ලියාපදිංචි කරන්න",
    btnLaunchCampaign: "ව්‍යාපාරයක් අරඹන්න",
    btnRecordDonation: "පරිත්‍යාගයක් සටහන් කරන්න",
    btnRegisterVolunteer: "ස්වේච්ඡා සේවකයකු ලියාපදිංචි කරන්න",
    activeReliefAppeals: "සක්‍රීය සහන ආධාර ව්‍යාපාර",
    ongoingHumanitarianAppeals: "ක්‍රියාත්මක මානුෂීය ඉල්ලීම්",
    directPublicAid: "මහජන සහ හවුල්කාර ආධාර",
    highValueContribs: "ඉහළ වටිනාකම් සහිත පරිත්‍යාග (රු. 100,000 ට වැඩි)",
    volunteerRosterTable: "හදිසි ක්ෂේත්‍ර ප්‍රතිචාරක නාමාවලිය",

    // Citizen Portal Extra
    subtabAlerts: "මහජන අනතුරු ඇඟවීම්",
    subtabHousehold: "මගේ නිවස සහ පවුල",
    subtabFeedback: "ප්‍රතිචාර සහ තත්ත්වය",
    broadcastAlert: "අනතුරු ඇඟවීමක් නිකුත් කරන්න",
    severityLabel: "බරපතලකම:",
    sevCritical: "අතිශය බරපතල",
    sevWarning: "අනතුරු ඇඟවීම",
    sevAdvisory: "උපදේශන",
    noAlertsMatch: "තෝරාගත් පෙරහනට අදාළ සක්‍රීය අනතුරු ඇඟවීම් නොමැත.",
    expiresLabel: "කල් ඉකුත් වීම:",
    untilFurtherNotice: "නැවත දැනුම් දෙන තුරු",
    dmcOperations: "ආපදා කළමනාකරණ මධ්‍යස්ථාන මෙහෙයුම්",
    householdTitle: "අවදානමට ලක්විය හැකි පවුල් පැතිකඩ",
    householdSubtitle: "ආපදා අවස්ථාවලදී ප්‍රමුඛතා ගලවා ගැනීමේ සේවා ලබා ගැනීමට පවුලේ තොරතුරු ලියාපදිංචි කරන්න.",
    feedbackTitle: "පුරවැසි සහන ප්‍රතිපෝෂණ",
    feedbackSubtitle: "ක්ෂේත්‍ර ප්‍රතිචාර ශ්‍රේණිගත කිරීම් සහ සහන බෙදාහැරීමේ ගැටලු සෘජුවම වාර්තා කරන්න.",

    // Shelters Extra
    allShelters: "සියලු නවාතැන්",
    accessibleOnly: "ප්‍රවේශ පහසුකම් සහිත පමණි",
    availableSpace: "ඉඩකඩ පවතින ස්ථාන",
    searchSheltersPlaceholder: "නවාතැන් හෝ ස්ථාන සොයන්න...",
    retryConnection: "නැවත උත්සාහ කරන්න",
    loadingShelters: "ලියාපදිංචි නවාතැන් පූරණය වෙමින්...",
    noSheltersTitle: "පෙරහනට ගැළපෙන නවාතැන් හමු නොවීය",
    noSheltersSearch: "සොයන ලද නවාතැන් හමු නොවීය. කරුණාකර පෙරහන ඉවත් කර බලන්න.",
    noSheltersDesc: "මෙම කලාපය තුළ ලියාපදිංචි කළ හදිසි නවාතැන් මධ්‍යස්ථාන නොමැත.",
    badgeAccessible: "ප්‍රවේශ පහසුකම් සහිතයි",
    badgeStandard: "සාමාන්‍ය",
    evacueeLoad: "නවාතැන් බරපතලකම",
    beds: "ඇඳන්",
    percentFull: "% පිරී ඇත",
    fullCapacity: "සම්පූර්ණයෙන්ම පිරී ඇත",
    available: "ඇබෑර්තු ඇත",
    decommissionShelter: "නවාතැන ඉවත් කරන්න",
    stepHavenLocation: "නවාතැනේ තොරතුරු සහ ස්ථානය",
    stepReviewVerification: "සමාලෝචනය සහ තහවුරු කිරීම",
    updateShelterDetails: "නවාතැන් විස්තර යාවත්කාලීන කරන්න",
    registerEmergencyHaven: "හදිසි නවාතැනක් ලියාපදිංචි කරන්න",

    // Volunteers Extra
    errServerUnreachable: "නවතම වාර්තා පූරණය කළ නොහැකි විය. සේවාදායකය අක්‍රීයව පවතී.",
    tryAgain: "නැවත උත්සාහ කරන්න",
    noAppealsYet: "සක්‍රීය ආධාර ඉල්ලීම් මෙතෙක් ලියාපදිංචි කර නොමැත. ඉහත \"ව්‍යාපාරයක් අරඹන්න\" බොත්තම භාවිත කරන්න.",
    donationForensicLedger: "පරිත්‍යාග නිරීක්ෂණ ලෙජරය",
    amlThresholdCheck: "ස්වයංක්‍රීය AML පරීක්ෂාව (රු. 100,000 හෝ ඊට වැඩි)",
    noDonationsYet: "පරිත්‍යාග කිසිවක් සටහන් කර නොමැත.",
    records: "වාර්තා",
    total: "සමස්ත",
    appealTitle: "ආධාර ව්‍යාපාරයේ නම",
    targetFunding: "ඉලක්කගත අරමුදල",
    startDate: "ආරම්භ කළ දිනය",
    date: "දිනය",
    type: "වර්ගය",
    amount: "මුදල (රුපියල්)",
    memo: "විස්තරය",
    complianceState: "අනුකූලතා තත්ත්වය",
    amlReviewBadge: "AML සමාලෝචනය (≥ 100k)",
    verifiedBadge: "තහවුරු කරන ලදී",
    flagBtn: "සලකුණු කරන්න",

    // Inventory Extra
    lowStockWarning: "අඩු තොග අනතුරු ඇඟවීම",
    inventoryTableSubtitle: "සක්‍රීය හදිසි ආධාර තොග කළමනාකරණය සහ ක්ෂේත්‍ර බෙදාහැරීම",
    colResourceName: "සම්පතේ නම",
    colCategory: "කාණ්ඩය",
    colAvailableStock: "ලබාගත හැකි තොග",
    colMinThreshold: "අවම සීමාව",
    btnStockIn: "තොග ඇතුළත් කරන්න",
    btnDispatch: "බෙදාහරින්න",
    btnHistory: "ඉතිහාසය",
    btnAlternatives: "විකල්ප",

    // Access Control Notices
    accessSignedInAs: "ඔබ පිවිස ඇත්තේ",
    accessNotSignedIn: "ඔබ තවම ගිණුමකට පිවිසී නැත",
    accessRequiredRoles: "අවසර ලත් කාර්යභාරයන්",
    accessSignInBtn: "අවසර ලත් ගිණුමකින් පිවිසෙන්න",
    accessInventorySignInTitle: "හදිසි සම්පත් තොග බැලීමට පිවිසීම අවශ්‍යයි",
    accessInventorySignInDesc: "ගබඩා තොග වාර්තා සහ බෙදාහැරීම් පාලනය අවසර ලත් සහන සේවා නිලධාරීන් සඳහා පමණක් සීමා වේ. කරුණාකර අවසර ලත් ගිණුමකින් පිවිසෙන්න.",
    accessInventoryRestrictedTitle: "සීමිත ප්‍රවේශය — සහන මෙහෙයුම් නිලධාරීන්ට පමණි",
    accessInventoryRestrictedDesc: "හදිසි ගබඩා තොග කළමනාකරණය අනුමත සහන සම්බන්ධීකාරකවරුන් සහ සැපයුම් නිලධාරීන් සඳහා පමණක් සීමා වේ. හදිසි ආධාර අවශ්‍ය නම් කරුණාකර 'ආපදා සහ ඉල්ලීම්' හෝ 'පුරවැසි ද්වාරය' භාවිත කරන්න.",
    accessLedgerRestrictedTitle: "පරිත්‍යාග නිරීක්ෂණ ලෙජරය සීමිතයි",
    accessLedgerRestrictedDesc: "දායකයින්ගේ පෞද්ගලිකත්වය සහ AML නිරීක්ෂණය ආරක්ෂා කිරීම සඳහා පරිත්‍යාග වාර්තා අවසර ලත් මූල්‍ය සම්බන්ධීකාරකවරුන් සඳහා පමණක් සීමා වේ.",
    accessRosterRestrictedTitle: "ස්වේච්ඡා නාමාවලිය ක්ෂේත්‍ර සම්බන්ධීකාරකවරුන්ට පමණි",
    accessRosterRestrictedDesc: "හදිසි ක්ෂේත්‍ර ප්‍රතිචාරක නාමාවලියෙහි පෞද්ගලික දුරකථන අංක සහ GPS ඛණ්ඩාංක අඩංගු බැවින් එය අවසර ලත් නිලධාරීන් සඳහා පමණක් සීමා වේ.",
    accessRestrictedValue: "සීමිතයි",

    // Shelters Dashboard
    kpiTotalShelters: "මුළු නවාතැන් මධ්‍යස්ථාන",
    kpiTotalSheltersDesc: "ලියාපදිංචි ආරක්ෂිත ස්ථාන",
    kpiTotalHavenCapacity: "සමස්ත නවාතැන් ධාරිතාව",
    kpiTotalHavenCapacityDesc: "උපරිම ඇඳන් ධාරිතාව",
    kpiActiveOccupancy: "සක්‍රීය නවාතැන් ගැනීම්",
    kpiOccupancyLoad: "පිරී ඇත",
    registerHaven: "නවාතැනක් ලියාපදිංචි කරන්න",

    // Inventory Dashboard
    kpiActiveResources: "සක්‍රීය සම්පත් වර්ග",
    kpiActiveResourcesDesc: "ලියාපදිංචි හදිසි ආධාර වර්ග",
    kpiAvailableUnits: "ලබාගත හැකි තොග ඒකක",
    kpiAvailableUnitsDesc: "බෙදාහැරීමට සූදානම් සමස්ත තොග",
    kpiLowStockAlerts: "අඩු තොග අනතුරු ඇඟවීම්",
    kpiLowStockAlertsDesc: "අවම සීමාවට ආසන්න අයිතම",
    addResource: "සම්පතක් එක් කරන්න",
    inventoryTableTitle: "සම්පත් සහ ගබඩා තොග",

    // Organisations Dashboard
    kpiTotalAgencies: "සමස්ත නියෝජිතායතන",
    kpiTotalAgenciesDesc: "නාමාවලියෙහි ලියාපදිංචි හවුල්කරුවන්",
    kpiOperationalDeployments: "ක්‍රියාත්මක ක්ෂේත්‍ර කණ්ඩායම්",
    kpiOperationalDeploymentsDesc: "ආපදා කලාප තුළ ක්‍රියාත්මක වේ",
    kpiAccessLevel: "ප්‍රවේශ මට්ටම",
    registerOrganisation: "සංවිධානයක් ලියාපදිංචි කරන්න",

    // Volunteers & Donors
    subtabDonations: "පරිත්‍යාග සහ අරමුදල්",
    subtabVolunteers: "ස්වේච්ඡා නාමාවලිය",
    kpiActiveAppeals: "සක්‍රීය ආධාර ඉල්ලීම්",
    kpiCapitalRaised: "එකතු වූ මුදල (රුපියල්)",
    kpiAmlFlagged: "සැකකටයුතු ගනුදෙනු (AML)",
    kpiTotalVolunteers: "මුළු ස්වේච්ඡා සේවකයන්",
    kpiVerifiedResponders: "තහවුරු කළ ප්‍රතිචාරකයන්",
    kpiDispatchedOps: "ක්ෂේත්‍රයට යොමු කළ මෙහෙයුම්",

    // Auth Modal
    authSignInTitle: "Saven වෙත පිවිසෙන්න",
    authRegisterTitle: "නව ගිණුමක් ලියාපදිංචි කරන්න",
    authEmail: "විද්‍යුත් තැපෑල (Email)",
    authPassword: "මුරපදය (Password)",
    authFirstName: "මුල් නම",
    authLastName: "වාසගම",
    authPhone: "දුරකථන අංකය (විකල්ප)",
    authRole: "ගිණුමේ කාර්යභාරය",
    authCitizenRole: "පුරවැසියා (ආපදාවට පත් ජනතාව)",
    authVolunteerRole: "ස්වේච්ඡා සේවකයා (ක්ෂේත්‍ර සහායක)",
    authSubmitLogin: "පිවිසෙන්න",
    authSubmitRegister: "ලියාපදිංචිය සම්පූර්ණ කරන්න",
    authNoAccount: "ගිණුමක් නොමැතිද?",
    authHaveAccount: "දැනටමත් ගිණුමක් තිබේද?",
    authRegisterLink: "මෙහි ලියාපදිංචි වන්න",
    authLoginLink: "මෙහි පිවිසෙන්න",

    // Dashboard Titles & Subtitles
    orgTitle: "සහන සේවා සංවිධාන සහ නියෝජිතායතන",
    orgSubtitle: "පිළිගත් ආපදා කළමනාකරණ ආයතන, එක්සත් ජාතීන්ගේ සහන හවුල්කරුවන් සහ රාජ්‍ය නොවන සංවිධාන.",
    crisesTitle: "හදිසි ආපදා මෙහෙයුම් සහ වර්ගීකරණය",
    crisesSubtitle: "තථ්‍ය කාලීන ගලවා ගැනීමේ ඉල්ලීම්, AI අනුපිටපත් හඳුනාගැනීම සහ ප්‍රතිචාරකයන් යොමු කිරීම.",
    sheltersTitle: "හදිසි ආරක්ෂිත මධ්‍යස්ථාන",
    sheltersSubtitle: "ආපදා සහන කඳවුරු, ඉවත් කිරීමේ ධාරිතාවන් සහ සජීවී නවාතැන් තොරතුරු.",
    inventoryTitle: "හදිසි ආපදා සම්පත් සහ ගබඩා තොග",
    inventorySubtitle: "තථ්‍ය කාලීන හදිසි ආධාර සංචිත, ගබඩා තොග මට්ටම් සහ ක්ෂේත්‍ර බෙදාහැරීම්.",
    citizenTitle: "පුරවැසි හදිසි ආපදා ද්වාරය",
    citizenSubtitle: "තථ්‍ය කාලීන ආපදා විකාශන, පීඩාවට පත් පවුල් පැතිකඩ සහ ප්‍රතිචාරක ප්‍රතිපෝෂණ.",
    volunteersTitle: "ස්වේච්ඡා සේවකයන් සහ ආධාර ව්‍යාපාර",
    volunteersSubtitle: "ආපදා සහන අරමුදල්, පරිත්‍යාග ලෙජර සහ හදිසි ස්වේච්ඡා සම්බන්ධීකරණය."
  },

  ta: {
    // Navbar & Global Brand
    brandTitle: "Saven",
    brandSubtitle: "மனிதாபிமான பேரழிவு மேலாண்மை தளம்",
    groupBadge: "குழு 37",
    logIn: "உள்நுழையவும்",
    logOut: "வெளியேறவும்",
    lightMode: "வெளிச்ச பயன்முறை",
    darkMode: "இருண்ட பயன்முறை",

    // Navigation Tabs
    tabOrganisations: "நிவாரண அமைப்புகள்",
    tabCrises: "பேரழிவுகள் & கோரிக்கைகள்",
    tabShelters: "தங்குமிடங்கள்",
    tabResources: "அவசர கையிருப்பு",
    tabCitizens: "குடிமக்கள் போர்டல்",
    tabVolunteers: "தன்னார்வலர்கள் & நன்கொடைகள்",

    // Status Strip
    statusOnline: "அமைப்பு நேரலையில் உள்ளது",
    statusOffline: "ஆஃப்லைன் · உள்ளூர் வரிசை முறை",
    outboxLabel: "வெளிச்செல்லும் பெட்டி",
    outboxAllDelivered: "அனைத்து நிகழ்வுகளும் வழங்கப்பட்டன",
    outboxPending: "நிலுவையில் உள்ளது",
    aiEngineLabel: "செயற்கை நுண்ணறிவு இயந்திரம்",
    aiGeminiLive: "Google Gemini 3.5 Flash (நேரலை)",
    aiStandard: "நிலையான விதி இயந்திரம்",
    aiUnavailable: "கிடைக்கவில்லை (ஆஃப்லைன்)",

    // Common Actions & Filters
    refresh: "புதுப்பிக்கவும்",
    add: "சேர்க்கவும்",
    search: "தேடவும்...",
    save: "சேமிக்கவும்",
    cancel: "ரத்து செய்",
    delete: "நீக்கவும்",
    edit: "திருத்தவும்",
    status: "நிலை",
    actions: "செயல்கள்",
    loading: "ஏற்றுகிறது...",
    noData: "தரவு எதுவும் இல்லை",
    close: "மூடு",
    all: "அனைத்தும்",
    scoreLabel: "மதிப்பெண்",
    statusLabel: "நிலை",

    // Crises & Triage Dashboard
    subtabTriage: "உதவி முன்னுரிமைப்படுத்தல்",
    subtabCrises: "செயலில் உள்ள பேரழிவுகள்",
    kpiTotalRequests: "மொத்த முன்னுரிமை கோரிக்கைகள்",
    kpiTotalRequestsDesc: "உள்வரும் கள அழைப்புகள் & குடிமக்கள் அறிக்கைகள்",
    kpiImmediateUrgency: "உடனடி அவசரம்",
    kpiImmediateUrgencyDesc: "உயிர்பாதுகாப்பு அவசர கோரிக்கைகள்",
    kpiDuplicateWarnings: "AI நகல் எச்சரிக்கைகள்",
    kpiDuplicateWarningsDesc: "AI தர்க்கத்தால் குறிக்கப்பட்ட அருகிலுள்ள சம்பவங்கள்",
    urgencyLabel: "அவசரம்:",
    urgencyImmediate: "உடனடி",
    urgencyHigh: "அதிக",
    urgencyMedium: "நடுத்தர",
    urgencyLow: "குறைந்த",
    logAssistanceRequest: "உதவி கோரிக்கையை பதிவு செய்யவும்",
    aiTriageActive: "AI வகைப்படுத்தல் செயலில் உள்ளது",
    aiDuplicateOf: "AI நகல் குறிப்பு:",
    dispatchResponders: "பதிலளிப்பாளர்களை அனுப்பவும்",
    markResolved: "தீர்க்கப்பட்டதாகக் குறிக்கவும்",

    // Statuses
    statusPending: "நிலுவையில்",
    statusTriageReview: "மதிப்பாய்வில்",
    statusDispatched: "அனுப்பப்பட்டது",
    statusResolved: "தீர்க்கப்பட்டது",
    statusAvailable: "கிடைக்கக்கூடியது",
    statusLowStock: "குறைந்த இருப்பு",
    statusInactive: "செயலற்றது",

    // Categories
    catEvacuation: "வெளியேற்றம்",
    catMedical: "மருத்துவ உதவி",
    catRescue: "மீட்பு",
    catFood: "உணவு",
    catFoodWater: "உணவு மற்றும் நீர்",
    catSearchRescue: "தேடல் மற்றும் மீட்பு",
    catShelter: "தங்குமிடம்",
    catWater: "குடிநீர்",
    catOther: "மற்றவை",

    // Crises Extra
    viewTickets: "கோரிக்கைகளைக் காண்க",
    activeTickets: "செயலில் உள்ள கோரிக்கைகள்",
    started: "தொடங்கியது:",
    noMatchingRequests: "வடிகட்டிக்கு பொருந்தும் கோரிக்கைகள் இல்லை.",

    // Modal
    stepIncidentDetails: "சம்பவ விவரங்கள்",
    stepReviewPrioritize: "மதிப்பாய்வு மற்றும் முன்னுரிமை",
    step1Title: "கள உதவி கோரிக்கையைப் பதிவுசெய்க",
    step2Title: "கோரிக்கை தரவை சரிபார்க்கவும்",
    labelCategory: "உதவி வகை *",
    labelUrgency: "அவசர நிலை *",
    labelTargetCrisis: "இலக்கு பேரழிவு நிகழ்வு *",
    labelDescription: "கள சூழ்நிலை விளக்கம் *",
    labelLatitude: "அட்சரேகை (Latitude)",
    labelLongitude: "தீர்க்கரேகை (Longitude)",
    descPlaceholder: "தேவையான உதவி, நபர்களின் எண்ணிக்கை, வெள்ள நீர் மட்டங்களை விவரிக்கவும்...",
    btnContinueReview: "மதிப்பாய்வுக்கு தொடரவும்",
    btnBackEdit: "திருத்துவதற்கு பின்செல்க",
    btnSubmitRequest: "உதவி கோரிக்கையை சமர்ப்பிக்கவும்",
    modalAiNote: "இந்த கோரிக்கை நேரலை வரிசையில் நுழைந்து AI அருகாமை சோதனைகளைத் தூண்டும்.",

    // Organisations Extra
    btnRegisterAgency: "முகமையைப் பதிவுசெய்க",
    agencyTypeLabel: "வகை:",
    tableColAgencyName: "முகமையின் பெயர்",
    tableColType: "வகை",
    tableColContact: "தொடர்பு",
    tableColAddress: "முகவரி",
    tableColStatus: "நிலை",
    orgTypeGov: "அரசு நிறுவனம்",
    orgTypeNgo: "அரசு சாரா அமைப்பு (NGO)",
    orgTypeUN: "ஐக்கிய நாடுகள் சபை (UN)",
    orgTypePrivate: "தனியார் துறை",
    orgTypeCommunity: "சமூக குழு",
    orgPartner: "கூட்டாளர்",
    activePartner: "செயலில் உள்ள கூட்டாளர்",
    directoryView: "கோப்பக பார்வை",
    readOnlyAccess: "படிக்க மட்டுமே அனுமதி",
    canRegisterAccredit: "கூட்டாளர்களை பதிவு செய்ய முடியும்",
    fullAccess: "முழு அணுகல்",

    // Volunteers Extra
    btnRegisterDonor: "நன்கொடையாளரை பதிவுசெய்க",
    btnLaunchCampaign: "பிரச்சாரத்தைத் தொடங்கு",
    btnRecordDonation: "நன்கொடையைப் பதிவுசெய்க",
    btnRegisterVolunteer: "தன்னார்வலரைப் பதிவுசெய்க",
    activeReliefAppeals: "செயலில் உள்ள நிவாரண பிரச்சாரங்கள்",
    ongoingHumanitarianAppeals: "நடப்பு மனிதாபிமான முறையீடுகள்",
    directPublicAid: "நேரடி பொது & கூட்டாளர் உதவி",
    highValueContribs: "உயர் மதிப்பு பங்களிப்புகள் (≥ LKR 100,000)",
    volunteerRosterTable: "அவசர கள பதிலளிப்பாளர் பட்டியல்",

    // Citizen Portal Extra
    subtabAlerts: "பொது எச்சரிக்கைகள்",
    subtabHousehold: "என் குடும்பம்",
    subtabFeedback: "கருத்து மற்றும் நிலை",
    broadcastAlert: "எச்சரிக்கையை ஒளிபரப்பு",
    severityLabel: "தீவிரம்:",
    sevCritical: "மிக தீவிரமானது",
    sevWarning: "எச்சரிக்கை",
    sevAdvisory: "ஆலோசனை",
    noAlertsMatch: "வடிகட்டிக்கு பொருந்தும் எச்சரிக்கைகள் இல்லை.",
    expiresLabel: "காலாவதி:",
    untilFurtherNotice: "மறு அறிவிப்பு வரும் வரை",
    dmcOperations: "அனர்த்த முகாமைத்துவ அவசர செயல்பாடுகள்",
    householdTitle: "பாதிக்கப்படக்கூடிய குடும்ப சுயவிவரம்",
    householdSubtitle: "பேரழிவுகளின் போது முன்னுரிமை மீட்பு சேவைகளைப் பெற உங்கள் குடும்ப விவரங்களை பதிவு செய்யவும்.",
    feedbackTitle: "குடிமக்கள் நிவாரண கருத்துகள்",
    feedbackSubtitle: "கள மறுமொழி மதிப்பீடுகள் மற்றும் நிவாரண விநியோக சிக்கல்களை நேரடியாக புகாரளிக்கவும்.",

    // Shelters Extra
    allShelters: "அனைத்து தங்குமிடங்கள்",
    accessibleOnly: "அணுகக்கூடியவை மட்டும்",
    availableSpace: "இடவசதி உள்ளவை",
    searchSheltersPlaceholder: "தங்குமிடங்கள் அல்லது இடங்களைத் தேடுங்கள்...",
    retryConnection: "மீண்டும் முயற்சிக்கவும்",
    loadingShelters: "பதிவு செய்யப்பட்ட தங்குமிடங்கள் ஏற்றப்படுகின்றன...",
    noSheltersTitle: "நிபந்தனைகளுக்கு பொருந்தும் தங்குமிடங்கள் இல்லை",
    noSheltersSearch: "உங்கள் தேடலுக்கு பொருந்தவில்லை. வடிப்பானை அழிக்கவும்.",
    noSheltersDesc: "இந்த பகுதியில் அவசர தங்குமிடங்கள் பதிவு செய்யப்படவில்லை.",
    badgeAccessible: "அணுகக்கூடியது",
    badgeStandard: "நிலையானது",
    evacueeLoad: "தங்குமிடம் சுமை",
    beds: "படுக்கைகள்",
    percentFull: "% நிரம்பியுள்ளது",
    fullCapacity: "முழு கொள்ளளவு",
    available: "கிடைக்கக்கூடியது",
    decommissionShelter: "முகாமை நீக்கு",
    stepHavenLocation: "அடையாளம் மற்றும் இருப்பிடம்",
    stepReviewVerification: "மதிப்பாய்வு மற்றும் சரிபார்ப்பு",
    updateShelterDetails: "விவரங்களை புதுப்பிக்கவும்",
    registerEmergencyHaven: "அவசர முகாமை பதிவு செய்யவும்",

    // Volunteers Extra
    errServerUnreachable: "பதிவுகளை ஏற்ற முடியவில்லை. சேவையகம் ஆஃப்லைனில் இருக்கலாம்.",
    tryAgain: "மீண்டும் முயற்சிக்கவும்",
    noAppealsYet: "செயலில் உள்ள முறையீடுகள் இல்லை. மேலே உள்ள பொத்தானைப் பயன்படுத்தவும்.",
    donationForensicLedger: "நன்கொடை தடயவியல் லெட்ஜர்",
    amlThresholdCheck: "தானியங்கி AML சோதனை (≥ ரூ. 100,000)",
    noDonationsYet: "நன்கொடைகள் எதுவும் பதிவு செய்யப்படவில்லை.",
    records: "பதிவுகள்",
    total: "மொத்தம்",
    appealTitle: "முறையீட்டு தலைப்பு",
    targetFunding: "இலக்கு நிதி",
    startDate: "தொடக்க தேதி",
    date: "தேதி",
    type: "வகை",
    amount: "தொகை (ரூ.)",
    memo: "குறிப்பு",
    complianceState: "இணக்க நிலை",
    amlReviewBadge: "AML ஆய்வு (≥ 100k)",
    verifiedBadge: "சரிபார்க்கப்பட்டது",
    flagBtn: "கொடியிடு",

    // Inventory Extra
    lowStockWarning: "குறைந்த இருப்பு எச்சரிக்கை",
    inventoryTableSubtitle: "செயலில் உள்ள பொருட்களை நிர்வகிக்கவும் விநியோகிக்கவும்",
    colResourceName: "வளத்தின் பெயர்",
    colCategory: "வகை",
    colAvailableStock: "கிடைக்கும் இருப்பு",
    colMinThreshold: "குறைந்தபட்ச வரம்பு",
    btnStockIn: "இருப்பு சேர்க்க",
    btnDispatch: "அனுப்பவும்",
    btnHistory: "வரலாறு",
    btnAlternatives: "மாற்றுகள்",

    // Access Control Notices
    accessSignedInAs: "நீங்கள் உள்நுழைந்துள்ள கணக்கு:",
    accessNotSignedIn: "நீங்கள் தற்போது உள்நுழையவில்லை",
    accessRequiredRoles: "அங்கீகரிக்கப்பட்ட பங்குகள்",
    accessSignInBtn: "அங்கீகரிக்கப்பட்ட கணக்கில் உள்நுழைக",
    accessInventorySignInTitle: "அவசர கையிருப்பைக் காண உள்நுழைவு தேவை",
    accessInventorySignInDesc: "கிடங்கு கையிருப்பு பதிவுகள் மற்றும் விநியோகக் கட்டுப்பாடுகள் அங்கீகரிக்கப்பட்ட நிவாரணப் பணியாளர்களுக்கு மட்டுமே ஒதுக்கப்பட்டுள்ளன.",
    accessInventoryRestrictedTitle: "கட்டுப்படுத்தப்பட்ட அணுகல் — நிவாரணப் பணியாளர்களுக்கு மட்டும்",
    accessInventoryRestrictedDesc: "அவசர கிடங்கு கையிருப்பு மேலாண்மை அங்கீகரிக்கப்பட்ட ஒருங்கிணைப்பாளர்களுக்கு மட்டுமே. அவசர உதவிக்கு 'பேரழிவுகள் & கோரிக்கைகள்' அல்லது 'குடிமக்கள் போர்டல்' பகுதியைப் பயன்படுத்தவும்.",
    accessLedgerRestrictedTitle: "நன்கொடை லெட்ஜர் அணுகல் கட்டுப்படுத்தப்பட்டுள்ளது",
    accessLedgerRestrictedDesc: "நன்கொடையாளர் தனியுரிமை மற்றும் AML கண்காணிப்பைப் பாதுகாக்க, நன்கொடை பதிவுகள் அங்கீகரிக்கப்பட்ட நிதி ஒருங்கிணைப்பாளர்களுக்கு மட்டுமே அணுகக்கூடியவை.",
    accessRosterRestrictedTitle: "தன்னார்வலர் பட்டியல் ஒருங்கிணைப்பாளர்களுக்கு மட்டும்",
    accessRosterRestrictedDesc: "தன்னார்வலர் பட்டியலில் தனிப்பட்ட தொலைபேசி எண்கள் மற்றும் GPS இருப்பிடங்கள் உள்ளதால், அங்கீகரிக்கப்பட்ட பணியாளர்களுக்கு மட்டுமே அணுகல் அனுமதிக்கப்படுகிறது.",
    accessRestrictedValue: "கட்டுப்படுத்தப்பட்டது",

    // Shelters Dashboard
    kpiTotalShelters: "மொத்த தங்குமிடங்கள்",
    kpiTotalSheltersDesc: "அங்கீகரிக்கப்பட்ட பாதுகாப்பு முகாம்கள்",
    kpiTotalHavenCapacity: "மொத்த தங்குமிட கொள்ளளவு",
    kpiTotalHavenCapacityDesc: "அங்கீகரிக்கப்பட்ட படுக்கைகள்",
    kpiActiveOccupancy: "செயலில் உள்ள ஆக்கிரமிப்பு",
    kpiOccupancyLoad: "நிரம்பியுள்ளது",
    registerHaven: "முகாமை பதிவு செய்யவும்",

    // Inventory Dashboard
    kpiActiveResources: "செயலில் உள்ள வளங்கள்",
    kpiActiveResourcesDesc: "பதிவு செய்யப்பட்ட அவசர பொருட்கள்",
    kpiAvailableUnits: "கிடைக்கக்கூடிய இருப்பு அலகுகள்",
    kpiAvailableUnitsDesc: "விநியோகத்திற்கு தயார் நிலையில் உள்ளவை",
    kpiLowStockAlerts: "குறைந்த இருப்பு எச்சரிக்கைகள்",
    kpiLowStockAlertsDesc: "குறைந்தபட்ச அளவில் உள்ள பொருட்கள்",
    addResource: "பொருளைச் சேர்க்கவும்",
    inventoryTableTitle: "வளங்கள் மற்றும் கிடங்கு கையிருப்பு",

    // Organisations Dashboard
    kpiTotalAgencies: "மொத்த முகவர் நிலையங்கள்",
    kpiTotalAgenciesDesc: "அங்கீகரிக்கப்பட்ட கூட்டாளர்கள்",
    kpiOperationalDeployments: "கள செயல்பாட்டுக் குழுக்கள்",
    kpiOperationalDeploymentsDesc: "நிவாரணப் பகுதிகளில் செயல்படுகின்றன",
    kpiAccessLevel: "அணுகல் நிலை",
    registerOrganisation: "அமைப்பை பதிவு செய்யவும்",

    // Volunteers & Donors
    subtabDonations: "நன்கொடைகள் மற்றும் நிதி",
    subtabVolunteers: "தன்னார்வலர் பட்டியல்",
    kpiActiveAppeals: "செயலில் உள்ள முறையீடுகள்",
    kpiCapitalRaised: "திரட்டப்பட்ட நிதி (ரூ.)",
    kpiAmlFlagged: "சந்தேகத்திற்குரிய பரிவர்த்தனைகள் (AML)",
    kpiTotalVolunteers: "மொத்த தன்னார்வலர்கள்",
    kpiVerifiedResponders: "சரிபார்க்கப்பட்ட பதிலளிப்பாளர்கள்",
    kpiDispatchedOps: "களத்தில் அனுப்பப்பட்ட பணிகள்",

    // Auth Modal
    authSignInTitle: "Saven இல் உள்நுழையவும்",
    authRegisterTitle: "புதிய கணக்கை பதிவு செய்யவும்",
    authEmail: "மின்னஞ்சல் முகவரி",
    authPassword: "கடவுச்சொல்",
    authFirstName: "முதல் பெயர்",
    authLastName: "கடைசி பெயர்",
    authPhone: "தொலைபேசி எண் (விருப்பமானது)",
    authRole: "கணக்கு பங்கு",
    authCitizenRole: "குடிமகன் (பாதிக்கப்பட்ட மக்கள்)",
    authVolunteerRole: "தன்னார்வலர் (கள பதிலளிப்பவர்)",
    authSubmitLogin: "உள்நுழையவும்",
    authSubmitRegister: "பதிவை முடிக்கவும்",
    authNoAccount: "கணக்கு இல்லையா?",
    authHaveAccount: "ஏற்கனவே கணக்கு உள்ளதா?",
    authRegisterLink: "இங்கே பதிவு செய்யவும்",
    authLoginLink: "இங்கே உள்நுழையவும்",

    // Dashboard Titles & Subtitles
    orgTitle: "நிவாரண அமைப்புகள் மற்றும் முகவர் நிலையங்கள்",
    orgSubtitle: "அங்கீகரிக்கப்பட்ட பேரழிவு மேலாண்மை முகவர் நிலையங்கள், ஐ.நா மனிதாபிமான பங்காளர்கள் மற்றும் அரசு சாரா நிறுவனங்கள்.",
    crisesTitle: "பேரழிவு நடவடிக்கைகள் & முன்னுரிமை வரிசை",
    crisesSubtitle: "நிகழ்நேர மீட்பு கோரிக்கைகள், AI நகல் சரிபார்ப்பு மற்றும் மீட்புக் குழுவை அனுப்புதல்.",
    sheltersTitle: "அவசர பாதுகாப்பு முகாம்கள்",
    sheltersSubtitle: "அங்கீகரிக்கப்பட்ட பாதுகாப்பு முகாம்கள், வெளியேற்ற கொள்ளளவு மற்றும் நேரடி இருப்பு தகவல்.",
    inventoryTitle: "அவசர பொருட்கள் மற்றும் கிடங்கு கையிருப்பு",
    inventorySubtitle: "நிகழ்நேர அவசர நிவாரண பொருட்கள், கிடங்கு இருப்பு நிலைகள் மற்றும் கள விநியோகம்.",
    citizenTitle: "குடிமக்கள் அவசர போர்டல்",
    citizenSubtitle: "நிகழ்நேர பேரழிவு எச்சரிக்கைகள், பாதிக்கப்பட்ட குடும்ப சுயவிவரங்கள் மற்றும் பின்னூட்டம்.",
    volunteersTitle: "தன்னார்வலர்கள் மற்றும் நன்கொடை பிரச்சாரங்கள்",
    volunteersSubtitle: "பேரழிவு நிவாரண நிதி முறையீடுகள், நன்கொடை பதிவேடு மற்றும் அவசர தன்னார்வ ஒருங்கிணைப்பு."
  }
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("crisissync_lang") as Language;
      if (saved && (saved === "en" || saved === "si" || saved === "ta")) {
        return saved;
      }
    }
    return "en";
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    if (typeof window !== "undefined") {
      localStorage.setItem("crisissync_lang", lang);
    }
  };

  const t = (key: string, fallback?: string): string => {
    return translations[language]?.[key] || translations.en[key] || fallback || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
};
