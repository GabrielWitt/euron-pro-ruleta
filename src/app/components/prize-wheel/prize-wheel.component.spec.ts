import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PrizeWheelComponent } from './prize-wheel.component';

describe('PrizeWheelComponent', () => {
  let component: PrizeWheelComponent;
  let fixture: ComponentFixture<PrizeWheelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PrizeWheelComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PrizeWheelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
