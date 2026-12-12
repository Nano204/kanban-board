import 'zone.js';
import 'zone.js/testing';
import '@angular/compiler';
import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ɵresolveComponentResources as resolveComponentResources } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  BrowserDynamicTestingModule,
  platformBrowserDynamicTesting,
} from '@angular/platform-browser-dynamic/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { API_BASE_URL } from '../../src/app/core/config/api.config';
import { BoardDetailComponent } from '../../src/app/features/boards/board-detail/board-detail.component';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const FRONTEND_ROOT = resolve(__dirname, '../..');
const BOARD_DETAIL_DIR = resolve(FRONTEND_ROOT, 'src/app/features/boards/board-detail');

let testEnvInitialized = false;
function ensureTestEnv() {
  if (!testEnvInitialized) {
    TestBed.initTestEnvironment(BrowserDynamicTestingModule, platformBrowserDynamicTesting());
    testEnvInitialized = true;
  }
}

describe('BoardDetailComponent — Columns CRUD & Ordering UI (issue-004)', () => {
  let fixture: ComponentFixture<BoardDetailComponent>;
  let httpMock: HttpTestingController;
  const boardId = '11111111-1111-4111-8111-111111111111';

  const makeBoardPayload = (columns: Array<{ id: string; title: string; position: number; cards?: unknown[] }>) => ({
    id: boardId,
    title: 'Product Roadmap Q4',
    description: 'Core platform milestones',
    created_at: '2026-12-12T00:00:00.000Z',
    updated_at: '2026-12-12T00:00:00.000Z',
    columns: columns.map((c) => ({
      id: c.id,
      board_id: boardId,
      title: c.title,
      position: c.position,
      created_at: '2026-12-12T00:00:00.000Z',
      updated_at: '2026-12-12T00:00:00.000Z',
      cards: c.cards ?? [],
    })),
  });

  beforeAll(async () => {
    ensureTestEnv();
    await resolveComponentResources(async (url: string) => {
      const target = resolve(BOARD_DETAIL_DIR, url);
      return readFile(target, 'utf8');
    });
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BoardDetailComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        { provide: API_BASE_URL, useValue: 'http://localhost:3000/api/v1' },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: { paramMap: convertToParamMap({ boardId }) },
            paramMap: {
              subscribe: (fn: (m: ReturnType<typeof convertToParamMap>) => void) => {
                fn(convertToParamMap({ boardId }));
                return { unsubscribe: () => {} };
              },
            },
          },
        },
      ],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(BoardDetailComponent);
  });

  afterEach(() => {
    httpMock.verify();
    TestBed.resetTestingModule();
  });

  function initWithBoard(columns: Array<{ id: string; title: string; position: number; cards?: unknown[] }>) {
    fixture.detectChanges();
    const req = httpMock.expectOne(`http://localhost:3000/api/v1/boards/${boardId}`);
    expect(req.request.method).toBe('GET');
    req.flush(makeBoardPayload(columns));
    fixture.detectChanges();
  }

  async function setInputValue(input: HTMLInputElement, value: string) {
    await fixture.whenStable();
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
    fixture.detectChanges();
    await fixture.whenStable();
  }

  it('renders populated columns in position order with boundary move buttons disabled', () => {
    initWithBoard([
      { id: 'col-1', title: 'To Do', position: 0, cards: [{ id: 'card-1', title: 'Task A' }] },
      { id: 'col-2', title: 'In Progress', position: 1, cards: [] },
      { id: 'col-3', title: 'Done', position: 2, cards: [] },
    ]);

    const el: HTMLElement = fixture.nativeElement;
    const titles = Array.from(el.querySelectorAll('.column-title')).map((n) => n.textContent?.trim());
    expect(titles).toEqual(['To Do', 'In Progress', 'Done']);

    const moveToDoLeft = el.querySelector<HTMLButtonElement>('button[aria-label="Move To Do left"]');
    const moveToDoRight = el.querySelector<HTMLButtonElement>('button[aria-label="Move To Do right"]');
    const moveDoneRight = el.querySelector<HTMLButtonElement>('button[aria-label="Move Done right"]');

    expect(moveToDoLeft?.disabled).toBe(true);
    expect(moveToDoRight?.disabled).toBe(false);
    expect(moveDoneRight?.disabled).toBe(true);
  });

  it('renders empty state when board has no columns', () => {
    initWithBoard([]);

    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('no columns');
    const addBtn = Array.from(el.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Add Column'),
    );
    expect(addBtn).toBeTruthy();
  });

  it('renders error state when board fetch fails', () => {
    fixture.detectChanges();
    const req = httpMock.expectOne(`http://localhost:3000/api/v1/boards/${boardId}`);
    req.flush({ message: 'Server error' }, { status: 500, statusText: 'Internal Server Error' });
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    const alert = el.querySelector('[role="alert"]');
    expect(alert).toBeTruthy();
  });

  it('adds a new column via inline form and POST /boards/:boardId/columns', async () => {
    initWithBoard([{ id: 'col-1', title: 'To Do', position: 0 }]);
    const el: HTMLElement = fixture.nativeElement;

    const trigger = Array.from(el.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('+ Add Column'),
    );
    expect(trigger).toBeTruthy();
    trigger!.click();
    fixture.detectChanges();

    const form = el.querySelector<HTMLFormElement>('form.add-column-form');
    expect(form).toBeTruthy();
    const input = form!.querySelector<HTMLInputElement>('input');
    expect(input).toBeTruthy();
    await setInputValue(input!, 'QA Review');

    const submitBtn = form!.querySelector<HTMLButtonElement>('button[type="submit"]');
    expect(submitBtn).toBeTruthy();
    submitBtn!.click();
    fixture.detectChanges();

    const postReq = httpMock.expectOne(`http://localhost:3000/api/v1/boards/${boardId}/columns`);
    expect(postReq.request.method).toBe('POST');
    expect(postReq.request.body).toMatchObject({ title: 'QA Review' });
    postReq.flush({
      id: 'col-new',
      board_id: boardId,
      title: 'QA Review',
      position: 1,
      created_at: '2026-12-12T00:00:00.000Z',
      updated_at: '2026-12-12T00:00:00.000Z',
      cards: [],
    });
    fixture.detectChanges();

    const titles = Array.from(el.querySelectorAll('.column-title')).map((n) => n.textContent?.trim());
    expect(titles).toEqual(['To Do', 'QA Review']);
  });

  it('renames an existing column via PATCH /columns/:columnId', async () => {
    initWithBoard([{ id: 'col-1', title: 'To Do', position: 0 }]);
    const el: HTMLElement = fixture.nativeElement;

    const renameBtn = el.querySelector<HTMLButtonElement>('button[aria-label="Rename To Do"]');
    expect(renameBtn).toBeTruthy();
    renameBtn!.click();
    fixture.detectChanges();

    const form = el.querySelector<HTMLFormElement>('form.column-rename-form');
    expect(form).toBeTruthy();
    const input = form!.querySelector<HTMLInputElement>('input');
    expect(input).toBeTruthy();
    await setInputValue(input!, 'Backlog');

    const submitBtn = form!.querySelector<HTMLButtonElement>('button[type="submit"]');
    expect(submitBtn).toBeTruthy();
    submitBtn!.click();
    fixture.detectChanges();

    const patchReq = httpMock.expectOne('http://localhost:3000/api/v1/columns/col-1');
    expect(patchReq.request.method).toBe('PATCH');
    expect(patchReq.request.body).toMatchObject({ title: 'Backlog' });
    patchReq.flush({
      id: 'col-1',
      board_id: boardId,
      title: 'Backlog',
      position: 0,
      created_at: '2026-12-12T00:00:00.000Z',
      updated_at: '2026-12-12T00:00:01.000Z',
    });
    fixture.detectChanges();

    const titles = Array.from(el.querySelectorAll('.column-title')).map((n) => n.textContent?.trim());
    expect(titles).toEqual(['Backlog']);
  });

  it('reorders columns via move-right button and PATCH /columns/:columnId', () => {
    initWithBoard([
      { id: 'col-1', title: 'To Do', position: 0 },
      { id: 'col-2', title: 'In Progress', position: 1 },
    ]);
    const el: HTMLElement = fixture.nativeElement;

    const moveRightBtn = el.querySelector<HTMLButtonElement>('button[aria-label="Move To Do right"]');
    expect(moveRightBtn).toBeTruthy();
    moveRightBtn!.click();
    fixture.detectChanges();

    const patchReq = httpMock.expectOne('http://localhost:3000/api/v1/columns/col-1');
    expect(patchReq.request.method).toBe('PATCH');
    expect(patchReq.request.body).toMatchObject({ position: 1 });
    patchReq.flush({
      id: 'col-1',
      board_id: boardId,
      title: 'To Do',
      position: 1,
      created_at: '2026-12-12T00:00:00.000Z',
      updated_at: '2026-12-12T00:00:01.000Z',
    });
    fixture.detectChanges();

    const titles = Array.from(el.querySelectorAll('.column-title')).map((n) => n.textContent?.trim());
    expect(titles).toEqual(['In Progress', 'To Do']);
  });

  it('deletes a column after confirmation via DELETE /columns/:columnId', () => {
    initWithBoard([
      { id: 'col-1', title: 'To Do', position: 0 },
      { id: 'col-2', title: 'Done', position: 1 },
    ]);
    const el: HTMLElement = fixture.nativeElement;

    const deleteBtn = el.querySelector<HTMLButtonElement>('button[aria-label="Delete To Do"]');
    expect(deleteBtn).toBeTruthy();
    deleteBtn!.click();
    fixture.detectChanges();

    const confirmBtn = Array.from(el.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === 'Delete Column',
    );
    expect(confirmBtn).toBeTruthy();
    confirmBtn!.click();
    fixture.detectChanges();

    const delReq = httpMock.expectOne('http://localhost:3000/api/v1/columns/col-1');
    expect(delReq.request.method).toBe('DELETE');
    delReq.flush(null, { status: 204, statusText: 'No Content' });
    fixture.detectChanges();

    const titles = Array.from(el.querySelectorAll('.column-title')).map((n) => n.textContent?.trim());
    expect(titles).toEqual(['Done']);
  });
});
