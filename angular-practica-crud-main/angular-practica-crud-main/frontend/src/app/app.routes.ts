import { Routes } from '@angular/router';
import { Home } from './features/cars/pages/home/home-component';
import { DetailComponent } from './features/cars/pages/detailCar/detail-component';
import { LayoutComponent } from './shared/layout/layout-component';
import { Logincomponent } from './features/auth/logincomponent/logincomponent';
import { GuardRoute } from './core/guards/guard.routes';
import { CreateCarCompontent } from './features/cars/pages/create-car/create-car';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: 'login',
    component: Logincomponent
  },
  {
    path: '',
    component: LayoutComponent,
    children: [
      {
        path: 'home',
        component: Home,
        canActivate: [GuardRoute]
      },
    ]
  }, 
  {
    path: 'car/:id',
    component: DetailComponent,
    canActivate: [GuardRoute]
  },
  {
    path: 'createCar',
    component: CreateCarCompontent,
    canActivate: [GuardRoute]
  }

];