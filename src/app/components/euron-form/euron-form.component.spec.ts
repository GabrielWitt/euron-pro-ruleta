import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EuronFormComponent } from './euron-form.component';

describe('EuronFormComponent', () => {
  let component: EuronFormComponent;
  let fixture: ComponentFixture<EuronFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EuronFormComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EuronFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
