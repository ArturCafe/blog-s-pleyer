import { TestBed } from '@angular/core/testing';

import { CategoryaudiService } from './categoryaudi.service';

describe('CategoryaudiService', () => {
  let service: CategoryaudiService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CategoryaudiService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
