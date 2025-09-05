export interface State {
  id: string;
  name: string;
  code: string;
  isActive: boolean;
  createdAt: Date;
}

export interface District {
  id: string;
  name: string;
  code: string;
  stateId: string;
  isActive: boolean;
  createdAt: Date;
  state?: State;
}

export interface Mandal {
  id: string;
  name: string;
  code: string;
  districtId: string;
  isActive: boolean;
  createdAt: Date;
  district?: District;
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
  isActive: boolean;
  createdAt: Date;
  mandal?: Mandal;
}