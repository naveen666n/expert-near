import apiService from './api';
import { State, District, Mandal, Village } from '../types';

export class GeographyService {
  // States
  async getStates(): Promise<State[]> {
    return apiService.get<State[]>('/geography/states');
  }

  async getState(id: string): Promise<State> {
    return apiService.get<State>(`/geography/states/${id}`);
  }

  // Districts
  async getDistricts(stateId?: string): Promise<District[]> {
    const endpoint = stateId 
      ? `/geography/districts?stateId=${stateId}` 
      : '/geography/districts';
    return apiService.get<District[]>(endpoint);
  }

  async getDistrict(id: string): Promise<District> {
    return apiService.get<District>(`/geography/districts/${id}`);
  }

  async getDistrictsByState(stateId: string): Promise<District[]> {
    return apiService.get<District[]>(`/geography/states/${stateId}/districts`);
  }

  // Mandals
  async getMandals(districtId?: string): Promise<Mandal[]> {
    const endpoint = districtId 
      ? `/geography/mandals?districtId=${districtId}` 
      : '/geography/mandals';
    return apiService.get<Mandal[]>(endpoint);
  }

  async getMandal(id: string): Promise<Mandal> {
    return apiService.get<Mandal>(`/geography/mandals/${id}`);
  }

  async getMandalsByDistrict(districtId: string): Promise<Mandal[]> {
    return apiService.get<Mandal[]>(`/geography/districts/${districtId}/mandals`);
  }

  // Villages
  async getVillages(mandalId?: string): Promise<Village[]> {
    const endpoint = mandalId 
      ? `/geography/villages?mandalId=${mandalId}` 
      : '/geography/villages';
    return apiService.get<Village[]>(endpoint);
  }

  async getVillage(id: string): Promise<Village> {
    return apiService.get<Village>(`/geography/villages/${id}`);
  }

  async getVillagesByMandal(mandalId: string): Promise<Village[]> {
    return apiService.get<Village[]>(`/geography/mandals/${mandalId}/villages`);
  }

  // Search locations
  async searchLocations(query: string, type?: 'state' | 'district' | 'mandal' | 'village'): Promise<{
    states: State[];
    districts: District[];
    mandals: Mandal[];
    villages: Village[];
  }> {
    const params = new URLSearchParams();
    params.append('q', query);
    if (type) params.append('type', type);
    
    return apiService.get<{
      states: State[];
      districts: District[];
      mandals: Mandal[];
      villages: Village[];
    }>(`/geography/search?${params.toString()}`);
  }
}

export const geographyService = new GeographyService();