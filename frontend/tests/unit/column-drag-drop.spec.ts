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
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { BoardsService } from '../../src/app/core/services/boards.service';
import { ColumnsService } from '../../src/app/core/services/columns.service';
import { BoardDetailComponent } from '../../src/app/features/boards/board-detail/board-detail.component';

describe('BoardDetailComponent Column Drag-and-Drop', () => {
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

  const mockBoard = {
    id: 'b1',
    title: 'Product Roadmap',
    description: 'Q2 milestones',
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
    columns: [
      {
        id: 'c1',
        board_id: 'b1',
        title: 'To Do',
        position: 0,
        created_at: '2026-01-01T00:00:00Z',
        updated_at: '2026-01-01T00:00:00Z',
        cards: [],
      },
      {
        id: 'c2',
        board_id: 'b1',
        title: 'In Progress',
        position: 1,
        created_at: '2026-01-01T00:00:00Z',
        updated_at: '2026-01-01T00:00:00Z',
        cards: [],
      },
      {
        id: 'c3',
        board_id: 'b1',
        title: 'Done',
        position: 2,
        created_at: '2026-01-01T00:00:00Z',
        updated_at: '2026-01-01T00:00:00Z',
        cards: [],
      },
    ],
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

    await resolveComponentResources(async (url) => {
      const normalized = url.replace(/^\.\//, '');
      const fullPath = resolve(
        process.cwd(),
        'src/app/features/boards/board-detail',
        normalized
      );
      return await readFile(fullPath, 'utf-8');
    });
  });

  beforeEach(async () => {
    boardsServiceMock = {
      getBoard: vi.fn().mockReturnValue(of(mockBoard)),
      updateBoard: vi.fn(),
      deleteBoard: vi.fn(),
    };

    columnsServiceMock = {
      createColumn: vi.fn(),
      updateColumn: vi.fn().mockReturnValue(
        of({
          id: 'c1',
          board_id: 'b1',
          title: 'To Do',
          position: 2,
          created_at: '2026-01-01T00:00:00Z',
          updated_at: '2026-01-01T00:00:00Z',
        })
      ),
      deleteColumn: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [BoardDetailComponent],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: { paramMap: convertToParamMap({ boardId: 'b1' }) },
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

  it('should render draggable="true" on column drag handles', () => {
    const fixture = TestBed.createComponent(BoardDetailComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    const handles = Array.from(el.querySelectorAll('.drag-handle'));
    expect(handles.length).toBe(3);
    for (const handle of handles) {
      expect(handle.getAttribute('draggable')).toBe('true');
    }
  });

  it('should use the full .kanban-column element as drag image and toggle .is-dragging / .is-drag-over classes', () => {
    const fixture = TestBed.createComponent(BoardDetailComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    const sourceColumn = el.querySelector(
      '[data-testid="kanban-column-c1"]'
    ) as HTMLElement;
    const firstHandle = sourceColumn.querySelector('.drag-handle') as HTMLElement;
    const targetColumn = el.querySelector(
      '[data-testid="kanban-column-c3"]'
    ) as HTMLElement;

    const dataTransferMock = {
      effectAllowed: 'uninitialized',
      dropEffect: 'none',
      setData: vi.fn(),
      setDragImage: vi.fn(),
    };

    const dragStartEvent = new Event('dragstart', { bubbles: true });
    Object.defineProperty(dragStartEvent, 'dataTransfer', {
      value: dataTransferMock,
    });

    firstHandle.dispatchEvent(dragStartEvent);
    fixture.detectChanges();

    expect(dataTransferMock.effectAllowed).toBe('move');
    expect(dataTransferMock.setData).toHaveBeenCalledWith('text/plain', '0');
    expect(dataTransferMock.setDragImage).toHaveBeenCalledWith(
      sourceColumn,
      24,
      24
    );
    expect(sourceColumn.classList.contains('is-dragging')).toBe(true);
    expect(targetColumn.classList.contains('is-drag-over')).toBe(false);

    const dragOverEvent = new Event('dragover', {
      bubbles: true,
      cancelable: true,
    });
    Object.defineProperty(dragOverEvent, 'dataTransfer', {
      value: dataTransferMock,
    });
    targetColumn.dispatchEvent(dragOverEvent);
    fixture.detectChanges();

    expect(targetColumn.classList.contains('is-drag-over')).toBe(true);

    targetColumn.dispatchEvent(
      new Event('drop', { bubbles: true, cancelable: true })
    );
    firstHandle.dispatchEvent(new Event('dragend', { bubbles: true }));
    fixture.detectChanges();

    expect(sourceColumn.classList.contains('is-dragging')).toBe(false);
    expect(targetColumn.classList.contains('is-drag-over')).toBe(false);
  });

  it('should reorder columns via drag-and-drop and persist position via PATCH /columns/:columnId', () => {
    const fixture = TestBed.createComponent(BoardDetailComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    const el = fixture.nativeElement as HTMLElement;

    const firstHandle = el.querySelector(
      '[data-testid="kanban-column-c1"] .drag-handle'
    ) as HTMLElement;
    const targetColumn = el.querySelector(
      '[data-testid="kanban-column-c3"]'
    ) as HTMLElement;

    firstHandle.dispatchEvent(new Event('dragstart', { bubbles: true }));
    targetColumn.dispatchEvent(
      new Event('dragover', { bubbles: true, cancelable: true })
    );
    targetColumn.dispatchEvent(
      new Event('drop', { bubbles: true, cancelable: true })
    );
    firstHandle.dispatchEvent(new Event('dragend', { bubbles: true }));
    fixture.detectChanges();

    expect(columnsServiceMock.updateColumn).toHaveBeenCalledWith('c1', {
      position: 2,
    });
    expect(component.orderedColumns.map((c) => c.title)).toEqual([
      'In Progress',
      'Done',
      'To Do',
    ]);
  });

  it('should roll back optimistic column reorder when updateColumn fails', () => {
    columnsServiceMock.updateColumn.mockReturnValueOnce(
      throwError(() => new Error('Network error'))
    );

    const fixture = TestBed.createComponent(BoardDetailComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    const el = fixture.nativeElement as HTMLElement;

    const firstHandle = el.querySelector(
      '[data-testid="kanban-column-c1"] .drag-handle'
    ) as HTMLElement;
    const targetColumn = el.querySelector(
      '[data-testid="kanban-column-c2"]'
    ) as HTMLElement;

    firstHandle.dispatchEvent(new Event('dragstart', { bubbles: true }));
    targetColumn.dispatchEvent(
      new Event('dragover', { bubbles: true, cancelable: true })
    );
    targetColumn.dispatchEvent(
      new Event('drop', { bubbles: true, cancelable: true })
    );
    fixture.detectChanges();

    expect(columnsServiceMock.updateColumn).toHaveBeenCalledWith('c1', {
      position: 1,
    });
    expect(component.orderedColumns.map((c) => c.title)).toEqual([
      'To Do',
      'In Progress',
      'Done',
    ]);
    expect(component.columnError).toBe('Failed to reorder column.');
  });
});
