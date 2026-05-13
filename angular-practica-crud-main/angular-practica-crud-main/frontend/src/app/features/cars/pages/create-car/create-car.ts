import {
  Component,
  ChangeDetectorRef,
  input,
  output,
  effect
} from '@angular/core';

import {
  FormArray,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { CreateCarDto } from '../../../../core/dto/createCarDto';
import { BrandResponse } from '../../../../shared/models/brand-response-model';
import { BrandsService } from '../../../../core/services/brand.service';
import { ToastService } from '../../../../core/services/toast.service';
import { CarsService } from '../../../../core/services/cars.service';
import { ErrorMessages } from '../../../../core/utils/error-messages';

@Component({
  selector: 'app-car-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './create-car.html',
})
export class CreateCarCompontent {

  initialData = input<CreateCarDto | null>(null);
  apiErrors = input<string[]>([]);
  saving = input<boolean>(false);
  isModelUsedFn = input<(brandId: string, modelId: string) => boolean>(() => false);
  submitForm = output<CreateCarDto>();

  form: FormGroup;

  brands = [
    { id: 'brand-1', name: 'Toyota' },
    { id: 'brand-2', name: 'Ford' },
    { id: 'brand-3', name: 'Honda' },
    { id: 'brand-4', name: 'BMW' },
    { id: 'brand-5', name: 'Mercedes-Benz' },
    { id: 'brand-6', name: 'Chevrolet' },
    { id: 'brand-7', name: 'Nissan' },
    { id: 'brand-8', name: 'Audi' },
    { id: 'brand-9', name: 'Hyundai' },
    { id: 'brand-10', name: 'Kia' }
  ];

  models: BrandResponse[] = [];

  constructor(
    private fb: FormBuilder,
    private brandsService: BrandsService,
    private cdr: ChangeDetectorRef,
    private toastS: ToastService,
    private serviceCreateCar: CarsService
  ) {
    this.form = this.fb.group({
      brandId: ['', Validators.required],
      modelId: ['', Validators.required],
      newModelName: [''],
      carDetails: this.fb.array([this.createCarDetail()])
    });

    effect(() => {
      const data = this.initialData();

      if (!data) return;

      if (data.brandId) {
        this.loadModels(data.brandId);
      }

      this.form.patchValue({
        brandId: data.brandId,
        modelId: data.modelId
      });

      this.form.get('brandId')?.disable();
      this.form.get('modelId')?.disable();

      if (data.carDetails?.length) {
        this.carDetails.clear();

        data.carDetails.forEach(detail => {
          this.carDetails.push(
            this.fb.group({
              registrationDate: detail.registrationDate,
              mileage: detail.mileage,
              price: detail.price,
              manufactureYear: detail.manufactureYear,
              currency: detail.currency,
              availability: detail.availability,
              color: detail.color,
              description: detail.description,
              licensePlate: detail.licensePlate
            })
          );
        });
      }
    });
  }

  createCarDetail(): FormGroup {
    return this.fb.group({
      registrationDate: ['', Validators.required],
      mileage: [null, Validators.required],
      price: [null, Validators.required],
      manufactureYear: [null, Validators.required],
      currency: ['EUR', Validators.required],
      availability: [true],
      color: ['', Validators.required],
      description: [''],
      licensePlate: ['', Validators.required]
    });
  }

  get carDetails(): FormArray {
    return this.form.get('carDetails') as FormArray;
  }

  addExtraCar() {
    this.carDetails.push(this.createCarDetail());
  }

  deleteExtraCar(index: number) {
    if (this.carDetails.length > 1) {
      this.carDetails.removeAt(index);
    }
  }

  clearFields() {
    this.carDetails.clear();
    this.carDetails.push(this.createCarDetail());
  }

  isUsedModel(modelId: string): boolean {
    const brandId = this.form.getRawValue().brandId;
    return brandId ? this.isModelUsedFn()(brandId, modelId) : false;
  }

  onBrandChange(event: Event): void {
    const brandId = (event.target as HTMLSelectElement).value;

    this.form.patchValue({ modelId: '' });
    this.models = [];

    if (brandId) {
      this.form.get('modelId')?.disable();
      this.loadModels(brandId);
    }
  }

  private loadModels(brandId: string): void {
    this.brandsService.getModels(brandId).subscribe(models => {
      this.models = models;
      this.form.get('modelId')?.enable();
      this.cdr.detectChanges();
    });
  }


  submit(): void {

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.toastS.error("Formulario inválido");
      return;
    }

    const formRawValue = this.form.getRawValue();
    const detailsArray = this.carDetails.controls.map(c => c.value);

    const payload: CreateCarDto = {
      brandId: formRawValue.brandId,
      modelId: formRawValue.modelId,
      carDetails: detailsArray.map(detail => ({
        licensePlate: detail.licensePlate.replace(/\s/g, ''),
        color: detail.color,
        description: detail.description || '',
        price: Number(detail.price),
        mileage: Number(detail.mileage),
        manufactureYear: Number(detail.manufactureYear),
        registrationDate: new Date(detail.registrationDate).toISOString(),
        currency: detail.currency || 'EUR',
        availability: detail.availability ?? true
      }))
    };

    this.serviceCreateCar.createCar(payload).subscribe({
      next: () => {
        this.toastS.success('Car created');

        this.form.reset();
        this.carDetails.clear();
        this.carDetails.push(this.createCarDetail());
      },
      error: err => {
        const message = ErrorMessages.getMessage(err);
        this.toastS.error(message);
      }
    });
    this.submitForm.emit(payload);
  }
}