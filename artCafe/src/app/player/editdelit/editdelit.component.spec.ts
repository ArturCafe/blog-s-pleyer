import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EditdelitComponent } from './editdelit.component';

describe('EditdelitComponent', () => {
  let component: EditdelitComponent;
  let fixture: ComponentFixture<EditdelitComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditdelitComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EditdelitComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
