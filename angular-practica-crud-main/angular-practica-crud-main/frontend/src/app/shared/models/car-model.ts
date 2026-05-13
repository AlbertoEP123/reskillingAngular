export interface Car {
  id: string;
  imageUrl: string;

  brand: {
    id: string;
    name: string;
  };

  model: {
    id: string;
    name: string;
  };

  carDetails: {
    availability: boolean;
    currency: string;
    licensePlate: string;
    manufactureYear: number;
    mileage: number;
    price: number;
    registrationDate: string; 
    color: string;
    description: string;
    imageUrl: string;
  }[];

  total: number;
}