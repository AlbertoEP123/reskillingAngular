import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CarsService } from '../../../../core/services/cars.service';
import { ToastService } from '../../../../core/services/toast.service';
import { ErrorMessages } from '../../../../core/utils/error-messages';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';


@Component({
  selector: 'app-car-document-upload',
  standalone: true,
  
imports: [CommonModule, ReactiveFormsModule],

  templateUrl: './car-document-upload.html',
  styleUrl: './car-document-upload.css',
})
export class CarDocumentUpload {

  @Output() uploaded = new EventEmitter<void>();
  @Input() carId!: string;
  selectedFile: File | null = null;
  @Input() typeFileUpload: string | undefined;

  constructor(private carsService: CarsService, private toast: ToastService) { }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.selectedFile = input.files?.[0] ?? null;
  }

  form = new FormGroup({
    typeFileUpload: new FormControl('')
  });


  submit(): void {
    if (!this.selectedFile) return;
    if (!this.carId) return;

    const formData = new FormData();

    formData.append('file', this.selectedFile, this.selectedFile.name);
    formData.append('title', this.form.value.typeFileUpload ?? '');
    formData.append('documentType', 'inspection');
    formData.append('description', 'Documento subido desde Angular');

    console.log('Uploading to:', this.carId);
    console.log('File:', formData.get('file'));

    this.carsService.uploadDocument(this.carId, formData).subscribe({
      next: res => {
        this.toast.success('Documento subido correctamente');
        this.selectedFile = null;
        this.uploaded.emit();
      },
      error: err => {
        const message = ErrorMessages.getMessage(err);
        this.toast.error(message);
      }
    });
  }
}