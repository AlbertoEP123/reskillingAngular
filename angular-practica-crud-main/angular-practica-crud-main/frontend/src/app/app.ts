import { Component, signal } from '@angular/core';
import { provideRouter, RouterModule, RouterOutlet } from '@angular/router';
import { Home } from './features/cars/pages/home/home-component';
import { routes } from './app.routes';
import { ToastContainerComponent } from './shared/components/toast.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterModule, ToastContainerComponent],
  templateUrl: './app.html',
  styleUrls: ['./app.css'],
})
export class App {
  protected readonly title = signal('frontend');
}
