import { HttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { HealthStatus } from '../models/health-status.model';
import { Offer } from '../models/offer.model';
import { ServiceRequest, ServiceRequestResponse } from '../models/service-request.model';
import { TelecomService } from '../models/telecom-service.model';
import { PortalService } from './portal.service';

describe('PortalService', () => {
  let service: PortalService;
  let httpMock: { get: ReturnType<typeof vi.fn>; post: ReturnType<typeof vi.fn> };

  const mockServices: TelecomService[] = [
    { id: 1, name: 'Mobile', description: 'Mobile connectivity', status: 'Available' },
    { id: 2, name: 'Internet', description: 'Internet access', status: 'Available' },
  ];

  const mockOffers: Offer[] = [
    { name: 'Mobile Starter', description: 'Simple package', status: 'Active' },
    { name: 'Home Internet', description: 'Basic home internet', status: 'Active' },
  ];

  const mockHealth: HealthStatus = { status: 'UP' };

  const mockRequestResponse: ServiceRequestResponse = {
    id: 1001,
    customerName: 'Test User',
    serviceName: 'Mobile',
    contactEmail: 'test@example.com',
    description: 'Test request',
    status: 'CREATED',
  };

  beforeEach(() => {
    httpMock = { get: vi.fn(), post: vi.fn() };

    TestBed.configureTestingModule({
      providers: [
        PortalService,
        { provide: HttpClient, useValue: httpMock },
      ],
    });
    service = TestBed.inject(PortalService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getHealth()', () => {
    it('should call GET /health and return health status', () => {
      httpMock.get.mockReturnValue(of(mockHealth));
      service.getHealth().subscribe((result) => {
        expect(result).toEqual(mockHealth);
        expect(result.status).toBe('UP');
      });
      expect(httpMock.get).toHaveBeenCalledWith('/health');
    });

    it('should propagate errors', () => {
      httpMock.get.mockReturnValue(throwError(() => new Error('Network error')));
      let error: Error | undefined;
      service.getHealth().subscribe({ error: (e) => (error = e) });
      expect(error).toBeDefined();
    });
  });

  describe('getServices()', () => {
    it('should call GET /api/services and return list', () => {
      httpMock.get.mockReturnValue(of(mockServices));
      service.getServices().subscribe((result) => {
        expect(result).toEqual(mockServices);
        expect(result.length).toBe(2);
      });
      expect(httpMock.get).toHaveBeenCalledWith('/api/services');
    });

    it('should propagate errors', () => {
      httpMock.get.mockReturnValue(throwError(() => new Error('500')));
      let error: Error | undefined;
      service.getServices().subscribe({ error: (e) => (error = e) });
      expect(error).toBeDefined();
    });
  });

  describe('getServiceById()', () => {
    it('should call GET /api/services/:id', () => {
      httpMock.get.mockReturnValue(of(mockServices[0]));
      service.getServiceById(1).subscribe((result) => {
        expect(result).toEqual(mockServices[0]);
      });
      expect(httpMock.get).toHaveBeenCalledWith('/api/services/1');
    });

    it('should propagate 404 errors', () => {
      httpMock.get.mockReturnValue(throwError(() => ({ status: 404 })));
      let error: { status: number } | undefined;
      service.getServiceById(999).subscribe({ error: (e) => (error = e) });
      expect(error?.status).toBe(404);
    });
  });

  describe('getOffers()', () => {
    it('should call GET /api/offers and return list', () => {
      httpMock.get.mockReturnValue(of(mockOffers));
      service.getOffers().subscribe((result) => {
        expect(result).toEqual(mockOffers);
        expect(result.length).toBe(2);
      });
      expect(httpMock.get).toHaveBeenCalledWith('/api/offers');
    });

    it('should propagate errors', () => {
      httpMock.get.mockReturnValue(throwError(() => new Error('500')));
      let error: Error | undefined;
      service.getOffers().subscribe({ error: (e) => (error = e) });
      expect(error).toBeDefined();
    });
  });

  describe('createRequest()', () => {
    it('should call POST /api/requests and return response', () => {
      httpMock.post.mockReturnValue(of(mockRequestResponse));
      const request: ServiceRequest = {
        customerName: 'Test User',
        serviceName: 'Mobile',
        contactEmail: 'test@example.com',
        description: 'Test request',
      };
      service.createRequest(request).subscribe((result) => {
        expect(result).toEqual(mockRequestResponse);
        expect(result.status).toBe('CREATED');
        expect(result.id).toBe(1001);
      });
      expect(httpMock.post).toHaveBeenCalledWith('/api/requests', request);
    });

    it('should propagate errors on failed submission', () => {
      httpMock.post.mockReturnValue(throwError(() => ({ status: 400 })));
      let error: { status: number } | undefined;
      const request: ServiceRequest = {
        customerName: '',
        serviceName: '',
        contactEmail: 'bad',
        description: '',
      };
      service.createRequest(request).subscribe({ error: (e) => (error = e) });
      expect(error?.status).toBe(400);
    });
  });
});
