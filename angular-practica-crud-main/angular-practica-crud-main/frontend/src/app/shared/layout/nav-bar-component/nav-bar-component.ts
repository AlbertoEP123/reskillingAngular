import { Component, destroyPlatform, effect, signal } from '@angular/core';
import { Router, NavigationEnd, RouterOutlet, RouterLink } from '@angular/router';
import { BrandResponse } from '../../models/brand-response-model';
import { BrandsService } from '../../../core/services/brand.service';
import { LoginAuthService } from '../../../core/services/login.auth.service';



@Component({
  selector: 'app-nav-bar-component',
  standalone: true,
  templateUrl: './nav-bar-component.html',
  imports: [],
  styleUrls: ['./nav-bar-component.css']
})

export class NavBarComponent {


  selectedBrand = signal<{ id: string; name: string } | null>(null);
  selectedModel = signal<{ id: string; name: string } | null>(null);
  models = signal<BrandResponse[]>([]);


  constructor(
    private router: Router,
    private brandsService: BrandsService,
    private lgnService: LoginAuthService
  ) {
    effect(() => {
      const model = this.selectedModel();
      if (!model) return;
      this.router.navigate([], {
        queryParams: { modelId: model.id },
        queryParamsHandling: 'merge',
        replaceUrl: true
      });
    });
  }
  onModelChange(model: { id: string; name: string; } | null) {
    this.selectedModel.set(model)
  }

  onBrandChange(brand: { id: string; name: string }) {
    this.selectedBrand.set(brand);
    this.selectedModel.set(null);
    this.models.set([]);

    this.brandsService.getModels(brand.id).subscribe(models => {
      this.models.set(models);
    });

    this.router.navigate([], {
      queryParams: { brandId: brand.id },
      queryParamsHandling: 'merge'
    });
  }

  clearBrandChange() {
    this.selectedBrand.set(null)
    this.models.set([]);
    this.selectedModel.set(null);

    this.router.navigate(['/home'], {
      queryParams: { brandId: null, modelId: null }
    });
  }
 logOut() {
  this.lgnService.logout().subscribe({
    next: () => {
      this.router.navigate(['/login'],);
    },
    error: () => console.log('Logout failed')
  });
}

}