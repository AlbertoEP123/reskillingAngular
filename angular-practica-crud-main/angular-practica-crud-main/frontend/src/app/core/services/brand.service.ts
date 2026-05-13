import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { BrandResponse } from '../../shared/models/brand-response-model';

@Injectable({ providedIn: 'root' })
export class BrandsService {
  constructor(private http: HttpClient) { }

  getModels(brandId: string) {
    return this.http.get<BrandResponse[]>(
      `http://localhost:3000/brands/${brandId}/models`, { withCredentials : true }
    );
  }
}





