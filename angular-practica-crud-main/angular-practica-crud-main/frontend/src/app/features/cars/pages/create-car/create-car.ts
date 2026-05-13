import {
  Component,
  EventEmitter,
  Input,
  Output,
  OnChanges,
  SimpleChanges,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';
import {
  FormArray,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { CreateCarDto } from '../../../../core/dto/createCarDto';
import { BrandResponse } from '../../../../shared/models/brand-response-model';
import { BrandsService } from '../../../../core/services/brand.service';
import { RouterLink } from '@angular/router';
import { ToastService } from '../../../../core/services/toast.service';
import { CarsService } from '../../../../core/services/cars.service';
import { ErrorMessages } from '../../../../core/utils/error-messages';
import { HttpErrorResponse } from '@angular/common/http';


@Component({
  selector: 'app-car-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './create-car.html',
})
export class CreateCarCompontent implements OnChanges, OnInit {

  @Input() initialData: CreateCarDto | null = null;
  @Input() apiErrors: string[] = [];
  @Input() saving = false;
  @Input() isModelUsedFn: (brandId: string, modelId: string) => boolean =
    () => false;

  @Output() submitForm = new EventEmitter<CreateCarDto>();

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
  addExtraCar() {
    this.carDetails.push(this.createCarDetail())
    console.log("coche añadido")
  }
  deleteExtraCar(index: number) {
    if (this.carDetails.length > 1) {
      this.carDetails.removeAt(index)

    }
  }
  clearFields() {
    this.carDetails.clear();
    this.carDetails.push(this.createCarDetail());
  }
  get carDetails(): FormArray {
    return this.form.get('carDetails') as FormArray;
  }
  isUsedModel(modelId: string): boolean {
    const brandId = this.form.getRawValue().brandId;

    if (!brandId) return false;

    return this.isModelUsedFn(brandId, modelId);
  }
  ngOnInit(): boolean {
    if (this.initialData?.brandId) {
      this.loadModels(this.initialData.brandId);
      return true;
    }
    return false;
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['initialData'] && this.initialData) {

      if (this.initialData.brandId) {
        this.loadModels(this.initialData.brandId);
      }

      this.form.patchValue({
        brandId: this.initialData.brandId,
        modelId: this.initialData.modelId
      });

      this.form.get('brandId')?.disable({ emitEvent: false });
      this.form.get('modelId')?.disable({ emitEvent: false });

      if (this.initialData.carDetails?.length) {
        const detail = this.initialData.carDetails[0];
        this.form.patchValue({
          licensePlate: detail.licensePlate,
          color: detail.color,
          price: detail.price,
          mileage: detail.mileage,
          manufactureYear: detail.manufactureYear,
          registrationDate: detail.registrationDate,
          description: detail.description
        });
      }
    }
  }


  onBrandChange(event: Event): void {
    const selectElement = event.target as HTMLSelectElement;
    const brandId = selectElement.value;

    this.form.patchValue({ modelId: '' });

    this.form.get('modelId')?.reset();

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
    carDetails: detailsArray.map((detail: any) => {

      let registrationDateISO = '';

      if (detail.registrationDate) {
        const date = new Date(detail.registrationDate);
        registrationDateISO = date.toISOString();
      }

      return {
        licensePlate: detail.licensePlate.replace(/\s/g, ''),
        color: detail.color,
        description: detail.description || '',
        price: Number(detail.price),
        mileage: Number(detail.mileage),
        manufactureYear: Number(detail.manufactureYear),
        registrationDate: registrationDateISO,
        currency: detail.currency || 'EUR',
        availability: detail.availability ?? true
      };
    })
  };

  console.log("Payload:", payload);

  this.serviceCreateCar.createCar(payload).subscribe({
    next: () => {
      this.toastS.success('Car created');
      this.form.reset();
      this.carDetails.clear();
      this.carDetails.push(this.createCarDetail());
    },
    error: err => {
      console.log("ERROR BACK:", err);
      const message = ErrorMessages.getMessage(err);
      this.toastS.error(message);
    }
  });
}

}