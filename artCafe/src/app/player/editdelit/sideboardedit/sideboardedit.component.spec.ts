import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SideboardeditComponent } from './sideboardedit.component';

describe('SideboardeditComponent', () => {
  let component: SideboardeditComponent;
  let fixture: ComponentFixture<SideboardeditComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SideboardeditComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SideboardeditComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
