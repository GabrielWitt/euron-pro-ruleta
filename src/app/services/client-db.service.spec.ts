import { TestBed } from '@angular/core/testing';

import { ClientDBService } from './client-db.service';

describe('ClientDBService', () => {
  let service: ClientDBService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ClientDBService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
