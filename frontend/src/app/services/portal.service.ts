import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { HealthStatus } from '../models/health-status.model';
import { Offer } from '../models/offer.model';
import { ServiceRequest, ServiceRequestResponse } from '../models/service-request.model';
import { TelecomService } from '../models/telecom-service.model';

@Injectable({ providedIn: 'root' })
export class PortalService {
  private readonly http = inject(HttpClient);

  getHealth(): Observable<HealthStatus> {
    return this.http.get<HealthStatus>('/health');
  }

  getServices(): Observable<TelecomService[]> {
    return this.http.get<TelecomService[]>('/api/services');
  }

  getServiceById(id: number): Observable<TelecomService> {
    return this.http.get<TelecomService>(`/api/services/${id}`);
  }

  getOffers(): Observable<Offer[]> {
    return this.http.get<Offer[]>('/api/offers');
  }

  createRequest(request: ServiceRequest): Observable<ServiceRequestResponse> {
    return this.http.post<ServiceRequestResponse>('/api/requests', request);
  }
}
