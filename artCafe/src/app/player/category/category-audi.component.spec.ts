import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CategoryAudiComponent } from './category-audi.component';

describe('CategoryAudiComponent', () => {
  let component: CategoryAudiComponent;
  let fixture: ComponentFixture<CategoryAudiComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CategoryAudiComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CategoryAudiComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
