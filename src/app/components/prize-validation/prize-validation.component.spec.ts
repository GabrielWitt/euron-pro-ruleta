import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PrizeValidationComponent } from './prize-validation.component';

describe('PrizeValidationComponent', () => {
  let component: PrizeValidationComponent;
  let fixture: ComponentFixture<PrizeValidationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PrizeValidationComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PrizeValidationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
