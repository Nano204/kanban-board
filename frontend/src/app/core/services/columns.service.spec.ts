import 'zone.js';
import 'zone.js/testing';
import '@angular/compiler';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import {
  BrowserDynamicTestingModule,
  platformBrowserDynamicTesting,
} from '@angular/platform-browser-dynamic/testing';
import { afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { API_BASE_URL } from '../config/api.config';
import { ColumnsService } from './columns.service';

describe('ColumnsService', () => {
  let service: ColumnsService;
  let httpMock: HttpTestingController;
  const baseUrl = 'http://localhost:3000/api/v1';

  beforeAll(() => {
    try {
      TestBed.initTestEnvironment(
        BrowserDynamicTestingModule,
        platformBrowserDynamicTesting()
      );
    } catch {
      // Already initialized
    }
  });

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: API_BASE_URL, useValue: baseUrl },
      ],
    });
    service = TestBed.inject(ColumnsService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    TestBed.resetTestingModule();
  });

  it('should create a column via POST /boards/:boardId/columns', () => {
    const payload = { title: 'QA Review', position: 2 };
    const mockColumn = { id: 'col-3', board_id: 'b1', ...payload };

    service.createColumn('b1', payload).subscribe((column) => {
      expect(column).toEqual(mockColumn);
    });

    const req = httpMock.expectOne(`${baseUrl}/boards/b1/columns`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush(mockColumn);
  });

  it('should update a column via PATCH /columns/:columnId', () => {
    const payload = { title: 'Ready for Dev', position: 1 };
    const mockUpdated = { id: 'col-1', board_id: 'b1', ...payload };

    service.updateColumn('col-1', payload).subscribe((column) => {
      expect(column).toEqual(mockUpdated);
    });

    const req = httpMock.expectOne(`${baseUrl}/columns/col-1`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual(payload);
    req.flush(mockUpdated);
  });

  it('should delete a column via DELETE /columns/:columnId', () => {
    let completed = false;
    service.deleteColumn('col-1').subscribe(() => {
      completed = true;
    });

    const req = httpMock.expectOne(`${baseUrl}/columns/col-1`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null, { status: 204, statusText: 'No Content' });
    expect(completed).toBe(true);
  });
});
