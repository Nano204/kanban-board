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
import { BoardsService } from './boards.service';

describe('BoardsService', () => {
  let service: BoardsService;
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
    service = TestBed.inject(BoardsService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    TestBed.resetTestingModule();
  });

  it('should list boards via GET /boards', () => {
    const mockBoards = [{ id: '1', title: 'Roadmap' }];
    service.listBoards().subscribe((boards) => {
      expect(boards).toEqual(mockBoards);
    });

    const req = httpMock.expectOne(`${baseUrl}/boards`);
    expect(req.request.method).toBe('GET');
    req.flush(mockBoards);
  });

  it('should get a board via GET /boards/:boardId', () => {
    const mockBoard = { id: 'b1', title: 'Sprint 1', columns: [] };
    service.getBoard('b1').subscribe((board) => {
      expect(board).toEqual(mockBoard);
    });

    const req = httpMock.expectOne(`${baseUrl}/boards/b1`);
    expect(req.request.method).toBe('GET');
    req.flush(mockBoard);
  });

  it('should create a board via POST /boards', () => {
    const payload = { title: 'New Board', description: 'Desc' };
    const mockCreated = { id: 'b2', ...payload };
    service.createBoard(payload).subscribe((board) => {
      expect(board).toEqual(mockCreated);
    });

    const req = httpMock.expectOne(`${baseUrl}/boards`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush(mockCreated);
  });

  it('should update a board via PATCH /boards/:boardId', () => {
    const payload = { title: 'Renamed Board' };
    const mockUpdated = { id: 'b1', title: 'Renamed Board' };
    service.updateBoard('b1', payload).subscribe((board) => {
      expect(board).toEqual(mockUpdated);
    });

    const req = httpMock.expectOne(`${baseUrl}/boards/b1`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual(payload);
    req.flush(mockUpdated);
  });

  it('should delete a board via DELETE /boards/:boardId', () => {
    let completed = false;
    service.deleteBoard('b1').subscribe(() => {
      completed = true;
    });

    const req = httpMock.expectOne(`${baseUrl}/boards/b1`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null, { status: 204, statusText: 'No Content' });
    expect(completed).toBe(true);
  });
});
