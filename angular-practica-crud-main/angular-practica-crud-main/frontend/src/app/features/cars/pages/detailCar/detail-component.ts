import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CarsService } from '../../../../core/services/cars.service';
import { Car } from '../../../../shared/models/car-model';
import { CommonModule } from '@angular/common';
import { CarDetailDto, CreateCarDto } from '../../../../core/dto/createCarDto';
import { HttpErrorResponse } from '@angular/common/http';
import { ToastService } from '../../../../core/services/toast.service';
import { LoginAuthService } from '../../../../core/services/login.auth.service';

import { CarDocumentUpload } from '../../components/car-document-upload/car-document-upload';
@Component({
  selector: 'app-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, CarDocumentUpload],
  templateUrl: './detail-component.html',
})
export class DetailComponent {

  car = signal<Car | null>(null);
  modalOpen = signal(false);
  modalOpenFormUpload = signal(false);
  modalConfirmaOpen = signal(false);
  formErrors = signal<string[]>([]);
  document = signal<any | null>(null);
  carId!: string;
  isAdmin = signal(false);


  initialData = computed<CreateCarDto | null>(() => {
    const car = this.car();
    if (!car) return null;

    const carDetails: CarDetailDto[] = car.carDetails.map(detail => ({
      availability: detail.availability,
      currency: detail.currency as 'EUR' | 'USD' | 'GBP',
      licensePlate: detail.licensePlate,
      manufactureYear: detail.manufactureYear,
      mileage: detail.mileage,
      price: detail.price,
      registrationDate: detail.registrationDate,
      color: detail.color,
      description: detail.description,
      imageUrl: detail.imageUrl
    }));

    return {
      brandId: car.brand.id,
      modelId: car.model.id,
      carDetails
    };
  });

  constructor(
    private route: ActivatedRoute,
    private carsService: CarsService,
    private loginService: LoginAuthService,
    private toastService: ToastService
  ) {
    this.carId = this.route.snapshot.paramMap.get('id')!;
    this.loadCar();
    if (this.isAdmin()) {
      this.loadDocument();

    }
  }
  ngOnInit(): void {
    this.carId = this.route.snapshot.paramMap.get('id')!;
    this.loginService.getMe().subscribe({
      next: (user) => {
        this.isAdmin.set(user.role === 'ADMIN');
      },
      error: () => this.isAdmin.set(false)
    });
  }

  loadCar(): void {
    this.carsService.getCarById(this.carId).subscribe(car => {
      this.car.set(car);
    });
  }
  exportFile() {
    const car = this.car();

    this.carsService.getCarExportExcel(
      1,
      10,
      car?.brand.id,
      car?.model.id,
      'brand',
      'asc'
    ).subscribe(blob => {

      const url = window.URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = url;
      a.download = "Car " + car?.brand.name + " " + car?.model.name + ".xlsx";
      a.click();

      window.URL.revokeObjectURL(url);
    });
  }
  openModal(): void {
    this.formErrors.set([]);
    this.modalOpen.set(true);
  }
  closeModal(): void {
    this.modalOpen.set(false);
  }
  abrirFormUpload(): void {
    this.modalOpenFormUpload.set(true);
  }
  cerrarFormUpload(): void {
    this.modalOpenFormUpload.set(false);
  }

  loadDocument(): void {
    this.carsService.downloadDocument(this.carId).subscribe({
      next: doc => {
        this.document.set(doc);
        this.toastService.success('Documento cargado con éxito');
      },
      error: err => {
        this.toastService.error('No se pudo cargar el documento. Inténtalo de nuevo más tarde.');
      }
    });
  }
  closeModalConfirma() {
    this.modalConfirmaOpen.set(false);
  }
  openModalConfirma() {
    this.modalConfirmaOpen.set(true);
  }
  deleteDocument(): void {
    this.carsService.deleteFile(this.carId).subscribe({
      next: () => {
        this.toastService.success('Documento eliminado con éxito');
        this.document.set(null);
      },
      error: err => {
        this.toastService.error('No se pudo eliminar el documento.');
      }
    });
  }
  download(): void {
    this.carsService.downloadDocumentFile(this.carId).subscribe(blob => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'documento';
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  save(payload: CreateCarDto): void {
    this.carsService.updateCar(this.carId, payload).subscribe({
      next: () => {
        this.loadCar();
        this.toastService.success('Caoche actualizado con éxito');
        this.formErrors.set([]);
        this.closeModal();
      },
      error: err => {
        this.formErrors.set(this.extractErrors(err));
        this.toastService.error('Error al actualizar el coche. Revisa los errores e inténtalo de nuevo.' + err.message);
      }
    });
  }

  private extractErrors(err: HttpErrorResponse): string[] {
    if (!err?.error?.message) return ['Error inesperado'];
    return Array.isArray(err.error.message)
      ? err.error.message
      : [err.error.message];
  }
}
