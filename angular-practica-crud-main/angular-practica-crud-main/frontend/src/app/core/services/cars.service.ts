import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Car } from '../../shared/models/car-model';
import { CarResponse } from '../../shared/models/car-response-model'

@Injectable({
  providedIn: 'root',
})
export class CarsService {


  private readonly baseUrl = 'http://localhost:3000/cars';

  constructor(private http: HttpClient) { console.log('HttpClient injected:', this.http); }

  getCars(page = 1, limit = 27) {
    return this.http.get<any>(
      `${this.baseUrl}?page=${page}&limit=${limit}`, { withCredentials: true }
    );
  }


getCarExportExcel(
  page = 1,
  limit = 10,
  brandId?: string,
  modelId?: string,
  sortBy = 'brand',
  sortOrder = 'asc'
): Observable<Blob> {

  let params = new HttpParams()
    .set('page', page.toString())
    .set('limit', limit.toString())
    .set('sortBy', sortBy)
    .set('sortOrder', sortOrder);

  if (brandId) {
    params = params.set('brandId', brandId);
  }

  if (modelId) {
    params = params.set('modelId', modelId);
  }

  return this.http.get<Blob>(
    `${this.baseUrl}/export/excel`,
    {
      params,
      withCredentials: true,
      responseType: 'blob' as 'json'
    }
  );
}


  getCarsByBrandId(brandId: string, limit = 27): Observable<CarResponse> {
    const params = new HttpParams()
      .set('brandId', brandId)
      .set('limit', limit)
    return this.http.get<CarResponse>(this.baseUrl, { params, withCredentials: true });
  }

  uploadDocument(carId: string, formData: FormData): Observable<Car> {
    return this.http.post<Car>(`${this.baseUrl}/${carId}/document`, formData, { withCredentials: true });
  }
  getCarById(id: string): Observable<Car> {
    return this.http.get<Car>(`${this.baseUrl}/${id}`, { withCredentials: true });
  }
  updateCar(id: string, payload: any) {
    return this.http.put<Car>(`${this.baseUrl}/${id}`, payload, { withCredentials: true });
  }
  deleteFile(carId: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${carId}/document`, { withCredentials: true });
  }
  deleteCar(carId: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${carId}`, { withCredentials: true });
  }

  downloadDocument(carId: string) {
    return this.http.get(
      `http://localhost:3000/cars/${carId}/document`,
      { withCredentials: true }
    );
  }

  downloadDocumentFile(carId: string) {
    return this.http.get(
      `http://localhost:3000/cars/${carId}/document/download`,
      { responseType: 'blob', withCredentials: true }
    );
  }

  getDocuments(carId: string) {
    return this.http.get<Car>(`${this.baseUrl}/${carId}/document/download`, { withCredentials: true }).pipe(
      map((response: any) => {
        const documents = response.documents || [];
        return documents;
      })
    );
  }
  createCar(payload: any) {
    return this.http.post<Car>(
      this.baseUrl,
      payload,
      {
        withCredentials :true,
        headers: {
          'Content-Type': 'application/json'
        }
      }
    );
  }
}