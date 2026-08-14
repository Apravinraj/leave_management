import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { HealthStatusResponse } from '../models/api-response.model';

@Injectable({
  providedIn: 'root'
})
export class HealthService {

  constructor(private apiService: ApiService) {}

  checkHealth(): Observable<HealthStatusResponse> {
    return this.apiService.get<HealthStatusResponse>('health');
  }
}
