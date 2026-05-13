import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="toast-container position-fixed top-0 end-0 p-3">
      @for (toast of toastService.toastList(); track toast.id) {
        <div
          class="toast show mb-2 text-white"
          [ngClass]="toast.type">
          <div class="toast-body d-flex justify-content-between">
            {{ toast.message }}
            <button class="btn-close btn-close-white"
                    (click)="toastService.remove(toast.id)">
            </button>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .toast.success { background-color:#198754 }
    .toast.error { background-color:#dc3545 }
    .toast.warning { background-color:#ffc107; color:#000 }
    .toast.info { background-color:#0d6efd }
  `]
})
export class ToastContainerComponent {
  toastService = inject(ToastService);
}