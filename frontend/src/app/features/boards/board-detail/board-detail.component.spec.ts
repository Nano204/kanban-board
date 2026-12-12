import 'zone.js';
import 'zone.js/testing';
import '@angular/compiler';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { ɵresolveComponentResources as resolveComponentResources } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  BrowserDynamicTestingModule,
  platformBrowserDynamicTesting,
} from '@angular/platform-browser-dynamic/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { Subject, of, throwError } from 'rxjs';
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { BoardsService } from '../../../core/services/boards.service';
import { ColumnsService } from '../../../core/services/columns.service';
import { BoardDetailComponent } from './board-detail.component';

describe('BoardDetailComponent', () => {
  let boardsServiceMock: {
    getBoard: ReturnType<typeof vi.fn>;
    updateBoard: ReturnType<typeof vi.fn>;
    deleteBoard: ReturnType<typeof vi.fn>;
  };

  let columnsServiceMock: {
    createColumn: ReturnType<typeof vi.fn>;
    updateColumn: ReturnType<typeof vi.fn>;
    deleteColumn: ReturnType<typeof vi.fn>;
  };

  beforeAll(async () => {
    try {
      TestBed.initTestEnvironment(
        BrowserDynamicTestingModule,
        platformBrowserDynamicTesting()
      );
    } catch {
      // Already initialized
    }
    await resolveComponentResources((url) =>
      readFile(resolve(__dirname, url), 'utf-8')
    );
  });

  beforeEach(async () => {
    boardsServiceMock = {
      getBoard: vi.fn().mockReturnValue(
        of({
          id: 'b1',
          title: 'Product Roadmap',
          description: 'Core milestones',
          columns: [
            {
              id: 'c2',
              board_id: 'b1',
              title: 'In Progress',
              position: 1,
              cards: [
                {
                  id: 'card-1',
                  column_id: 'c2',
                  title: 'Build columns UI',
                  priority: 'high',
                  position: 0,
                },
              ],
            },
            {
              id: 'c1',
              board_id: 'b1',
              title: 'To Do',
              position: 0,
              cards: [],
            },
          ],
        })
      ),
      updateBoard: vi.fn().mockReturnValue(
        of({
          id: 'b1',
          title: 'Updated Roadmap',
          description: 'Updated desc',
        })
      ),
      deleteBoard: vi.fn().mockReturnValue(of(void 0)),
    };

    columnsServiceMock = {
      createColumn: vi.fn().mockReturnValue(
        of({
          id: 'c3',
          board_id: 'b1',
          title: 'QA Review',
          position: 2,
          cards: [],
        })
      ),
      updateColumn: vi.fn().mockImplementation((id: string, payload: { title?: string; position?: number }) =>
        of({
          id,
          board_id: 'b1',
          title: payload.title ?? 'To Do',
          position: payload.position ?? 0,
        })
      ),
      deleteColumn: vi.fn().mockReturnValue(of(void 0)),
    };

    await TestBed.configureTestingModule({
      imports: [BoardDetailComponent],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: convertToParamMap({ boardId: 'b1' }),
            },
          },
        },
        { provide: BoardsService, useValue: boardsServiceMock },
        { provide: ColumnsService, useValue: columnsServiceMock },
      ],
    }).compileComponents();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should load and display board title and columns ordered by position', () => {
    const fixture = TestBed.createComponent(BoardDetailComponent);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(
      el.querySelector('[data-testid="board-detail-title"]')?.textContent
    ).toContain('Product Roadmap');

    const titles = Array.from(el.querySelectorAll('.column-title')).map((n) =>
      n.textContent?.trim()
    );
    expect(titles).toEqual(['To Do', 'In Progress']);

    const badges = Array.from(el.querySelectorAll('.column-count-badge')).map(
      (n) => n.textContent?.trim()
    );
    expect(badges).toEqual(['0', '1']);
  });

  it('should show loading skeleton state while board is loading', () => {
    const pending$ = new Subject();
    boardsServiceMock.getBoard.mockReturnValue(pending$.asObservable());

    const fixture = TestBed.createComponent(BoardDetailComponent);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('[data-testid="board-detail-loading"]')).toBeTruthy();
    expect(el.querySelectorAll('.skeleton-column').length).toBe(3);
  });

  it('should show empty columns state when board has no columns and allow starting add column form', () => {
    boardsServiceMock.getBoard.mockReturnValue(
      of({
        id: 'b1',
        title: 'Empty Board',
        description: null,
        columns: [],
      })
    );

    const fixture = TestBed.createComponent(BoardDetailComponent);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(
      el.querySelector('[data-testid="empty-columns-state"]')
    ).toBeTruthy();

    const addBtn = el.querySelector(
      '[data-testid="empty-add-column-btn"]'
    ) as HTMLButtonElement;
    addBtn.click();
    fixture.detectChanges();

    expect(el.querySelector('[data-testid="add-column-form"]')).toBeTruthy();
  });

  it('should show error state when getBoard fails and retry on click', () => {
    boardsServiceMock.getBoard.mockReturnValueOnce(
      throwError(() => new Error('Not found'))
    );

    const fixture = TestBed.createComponent(BoardDetailComponent);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('[data-testid="board-detail-error"]')).toBeTruthy();

    boardsServiceMock.getBoard.mockReturnValueOnce(
      of({
        id: 'b1',
        title: 'Recovered Board',
        description: null,
        columns: [],
      })
    );

    const retryBtn = el.querySelector(
      '[data-testid="board-detail-error"] button'
    ) as HTMLButtonElement;
    retryBtn.click();
    fixture.detectChanges();

    expect(
      el.querySelector('[data-testid="board-detail-title"]')?.textContent
    ).toContain('Recovered Board');
  });

  it('should create a column via + Add Column inline form', () => {
    const fixture = TestBed.createComponent(BoardDetailComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;

    component.openAddColumnForm();
    component.newColumnTitle = 'QA Review';
    component.submitNewColumn();
    fixture.detectChanges();

    expect(columnsServiceMock.createColumn).toHaveBeenCalledWith('b1', {
      title: 'QA Review',
      position: 2,
    });
    expect(component.orderedColumns.map((c) => c.title)).toEqual([
      'To Do',
      'In Progress',
      'QA Review',
    ]);
    expect(component.showAddColumnForm).toBe(false);
  });

  it('should rename a column inline', () => {
    const fixture = TestBed.createComponent(BoardDetailComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;

    const firstCol = component.orderedColumns[0];
    component.startColumnRename(firstCol);
    component.renameColumnTitle = 'Backlog';
    component.saveColumnRename(firstCol);
    fixture.detectChanges();

    expect(columnsServiceMock.updateColumn).toHaveBeenCalledWith('c1', {
      title: 'Backlog',
    });
    expect(component.orderedColumns[0].title).toBe('Backlog');
    expect(component.editingColumnId).toBeNull();
  });

  it('should reorder columns left and right and enforce boundary disabled buttons', () => {
    const fixture = TestBed.createComponent(BoardDetailComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    const el = fixture.nativeElement as HTMLElement;

    const firstColLeftBtn = el.querySelector(
      '[aria-label="Move To Do left"]'
    ) as HTMLButtonElement;
    const secondColRightBtn = el.querySelector(
      '[aria-label="Move In Progress right"]'
    ) as HTMLButtonElement;
    expect(firstColLeftBtn.disabled).toBe(true);
    expect(secondColRightBtn.disabled).toBe(true);

    component.moveColumn(0, 1);
    fixture.detectChanges();

    expect(columnsServiceMock.updateColumn).toHaveBeenCalledWith('c1', {
      position: 1,
    });
    expect(component.orderedColumns.map((c) => c.title)).toEqual([
      'In Progress',
      'To Do',
    ]);
  });

  it('should delete a column after confirmation modal', () => {
    const fixture = TestBed.createComponent(BoardDetailComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;

    const targetCol = component.orderedColumns[0];
    component.requestDeleteColumn(targetCol);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('[data-testid="delete-column-modal"]')).toBeTruthy();

    component.confirmDeleteColumn();
    fixture.detectChanges();

    expect(columnsServiceMock.deleteColumn).toHaveBeenCalledWith('c1');
    expect(component.orderedColumns.map((c) => c.id)).toEqual(['c2']);
    expect(component.pendingDeleteColumn).toBeNull();
  });

  it('should rename the board and update title', () => {
    const fixture = TestBed.createComponent(BoardDetailComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;

    component.openRenameModal();
    component.formTitle = 'Updated Roadmap';
    component.formDescription = 'Updated desc';
    component.submitRename();
    fixture.detectChanges();

    expect(boardsServiceMock.updateBoard).toHaveBeenCalledWith('b1', {
      title: 'Updated Roadmap',
      description: 'Updated desc',
    });
    expect(component.board?.title).toBe('Updated Roadmap');
  });

  it('should delete the board and navigate back to /boards', () => {
    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    const fixture = TestBed.createComponent(BoardDetailComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;

    component.openDeleteModal();
    component.confirmDelete();

    expect(boardsServiceMock.deleteBoard).toHaveBeenCalledWith('b1');
    expect(navigateSpy).toHaveBeenCalledWith(['/boards']);
  });
});
