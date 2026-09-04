import { provideHttpClient } from '@angular/common/http';
import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { of, throwError } from 'rxjs';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { AppComponent } from './app.component';
import { HealthStatus } from './models/health-status.model';
import { Offer } from './models/offer.model';
import { ServiceRequestResponse } from './models/service-request.model';
import { TelecomService } from './models/telecom-service.model';
import { PortalService } from './services/portal.service';

// ── Stub data ────────────────────────────────────────────────────────────────
const mockServices: TelecomService[] = [
  { id: 1, name: 'Mobile', description: 'Mobile connectivity', status: 'Available' },
  { id: 2, name: 'Internet', description: 'Internet access', status: 'Available' },
  { id: 3, name: '4G/5G', description: 'Fast mobile data', status: 'Available' },
];

const mockOffers: Offer[] = [
  { name: 'Mobile Starter', description: 'Simple package', status: 'Active' },
  { name: 'Home Internet', description: 'Basic internet', status: 'Active' },
];

const mockHealth: HealthStatus = { status: 'UP' };

const mockServiceDetail: TelecomService = {
  id: 1,
  name: 'Mobile',
  description: 'Mobile connectivity services',
  status: 'Available',
};

const mockRequestResponse: ServiceRequestResponse = {
  id: 1001,
  customerName: 'Ahmed Ben Salem',
  serviceName: 'Mobile',
  contactEmail: 'ahmed@example.com',
  description: 'I need mobile service',
  status: 'CREATED',
};

// ── Helper: build a stub PortalService ────────────────────────────────────────
function buildPortalServiceStub(overrides: Partial<{
  getHealth: unknown;
  getServices: unknown;
  getOffers: unknown;
  getServiceById: unknown;
  createRequest: unknown;
}> = {}) {
  return {
    getHealth: vi.fn().mockReturnValue(of(mockHealth)),
    getServices: vi.fn().mockReturnValue(of(mockServices)),
    getOffers: vi.fn().mockReturnValue(of(mockOffers)),
    getServiceById: vi.fn().mockReturnValue(of(mockServiceDetail)),
    createRequest: vi.fn().mockReturnValue(of(mockRequestResponse)),
    ...overrides,
  };
}

