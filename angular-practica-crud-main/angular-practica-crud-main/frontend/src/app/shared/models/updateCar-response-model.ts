interface UpdateCar {
  brandId: string;
  modelId: string;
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
  }[];
}
``