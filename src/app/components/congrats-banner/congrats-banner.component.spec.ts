import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CongratsBannerComponent } from './congrats-banner.component';

describe('CongratsBannerComponent', () => {
  let component: CongratsBannerComponent;
  let fixture: ComponentFixture<CongratsBannerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CongratsBannerComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CongratsBannerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
