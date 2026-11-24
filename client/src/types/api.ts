// 1. Domain Enums matching C# Domain (erasableSyntaxOnly compliant)
export const OrganisationType = {
    Government: 0,
    NonGovernmental: 1,
    UnitedNations: 2,
    PrivateSector: 3,
    CommunityGroup: 4,
} as const;

export type OrganisationType = (typeof OrganisationType)[keyof typeof OrganisationType];

export const OrganisationTypeLabels: Record<number, string> = {
    [OrganisationType.Government]: "Government Agency",
    [OrganisationType.NonGovernmental]: "Non-Governmental (NGO)",
    [OrganisationType.UnitedNations]: "United Nations (UN)",
    [OrganisationType.PrivateSector]: "Private Sector",
    [OrganisationType.CommunityGroup]: "Community Group",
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


// 4. Shelter DTOs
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
