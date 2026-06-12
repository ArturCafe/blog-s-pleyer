import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AuduioIdComponent } from './auduio-id.component';

describe('AuduioIdComponent', () => {
  let component: AuduioIdComponent;
  let fixture: ComponentFixture<AuduioIdComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AuduioIdComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AuduioIdComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