// ════════════════════════════════════════════════════════════════════════════
describe('AppComponent', () => {
  let component: AppComponent;
  let fixture: ComponentFixture<AppComponent>;
  let portalStub: ReturnType<typeof buildPortalServiceStub>;

  async function setup(stubs?: Parameters<typeof buildPortalServiceStub>[0]) {
    portalStub = buildPortalServiceStub(stubs);
    await TestBed.configureTestingModule({
      imports: [AppComponent, ReactiveFormsModule],
      providers: [
        provideHttpClient(),
        { provide: PortalService, useValue: portalStub },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AppComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  // ── Creation ──────────────────────────────────────────────────────────────
  describe('creation', () => {
    it('should create the component', async () => {
      await setup();
      expect(component).toBeTruthy();
    });

    it('should call getHealth, getServices and getOffers on init', async () => {
      await setup();
      expect(portalStub.getHealth).toHaveBeenCalledTimes(1);
      expect(portalStub.getServices).toHaveBeenCalledTimes(1);
      expect(portalStub.getOffers).toHaveBeenCalledTimes(1);
    });
  });

  // ── Health ────────────────────────────────────────────────────────────────
  describe('health indicator', () => {
    it('should set healthState to "loaded" when API responds', async () => {
      await setup();
      expect(component.healthState()).toBe('loaded');
      expect(component.health()?.status).toBe('UP');
    });

    it('should set healthState to "error" when API fails', async () => {
      await setup({ getHealth: vi.fn().mockReturnValue(throwError(() => new Error('offline'))) });
      expect(component.healthState()).toBe('error');
    });
  });

  // ── Services loading ──────────────────────────────────────────────────────
  describe('services loading', () => {
    it('should set servicesState to "loaded" and populate services signal', async () => {
      await setup();
      expect(component.servicesState()).toBe('loaded');
      expect(component.services().length).toBe(3);
    });

    it('should set servicesState to "error" on API failure', async () => {
      await setup({ getServices: vi.fn().mockReturnValue(throwError(() => new Error('500'))) });
      expect(component.servicesState()).toBe('error');
      expect(component.services().length).toBe(0);
    });

    it('should compute availableServices correctly', async () => {
      await setup();
      expect(component.availableServices()).toBe(3);
    });
  });

  // ── Offers loading ────────────────────────────────────────────────────────
  describe('offers loading', () => {
    it('should set offersState to "loaded" and populate offers signal', async () => {
      await setup();
      expect(component.offersState()).toBe('loaded');
      expect(component.offers().length).toBe(2);
    });

    it('should set offersState to "error" on API failure', async () => {
      await setup({ getOffers: vi.fn().mockReturnValue(throwError(() => new Error('500'))) });
      expect(component.offersState()).toBe('error');
      expect(component.offers().length).toBe(0);
    });
  });

  // ── Service detail modal ──────────────────────────────────────────────────
  describe('service detail', () => {
    it('should load service detail and set selectedService', async () => {
      await setup();
      component.openServiceDetail(1);
      fixture.detectChanges();
      expect(portalStub.getServiceById).toHaveBeenCalledWith(1);
      expect(component.selectedService()?.name).toBe('Mobile');
      expect(component.selectedServiceState()).toBe('loaded');
    });

    it('should set selectedServiceState to "error" when detail call fails', async () => {
      await setup({ getServiceById: vi.fn().mockReturnValue(throwError(() => ({ status: 404 }))) });
      component.openServiceDetail(999);
      fixture.detectChanges();
      expect(component.selectedServiceState()).toBe('error');
      expect(component.selectedService()).toBeNull();
    });

    it('should close modal on closeServiceDetail()', async () => {
      await setup();
      component.openServiceDetail(1);
      fixture.detectChanges();
      component.closeServiceDetail();
      fixture.detectChanges();
      expect(component.selectedService()).toBeNull();
      expect(component.selectedServiceState()).toBeNull();
    });
  });

  // ── Form validation ───────────────────────────────────────────────────────
  describe('service request form validation', () => {
    it('should initialise form with empty controls', async () => {
      await setup();
      expect(component.requestForm.get('customerName')?.value).toBe('');
      expect(component.requestForm.get('contactEmail')?.value).toBe('');
      expect(component.requestForm.get('serviceName')?.value).toBe('');
      expect(component.requestForm.get('description')?.value).toBe('');
    });

    it('should be invalid when empty', async () => {
      await setup();
      expect(component.requestForm.invalid).toBe(true);
    });

    it('should be valid with correct values', async () => {
      await setup();
      component.requestForm.setValue({
        customerName: 'Ahmed Ben Salem',
        contactEmail: 'ahmed@example.com',
        serviceName: 'Mobile',
        description: 'I need the mobile service',
      });
      expect(component.requestForm.valid).toBe(true);
    });

    it('should report error for invalid email', async () => {
      await setup();
      component.requestForm.patchValue({ contactEmail: 'not-an-email' });
      component.requestForm.get('contactEmail')?.markAsTouched();
      expect(component.getFieldError('contactEmail')).toContain('valid email');
    });

    it('should report error for required fields when touched', async () => {
      await setup();
      component.requestForm.get('customerName')?.markAsTouched();
      expect(component.getFieldError('customerName')).toContain('required');
    });

    it('should report error when customerName exceeds 80 chars', async () => {
      await setup();
      component.requestForm.patchValue({ customerName: 'A'.repeat(81) });
      component.requestForm.get('customerName')?.markAsTouched();
      expect(component.getFieldError('customerName')).toContain('80');
    });

    it('should report error when description exceeds 250 chars', async () => {
      await setup();
      component.requestForm.patchValue({ description: 'x'.repeat(251) });
      component.requestForm.get('description')?.markAsTouched();
      expect(component.getFieldError('description')).toContain('250');
    });

    it('should mark all fields as touched when submitting invalid form', async () => {
      await setup();
      component.submitRequest();
      expect(component.requestForm.get('customerName')?.touched).toBe(true);
      expect(component.requestForm.get('contactEmail')?.touched).toBe(true);
    });

    it('isFieldInvalid should return true for touched invalid field', async () => {
      await setup();
      component.requestForm.get('customerName')?.markAsTouched();
      expect(component.isFieldInvalid('customerName')).toBe(true);
    });

    it('isFieldInvalid should return false for untouched field', async () => {
      await setup();
      expect(component.isFieldInvalid('customerName')).toBe(false);
    });
  });

  // ── Form submission ───────────────────────────────────────────────────────
  describe('form submission', () => {
    it('should submit valid form and set formState to "success"', async () => {
      await setup();
      component.requestForm.setValue({
        customerName: 'Ahmed Ben Salem',
        contactEmail: 'ahmed@example.com',
        serviceName: 'Mobile',
        description: 'I need mobile service',
      });
      component.submitRequest();
      fixture.detectChanges();
      expect(portalStub.createRequest).toHaveBeenCalledTimes(1);
      expect(component.formState()).toBe('success');
      expect(component.formResult()?.id).toBe(1001);
      expect(component.formResult()?.status).toBe('CREATED');
    });

    it('should reset form on successful submission', async () => {
      await setup();
      component.requestForm.setValue({
        customerName: 'Ahmed',
        contactEmail: 'ahmed@example.com',
        serviceName: 'Mobile',
        description: 'desc',
      });
      component.submitRequest();
      fixture.detectChanges();
      expect(component.requestForm.get('customerName')?.value).toBeNull();
    });

    it('should set formState to "error" when API fails', async () => {
      await setup({ createRequest: vi.fn().mockReturnValue(throwError(() => new Error('400'))) });
      component.requestForm.setValue({
        customerName: 'Ahmed',
        contactEmail: 'ahmed@example.com',
        serviceName: 'Mobile',
        description: 'desc',
      });
      component.submitRequest();
      fixture.detectChanges();
      expect(component.formState()).toBe('error');
    });

    it('should not call createRequest when form is invalid', async () => {
      await setup();
      component.submitRequest();
      expect(portalStub.createRequest).not.toHaveBeenCalled();
      expect(component.formState()).toBe('idle');
    });

    it('should reset to idle state on resetForm()', async () => {
      await setup();
      component.requestForm.setValue({
        customerName: 'Ahmed',
        contactEmail: 'ahmed@example.com',
        serviceName: 'Mobile',
        description: 'desc',
      });
      component.submitRequest();
      fixture.detectChanges();
      expect(component.formState()).toBe('success');
      component.resetForm();
      expect(component.formState()).toBe('idle');
      expect(component.formResult()).toBeNull();
    });
  });

  // ── Mobile menu ───────────────────────────────────────────────────────────
  describe('mobile menu', () => {
    it('should toggle mobile menu', async () => {
      await setup();
      expect(component.mobileMenuOpen()).toBe(false);
      component.toggleMobileMenu();
      expect(component.mobileMenuOpen()).toBe(true);
      component.toggleMobileMenu();
      expect(component.mobileMenuOpen()).toBe(false);
    });

    it('should close mobile menu', async () => {
      await setup();
      component.toggleMobileMenu();
      component.closeMobileMenu();
      expect(component.mobileMenuOpen()).toBe(false);
    });
  });

  // ── Service icon helper ───────────────────────────────────────────────────
  describe('getServiceIcon()', () => {
    it('should return known icons', async () => {
      await setup();
      expect(component.getServiceIcon('Mobile')).toBe('📱');
      expect(component.getServiceIcon('Internet')).toBe('🌐');
      expect(component.getServiceIcon('4G/5G')).toBe('⚡');
    });

    it('should return fallback icon for unknown service', async () => {
      await setup();
      expect(component.getServiceIcon('Unknown')).toBe('🔧');
    });
  });
});
