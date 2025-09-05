export interface State {
  id: string;
  name: string;
  code: string;
  isActive: boolean;
  districtCount?: number;
  createdAt: string;
  updatedAt?: string;
}

export interface District {
  id: string;
  name: string;
  code: string;
  stateId: string;
  hierarchicalPath?: string;
  cachedHierarchy?: {
    stateName: string;
    stateCode: string;
    stateId: string;
  };
  mandalCount?: number;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface Mandal {
  id: string;
  name: string;
  code: string;
  districtId: string;
  hierarchicalPath?: string;
  cachedHierarchy?: {
    stateName: string;
    stateCode: string;
    stateId: string;
    districtName: string;
    districtCode: string;
    districtId: string;
  };
  villageCount?: number;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface Village {
  id: string;
  name: string;
  code: string;
  mandalId: string;
  pincode?: string;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
  hierarchicalPath?: string;
  cachedHierarchy?: {
    stateName: string;
    stateCode: string;
    stateId: string;
    districtName: string;
    districtCode: string;
    districtId: string;
    mandalName: string;
    mandalCode: string;
    mandalId: string;
  };
  nameSearchVector?: string;
  searchRank?: number;
  metadata?: {
    population?: number;
    area?: number;
    category?: 'urban' | 'rural' | 'semi-urban';
    [key: string]: any;
  };
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface VillageSearchResult {
  villages: Village[];
  totalCount: number;
  hasMore: boolean;
}

export interface LocationStats {
  totalStates: number;
  totalDistricts: number;
  totalMandals: number;
  totalVillages: number;
  villageStats: {
    withPincode: number;
    withCoordinates: number;
    withMetadata: number;
  };
}

export interface LocationHierarchy {
  state?: State;
  district?: District;
  mandal?: Mandal;
  village?: Village;
}