import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SelecttoplayComponent } from './selecttoplay.component';

describe('SelecttoplayComponent', () => {
  let component: SelecttoplayComponent;
  let fixture: ComponentFixture<SelecttoplayComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SelecttoplayComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SelecttoplayComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
