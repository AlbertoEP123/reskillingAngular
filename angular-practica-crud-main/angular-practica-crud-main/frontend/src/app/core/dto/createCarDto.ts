export interface CreateCarDto {
  brandId: string;
  modelId: string;
  carDetails: CarDetailDto[];
}
export interface CarDetailDto {
  registrationDate: string;     
  mileage: number;
  price: number;
  manufactureYear: number;
  currency: 'EUR' | 'USD' | 'GBP';
  availability: boolean;
  color: string;
  description?: string;
  licensePlate: string;
}
