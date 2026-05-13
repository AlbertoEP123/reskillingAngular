import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CarDocumentUpload } from './car-document-upload';

describe('CarDocumentUpload', () => {
  let component: CarDocumentUpload;
  let fixture: ComponentFixture<CarDocumentUpload>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CarDocumentUpload],
    }).compileComponents();

    fixture = TestBed.createComponent(CarDocumentUpload);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
