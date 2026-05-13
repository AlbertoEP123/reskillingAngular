import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { map, switchMap } from 'rxjs/operators';
import { HttpErrorResponse } from '@angular/common/http';
import { CarsService } from '../../../../core/services/cars.service';
import { Car } from '../../../../shared/models/car-model';
import { CreateCarDto } from '../../../../core/dto/createCarDto';
import { ErrorMessages } from '../../../../core/utils/error-messages';
import { ToastService } from '../../../../core/services/toast.service';
import { LoginAuthService } from '../../../../core/services/login.auth.service';
import { User } from '../../../../shared/models/user-response-model';
import { CarFormComponent } from '../../components/car-form-component/car-form-component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterModule],
  templateUrl: './home-component.html',
  styleUrls: ['./home-component.css']
})
export class Home {

  cars = signal<Car[]>([]);
  loading = signal(false);
  saving = signal(false);
  modalOpen = signal(false);
  currentPage = signal(1);
  pageSize = 10;
  totalPages = signal(1);
  email?: string;
  password?: string;
  isAdmin = signal(false);
  totalItems = signal(0);
  showDeleteModal = false;
  selectedCardId: string | null = null;

  constructor(

    private carsService: CarsService,
    private route: ActivatedRoute,
    private router: Router,
    private toast: ToastService,
    private lgnService: LoginAuthService,

  ) { }

  openModal(): void {
    this.modalOpen.set(true);
  }

  closeModal(): void {
    this.modalOpen.set(false);
  }

  openDeleteModal(carId: string) {
    this.selectedCardId = carId;
    this.showDeleteModal = true;
  }

  closeDeleteModal() {
    this.showDeleteModal = false;
    this.selectedCardId = null;
  }

    ngOnInit() {
      this.lgnService.getMe().subscribe({
        next: (user: User) => {
          this.isAdmin.set(user.role === 'ADMIN');
          this.initLoad();

          console.log('User info:', user);
        },
        error: () => {
          this.router.navigate(['/login']);
        }
      });
    }
    usedCombinations = computed(() =>
      this.cars().map(car => `${car.brand.id}-${car.model.id}`)
    );
    isModelUsedFn = (brandId: string, modelId: string): boolean => {
      return this.usedCombinations().includes(`${brandId}-${modelId}`);
    };

  private initLoad(): void {
    this.route.queryParams
      .pipe(
        switchMap(params => {
          const brandId = params['brandId'];
          const modelId = params['modelId'];
          const page = Number(params['page'] ?? this.currentPage());

          this.currentPage.set(page);
          this.loading.set(true);

          if (brandId || modelId) {
            this.currentPage.set(1);
          }

          if (!brandId) {
            return this.carsService.getCars(page, this.pageSize);
          }

          return this.carsService.getCarsByBrandId(brandId).pipe(
            map(res => ({
              ...res,
              items: modelId
                ? res.items.filter((car: { model: { id: any; }; }) => car.model.id === modelId)
                : res.items
            }))
          );
        })
      )
      .subscribe({
        next: res => {

          this.cars.set(res.items);
          this.totalPages.set(res.meta?.totalPages ?? 1);
          this.currentPage.set(res.meta?.currentPage ?? 1);
          this.totalItems.set(res.meta?.totalItems ?? 0);
          this.loading.set(false);

        },
        error: () => this.loading.set(false)
      });
  }
  confirmDelete() {
  if (!this.selectedCardId) return;

  this.carsService.deleteCar(this.selectedCardId).subscribe({
    next: () => {
      this.cars.update(cars =>
        cars.filter(c => c.id !== this.selectedCardId)
      );

      this.toast.success('Car deleted');
      this.closeDeleteModal();
    },
    error: err => {
      const message = ErrorMessages.getMessage(err);
      this.toast.error(message);
    }
  });
}

  loadPage(page: number): void {
    if (page === this.currentPage()) return;

    this.router?.navigate([], {
      queryParams: { page },
      queryParamsHandling: 'merge'
    });
  }

}

