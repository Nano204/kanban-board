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

describe('BoardDetailComponent — QA Manual Visual, Token & State Fidelity (issue-004)', () => {
  let fixture: ComponentFixture<BoardDetailComponent>;
  let httpMock: HttpTestingController;
  let componentCss = '';
  let globalStylesCss = '';
  const boardId = '22222222-2222-4222-8222-222222222222';

  const makeBoardPayload = (
    columns: Array<{
      id: string;
      title: string;
      position: number;
      cards?: Array<{ id: string; title: string; priority?: string }>;
    }>,
  ) => ({
    id: boardId,
    title: 'Product Roadmap Q4',
    description: 'Core platform milestones, API integrations, and release readiness tasks.',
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
    globalStylesCss = await readFile(resolve(FRONTEND_ROOT, 'src/styles.css'), 'utf8');
    await resolveComponentResources(async (url: string) => {
      const target = resolve(BOARD_DETAIL_DIR, url);
      const content = await readFile(target, 'utf8');
      if (url.endsWith('.css')) {
        componentCss = content;
      }
      return content;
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

  function initWithBoard(
    columns: Array<{
      id: string;
      title: string;
      position: number;
      cards?: Array<{ id: string; title: string; priority?: string }>;
    }>,
  ) {
    fixture.detectChanges();
    const req = httpMock.expectOne(`http://localhost:3000/api/v1/boards/${boardId}`);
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

  it('uses design tokens from specs/tokens.css without hardcoded palette overrides', () => {
    const combinedCss = `${globalStylesCss}\n${componentCss}`;

    const requiredTokens = [
      '--color-bg-app',
      '--color-bg-column',
      '--color-bg-surface',
      '--color-border-subtle',
      '--color-border-default',
      '--color-border-focus',
      '--color-text-primary',
      '--color-text-secondary',
      '--color-text-muted',
      '--color-primary',
      '--color-danger',
      '--space-2',
      '--space-3',
      '--space-4',
      '--space-6',
      '--radius-sm',
      '--radius-md',
      '--shadow-card',
      '--shadow-modal',
    ];

    for (const token of requiredTokens) {
      expect(combinedCss).toContain(token);
    }

    // Verify responsive breakpoint parity with board-detail-v1.html (@media (max-width: 640px))
    expect(componentCss).toContain('@media (max-width: 640px)');
    expect(componentCss).toContain('.columns-canvas');
    expect(componentCss).toContain('.kanban-column');
  });

  it('State 1 (Loading): renders skeleton columns with aria-busy="true" while fetching', () => {
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;

    const loadingRegion = el.querySelector('[aria-busy="true"]');
    expect(loadingRegion).toBeTruthy();
    expect(loadingRegion?.getAttribute('aria-label')).toBe('Loading columns');

    const skeletons = el.querySelectorAll('.skeleton-column');
    expect(skeletons.length).toBeGreaterThanOrEqual(3);
    expect(el.querySelector('[role="alert"]')).toBeNull();
    expect(el.querySelector('.empty-columns-state')).toBeNull();

    // Flush pending request so afterEach httpMock.verify() succeeds
    const req = httpMock.expectOne(`http://localhost:3000/api/v1/boards/${boardId}`);
    req.flush(makeBoardPayload([]));
  });

  it('State 2 (Populated): matches board-detail-v1.html landmarks, column structure, card count badges, and ARIA labels', () => {
    initWithBoard([
      {
        id: 'col-1',
        title: 'To Do',
        position: 0,
        cards: [
          { id: 'c1', title: 'Define PostgreSQL column ordering index', priority: 'high' },
          { id: 'c2', title: 'Draft API contract tests', priority: 'medium' },
        ],
      },
      {
        id: 'col-2',
        title: 'In Progress',
        position: 1,
        cards: [],
      },
      {
        id: 'col-3',
        title: 'Done',
        position: 2,
        cards: [{ id: 'c3', title: 'Board CRUD', priority: 'low' }],
      },
    ]);

    const el: HTMLElement = fixture.nativeElement;

    // Board Detail Header
    const header = el.querySelector('.detail-header');
    expect(header).toBeTruthy();
    expect(header?.querySelector('.back-link')?.textContent).toContain('Back to Boards');
    expect(header?.querySelector('h2')?.textContent?.trim()).toBe('Product Roadmap Q4');
    expect(header?.querySelector('.detail-header-actions')).toBeTruthy();

    // Columns Canvas landmark
    const canvas = el.querySelector('.columns-canvas');
    expect(canvas).toBeTruthy();

    const columnEls = Array.from(el.querySelectorAll('article.kanban-column'));
    expect(columnEls.length).toBe(3);
    expect(columnEls[0].getAttribute('aria-label')).toBe('Column To Do');
    expect(columnEls[1].getAttribute('aria-label')).toBe('Column In Progress');
    expect(columnEls[2].getAttribute('aria-label')).toBe('Column Done');

    // Count badges and empty-cards state
    const badges = Array.from(el.querySelectorAll('.column-count-badge')).map((b) =>
      b.textContent?.trim(),
    );
    expect(badges).toEqual(['2', '0', '1']);
    expect(columnEls[1].querySelector('.column-empty-cards')?.textContent).toContain(
      'No cards in this column',
    );

    // Drag handle & middle column move controls
    expect(columnEls[0].querySelector('.drag-handle')).toBeTruthy();
    const middleLeft = el.querySelector<HTMLButtonElement>('button[aria-label="Move In Progress left"]');
    const middleRight = el.querySelector<HTMLButtonElement>('button[aria-label="Move In Progress right"]');
    expect(middleLeft?.disabled).toBe(false);
    expect(middleRight?.disabled).toBe(false);

    // Disabled + Add Card placeholder (deferred to issue-005)
    const addCardPlaceholders = Array.from(
      el.querySelectorAll<HTMLButtonElement>('button.add-card-placeholder'),
    );
    expect(addCardPlaceholders.length).toBe(3);
    expect(addCardPlaceholders.every((btn) => btn.disabled)).toBe(true);

    // + Add Column slot
    expect(el.querySelector('.add-column-slot .add-column-trigger')?.textContent).toContain(
      '+ Add Column',
    );
  });

  it('State 3 (Empty): shows empty state and transitions to add-column form on CTA click', () => {
    initWithBoard([]);
    const el: HTMLElement = fixture.nativeElement;

    const emptyState = el.querySelector('.empty-columns-state');
    expect(emptyState).toBeTruthy();
    expect(emptyState?.querySelector('h3')?.textContent).toContain('no columns');

    const ctaBtn = emptyState?.querySelector<HTMLButtonElement>('button.btn-primary');
    expect(ctaBtn?.textContent).toContain('+ Add Column');
    ctaBtn!.click();
    fixture.detectChanges();

    expect(el.querySelector('form.add-column-form')).toBeTruthy();
  });

  it('State 4 (Error): renders role="alert" error panel and recovers on Retry click', () => {
    fixture.detectChanges();
    const failReq = httpMock.expectOne(`http://localhost:3000/api/v1/boards/${boardId}`);
    failReq.flush({ message: 'Database unavailable' }, { status: 500, statusText: 'Server Error' });
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    const alert = el.querySelector('.error-columns-state[role="alert"]');
    expect(alert).toBeTruthy();

    const retryBtn = Array.from(alert!.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Retry'),
    );
    expect(retryBtn).toBeTruthy();
    retryBtn!.click();
    fixture.detectChanges();

    const retryReq = httpMock.expectOne(`http://localhost:3000/api/v1/boards/${boardId}`);
    retryReq.flush(makeBoardPayload([{ id: 'col-1', title: 'To Do', position: 0 }]));
    fixture.detectChanges();

    expect(el.querySelector('.error-columns-state[role="alert"]')).toBeNull();
    expect(el.querySelectorAll('.kanban-column').length).toBe(1);
  });

  it('validates inline Add Column cancel & whitespace guard, and Delete Column cancel & last-column empty transition', async () => {
    initWithBoard([{ id: 'col-1', title: 'To Do', position: 0 }]);
    const el: HTMLElement = fixture.nativeElement;

    // Open and cancel Add Column form
    const trigger = el.querySelector<HTMLButtonElement>('.add-column-trigger');
    trigger!.click();
    fixture.detectChanges();
    const form = el.querySelector<HTMLFormElement>('form.add-column-form');
    expect(form).toBeTruthy();

    // Whitespace-only submit should not fire POST
    const input = form!.querySelector<HTMLInputElement>('input');
    await setInputValue(input!, '   ');
    form!.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    fixture.detectChanges();
    httpMock.expectNone(`http://localhost:3000/api/v1/boards/${boardId}/columns`);

    const cancelAdd = Array.from(form!.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === 'Cancel',
    );
    cancelAdd!.click();
    fixture.detectChanges();
    expect(el.querySelector('form.add-column-form')).toBeNull();

    // Open Delete Column modal and Cancel
    el.querySelector<HTMLButtonElement>('button[aria-label="Delete To Do"]')!.click();
    fixture.detectChanges();
    const dialog = el.querySelector('[role="dialog"][aria-modal="true"]');
    expect(dialog).toBeTruthy();
    expect(dialog?.textContent).toContain('To Do');

    const cancelDelete = Array.from(dialog!.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === 'Cancel',
    );
    cancelDelete!.click();
    fixture.detectChanges();
    expect(el.querySelector('[role="dialog"]')).toBeNull();

    // Re-open Delete Column modal and Confirm -> transitions to Empty state
    el.querySelector<HTMLButtonElement>('button[aria-label="Delete To Do"]')!.click();
    fixture.detectChanges();
    const confirmDelete = Array.from(el.querySelectorAll('[role="dialog"] button')).find(
      (b) => b.textContent?.trim() === 'Delete Column',
    );
    confirmDelete!.click();
    fixture.detectChanges();

    const delReq = httpMock.expectOne('http://localhost:3000/api/v1/columns/col-1');
    expect(delReq.request.method).toBe('DELETE');
    delReq.flush(null, { status: 204, statusText: 'No Content' });
    fixture.detectChanges();

    expect(el.querySelector('.empty-columns-state')).toBeTruthy();
  });

  it('supports Rename Board and Delete Board accessible modals from detail header', () => {
    initWithBoard([{ id: 'col-1', title: 'To Do', position: 0 }]);
    const el: HTMLElement = fixture.nativeElement;

    const headerActions = el.querySelector('.detail-header-actions');
    const renameBoardBtn = Array.from(headerActions!.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === 'Rename',
    );
    expect(renameBoardBtn).toBeTruthy();
    renameBoardBtn!.click();
    fixture.detectChanges();

    const renameDialog = el.querySelector('[role="dialog"][aria-modal="true"]');
    expect(renameDialog).toBeTruthy();
    expect(renameDialog?.textContent).toContain('Rename Board');

    const cancelRename = Array.from(renameDialog!.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === 'Cancel',
    );
    cancelRename!.click();
    fixture.detectChanges();
    expect(el.querySelector('[role="dialog"]')).toBeNull();

    const deleteBoardBtn = Array.from(headerActions!.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === 'Delete',
    );
    expect(deleteBoardBtn).toBeTruthy();
    deleteBoardBtn!.click();
    fixture.detectChanges();

    const deleteDialog = el.querySelector('[role="dialog"][aria-modal="true"]');
    expect(deleteDialog).toBeTruthy();
    expect(deleteDialog?.textContent).toContain('Delete Board');
  });
});
