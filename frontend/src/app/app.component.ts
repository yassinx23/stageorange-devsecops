import {
  ChangeDetectionStrategy,
  Component,
  computed,
  OnInit,
  signal,
} from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { HealthStatus } from './models/health-status.model';
import { Offer } from './models/offer.model';
import { ServiceRequestResponse } from './models/service-request.model';
import { TelecomService } from './models/telecom-service.model';
import { PortalService } from './services/portal.service';

export type LoadState = 'loading' | 'loaded' | 'error';
export type FormState = 'idle' | 'submitting' | 'success' | 'error';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent implements OnInit {
  // ── Signals ──────────────────────────────────────────────────────────────
  readonly services = signal<TelecomService[]>([]);
  readonly offers = signal<Offer[]>([]);
  readonly health = signal<HealthStatus | null>(null);

  readonly servicesState = signal<LoadState>('loading');
  readonly offersState = signal<LoadState>('loading');
  readonly healthState = signal<LoadState>('loading');

  readonly selectedService = signal<TelecomService | null>(null);
  readonly selectedServiceState = signal<LoadState | null>(null);

  readonly formState = signal<FormState>('idle');
  readonly formResult = signal<ServiceRequestResponse | null>(null);

  readonly mobileMenuOpen = signal(false);

  // ── Computed ──────────────────────────────────────────────────────────────
  readonly availableServices = computed(
    () =>
      this.services().filter((s) =>
        s.status.toLowerCase().includes('available'),
      ).length,
  );

  // ── Form ──────────────────────────────────────────────────────────────────
  requestForm!: FormGroup;

  // ── Service descriptions (fallback) ──────────────────────────────────────
  readonly serviceIcons: Record<string, string> = {
    Mobile: '📱',
    Internet: '🌐',
    '4G/5G': '⚡',
  };

  constructor(
    private readonly portalService: PortalService,
    private readonly fb: FormBuilder,
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.loadHealth();
    this.loadServices();
    this.loadOffers();
  }

  // ── Init ──────────────────────────────────────────────────────────────────
  private initForm(): void {
    this.requestForm = this.fb.group({
      customerName: ['', [Validators.required, Validators.maxLength(80)]],
      serviceName: ['', [Validators.required, Validators.maxLength(60)]],
      contactEmail: ['', [Validators.required, Validators.email]],
      description: [
        '',
        [Validators.required, Validators.maxLength(250)],
      ],
    });
  }

  // ── Data loading ──────────────────────────────────────────────────────────
  private loadHealth(): void {
    this.portalService.getHealth().subscribe({
      next: (h) => {
        this.health.set(h);
        this.healthState.set('loaded');
      },
      error: () => this.healthState.set('error'),
    });
  }

  loadServices(): void {
    this.servicesState.set('loading');
    this.portalService.getServices().subscribe({
      next: (list) => {
        this.services.set(list);
        this.servicesState.set('loaded');
      },
      error: () => this.servicesState.set('error'),
    });
  }

  loadOffers(): void {
    this.offersState.set('loading');
    this.portalService.getOffers().subscribe({
      next: (list) => {
        this.offers.set(list);
        this.offersState.set('loaded');
      },
      error: () => this.offersState.set('error'),
    });
  }

  // ── Service detail ────────────────────────────────────────────────────────
  openServiceDetail(id: number): void {
    this.selectedServiceState.set('loading');
    this.selectedService.set(null);
    this.portalService.getServiceById(id).subscribe({
      next: (service) => {
        this.selectedService.set(service);
        this.selectedServiceState.set('loaded');
      },
      error: () => this.selectedServiceState.set('error'),
    });
  }

  closeServiceDetail(): void {
    this.selectedService.set(null);
    this.selectedServiceState.set(null);
  }

  // ── Form submission ───────────────────────────────────────────────────────
  submitRequest(): void {
    if (this.requestForm.invalid) {
      this.requestForm.markAllAsTouched();
      return;
    }
    this.formState.set('submitting');
    this.portalService.createRequest(this.requestForm.value).subscribe({
      next: (response) => {
        this.formResult.set(response);
        this.formState.set('success');
        this.requestForm.reset();
      },
      error: () => this.formState.set('error'),
    });
  }

  resetForm(): void {
    this.formState.set('idle');
    this.formResult.set(null);
    this.requestForm.reset();
  }

  // ── Navigation ────────────────────────────────────────────────────────────
  toggleMobileMenu(): void {
    this.mobileMenuOpen.update((v) => !v);
  }

  closeMobileMenu(): void {
    this.mobileMenuOpen.set(false);
  }

  // ── Helpers ───────────────────────────────────────────────────────────────
  getFieldError(field: string): string {
    const control: AbstractControl | null = this.requestForm.get(field);
    if (!control || !control.touched || !control.errors) return '';
    const errors: ValidationErrors = control.errors;
    if (errors['required']) return `This field is required.`;
    if (errors['email']) return `Please enter a valid email address.`;
    if (errors['maxlength']) {
      const max = errors['maxlength'].requiredLength as number;
      return `Maximum ${max} characters allowed.`;
    }
    return 'Invalid value.';
  }

  isFieldInvalid(field: string): boolean {
    const control = this.requestForm.get(field);
    return !!(control && control.touched && control.invalid);
  }

  getServiceIcon(name: string): string {
    return this.serviceIcons[name] ?? '🔧';
  }

  scrollTo(id: string): void {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
    this.closeMobileMenu();
  }
}
