
// 1. Domain Enums matching C# Domain
export const OrganisationType = {
    Government: 0,
    NonGovernmental: 1,
    UnitedNations: 2,
    PrivateSector: 3,
    CommunityGroup: 4,
} as const;

export type OrganisationType =
    (typeof OrganisationType)[keyof typeof OrganisationType];

export const OrganisationTypeLabels: Record<number, string> = {
    [OrganisationType.Government]: "Government Agency",
    [OrganisationType.NonGovernmental]: "Non-Governmental (NGO)",
    [OrganisationType.UnitedNations]: "United Nations (UN)",
    [OrganisationType.PrivateSector]: "Private Sector",
    [OrganisationType.CommunityGroup]: "CommunityGroup",
};

// 2. Auth DTOs
export interface AuthResponse {
    accessToken: string;
    refreshToken: string;
    expiresAtUtc: string;
    userId: string;
    email: string;
    role: string;
}

export interface UserSession {
    userId: string;
    email: string;
    role: string;
    accessToken: string;
}

export interface RegisterData {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phoneNumber?: string;
    role: "Citizen" | "Volunteer";
}

// 3. Organisation DTOs
export interface Organisation {
    id: string;
    name: string;
    type: OrganisationType;
    contactEmail: string;
    contactPhone?: string;
    address?: string;
    isActive: boolean;
    createdAt: string;
}

export interface CreateOrganisationRequest {
    name: string;
    type: OrganisationType;
    contactEmail: string;
    contactPhone?: string;
    address?: string;
}

// 4. Shelter DTOs - Member 3
export interface Shelter {
    id: string;
    name: string;
    address: string;
    capacity: number;
    occupancy: number;
    availableCapacity: number;
    latitude: number;
    longitude: number;
    isAccessible: boolean;
    facilities: string;
}

export interface CreateShelterRequest {
    name: string;
    address: string;
    capacity: number;
    latitude: number;
    longitude: number;
    isAccessible: boolean;
    facilities: string;
}

export interface UpdateShelterRequest {
    name: string;
    address: string;
    capacity: number;
    latitude: number;
    longitude: number;
    isAccessible: boolean;
    facilities: string;
}

// 5. Member 6 - Donor & Campaign DTOs
export interface Donor {
    id: string;
    userId: string;
    name: string;
    type: string;
    email: string;
}

export interface RegisterDonorRequest {
    userId: string;
    name: string;
    type: string;
    email: string;
}

export interface Campaign {
    id: string;
    crisisEventId: string;
    title: string;
    targetAmount: number;
    startDate: string;
    endDate?: string;
    status: string;
}

export interface CreateCampaignRequest {
    crisisEventId: string;
    title: string;
    targetAmount: number;
    startDate: string;
    endDate?: string;
}

export interface Donation {
    id: string;
    donorId: string;
    campaignId: string;
    type: string;
    amount: number;
    description: string;
    isFlagged: boolean;
    donatedAt: string;
}

export interface CreateDonationRequest {
    donorId: string;
    campaignId: string;
    type: string;
    amount: number;
    description: string;
}

// 6. Member 6 - Volunteer & Task DTOs
export interface Volunteer {
    id: string;
    userId: string;
    fullName: string;
    phone: string;
    latitude: number;
    longitude: number;
    isVerified: boolean;
    status: string;
    createdAt: string;
}

export interface RegisterVolunteerRequest {
    userId: string;
    fullName: string;
    phone: string;
    latitude: number;
    longitude: number;
}

export interface VolunteerTask {
    id: string;
    volunteerId: string;
    requestId: string;
    description: string;
    status: string;
    assignedAt: string;
    completedAt?: string;
}


// 6. Member 5 - Citizen Profiles & Public Alerts DTOs
export interface CitizenProfile {
    id: string;
    userId: string;
    householdSize: number;
    preferredLanguage: string;
    phone?: string;
    address?: string;
    accessibilityNeeds?: string;
    latitude?: number;
    longitude?: number;
    createdAt: string;
    updatedAt?: string;
}

export interface CreateCitizenProfileRequest {
    userId: string;
    householdSize: number;
    preferredLanguage: string;
    phone?: string;
    address?: string;
    accessibilityNeeds?: string;
    latitude?: number;
    longitude?: number;
}

export interface PublicAlert {
    id: string;
    crisisEventId: string;
    title: string;
    message: string;
    language: string;
    severity: string; // "Critical" | "Warning" | "Advisory"
    publishedById: string;
    publishedAt: string;
    expiresAt?: string;
}

export interface CreatePublicAlertRequest {
    crisisEventId: string;
    title: string;
    message: string;
    language: string;
    severity: string;
    publishedById: string;
    expiresAt?: string;
}

export interface CitizenFeedback {
    id: string;
    citizenProfileId: string;
    rating: number;
    comments: string;
    createdAt: string;
}

export interface CreateCitizenFeedbackRequest {
    citizenProfileId: string;
    rating: number;
    comments: string;
}

// 7. Member 2 - Crisis Events & Assistance Requests DTOs
export interface CrisisEvent {
    id: string;
    name: string;
    type: string; // "Flood", "Landslide", "Cyclone", "Tsunami"
    severity: string; // "Level 3 - Catastrophic", "Level 2 - Severe", "Level 1 - Moderate"
    location: string;
    startedAt: string;
    status: string; // "Active", "Contained", "Resolved"
    activeRequestsCount: number;
}

export interface AssistanceRequest {
    id: string;
    citizenId: string;
    crisisEventId: string;
    category: string; // "Evacuation", "Medical", "FoodWater", "SearchRescue", "Shelter"
    urgency: string; // "Immediate", "High", "Medium", "Low"
    description: string;
    address?: string;
    latitude: number;
    longitude: number;
    status: string; // "Pending", "TriageReview", "Dispatched", "Resolved", "Duplicate"
    priority: number;
    isPossibleDuplicate: boolean;
    duplicateOfId?: string | null;
}

export interface CreateAssistanceRequest {
    citizenId: string;
    crisisEventId: string;
    category: string;
    urgency: string;
    description: string;
    address?: string;
    latitude: number;
    longitude: number;
}

// 4. Shelter DTOs - Member 3
export interface Shelter {
    id: string;
    name: string;
    address: string;
    capacity: number;
    occupancy: number;
    availableCapacity: number;
    latitude: number;
    longitude: number;
    isAccessible: boolean;
    facilities: string;
}

export interface CreateShelterRequest {
    name: string;
    address: string;
    capacity: number;
    latitude: number;
    longitude: number;
    isAccessible: boolean;
    facilities: string;
}

export interface UpdateShelterRequest {
    name: string;
    address: string;
    capacity: number;
    latitude: number;
    longitude: number;
    isAccessible: boolean;
    facilities: string;
}
