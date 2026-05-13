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
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { CreateCarDto } from '../../../../core/dto/createCarDto';
import { BrandResponse } from '../../../../shared/models/brand-response-model';
import { BrandsService } from '../../../../core/services/brand.service';


@Component({
  selector: 'app-car-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './car-form-component.html',
})
export class CarFormComponent implements OnChanges, OnInit {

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
    private cdr: ChangeDetectorRef

  ) {
    this.form = this.fb.group({
      brandId: ['', Validators.required],
      modelId: ['', Validators.required],
      licensePlate: ['', Validators.required],
      color: ['', Validators.required],
      price: [null, Validators.required],
      mileage: [null, Validators.required],
      manufactureYear: [null, Validators.required],
      registrationDate: ['', Validators.required],
      description: [''],
      imageUrl: ['']
    });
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
    if (this.form.invalid) return;

    const formValue = this.form.value;

    // Convertir fecha 
    let registrationDateISO = '';
    if (formValue.registrationDate) {
      // Crear fecha a partir del string YYYY-MM-DD y convertir a ISO
      const dateParts = formValue.registrationDate.split('-');
      const date = new Date(
        parseInt(dateParts[0]),  // año
        parseInt(dateParts[1]) - 1,  // mes (0-indexed)
        parseInt(dateParts[2])  // día
      );
      registrationDateISO = date.toISOString();
    }
    const formRawValue = this.form.getRawValue();

    const validModel = this.models.find(
      m => m.id === formRawValue.modelId
    );
    if (!validModel) {
      alert("el modelo no pertecene a la marca seleccionada")
    }
    const payload: CreateCarDto = {
      brandId: formRawValue.brandId,
      modelId: formRawValue.modelId,
      carDetails: [{
        licensePlate: formValue.licensePlate,
        color: formValue.color,
        price: Number(formValue.price),
        mileage: Number(formValue.mileage),
        manufactureYear: Number(formValue.manufactureYear),
        registrationDate: registrationDateISO,
        description: formValue.description || '',
        availability: true,
        currency: 'EUR'
      }]
    };

    this.submitForm.emit(payload);
  }
}