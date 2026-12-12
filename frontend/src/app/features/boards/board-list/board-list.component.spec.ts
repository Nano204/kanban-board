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
import { Router, provideRouter } from '@angular/router';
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
import { BoardsService } from '../../../core/services/boards.service';
import { HeaderActionService } from '../../../core/services/header-action.service';
import { BoardListComponent } from './board-list.component';

describe('BoardListComponent', () => {
  let boardsServiceMock: {
    listBoards: ReturnType<typeof vi.fn>;
    createBoard: ReturnType<typeof vi.fn>;
    updateBoard: ReturnType<typeof vi.fn>;
    deleteBoard: ReturnType<typeof vi.fn>;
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
      listBoards: vi.fn().mockReturnValue(
        of([
          { id: '1', title: 'Product Roadmap', description: 'Q4 milestones' },
          { id: '2', title: 'Sprint 14', description: null },
        ])
      ),
      createBoard: vi.fn().mockReturnValue(
        of({ id: '3', title: 'New Board', description: 'Created' })
      ),
      updateBoard: vi.fn().mockReturnValue(
        of({ id: '1', title: 'Renamed Roadmap', description: 'Updated' })
      ),
      deleteBoard: vi.fn().mockReturnValue(of(void 0)),
    };

    await TestBed.configureTestingModule({
      imports: [BoardListComponent],
      providers: [
        provideRouter([]),
        { provide: BoardsService, useValue: boardsServiceMock },
      ],
    }).compileComponents();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should render boards returned by BoardsService', () => {
    const fixture = TestBed.createComponent(BoardListComponent);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const cards = el.querySelectorAll('.board-card');
    expect(cards.length).toBe(2);
    expect(el.textContent).toContain('Product Roadmap');
    expect(el.textContent).toContain('Sprint 14');
  });

  it('should not render + New Board button in page-header and should sync with HeaderActionService', () => {
    const headerActionService = TestBed.inject(HeaderActionService);
    const fixture = TestBed.createComponent(BoardListComponent);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.page-header [data-testid="new-board-btn"]')).toBeNull();
    expect(headerActionService.showNewBoardButton()).toBe(true);

    headerActionService.requestCreateBoard();
    fixture.detectChanges();
    expect(fixture.componentInstance.showCreateModal).toBe(true);

    fixture.destroy();
    expect(headerActionService.showNewBoardButton()).toBe(false);
  });

  it('should render empty state when no boards exist', () => {
    boardsServiceMock.listBoards.mockReturnValue(of([]));
    const fixture = TestBed.createComponent(BoardListComponent);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('[data-testid="boards-empty"]')).toBeTruthy();
  });

  it('should render error state when listBoards fails', () => {
    boardsServiceMock.listBoards.mockReturnValue(
      throwError(() => new Error('Network error'))
    );
    const fixture = TestBed.createComponent(BoardListComponent);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('[data-testid="boards-error"]')).toBeTruthy();
  });

  it('should create a board and prepend it to the list', () => {
    const fixture = TestBed.createComponent(BoardListComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;

    component.openCreateModal();
    component.formTitle = 'New Board';
    component.formDescription = 'Created';
    component.submitCreate();
    fixture.detectChanges();

    expect(boardsServiceMock.createBoard).toHaveBeenCalledWith({
      title: 'New Board',
      description: 'Created',
    });
    expect(component.boards.length).toBe(3);
    expect(component.boards[0].title).toBe('New Board');
  });

  it('should rename a board and update it in the list', () => {
    const fixture = TestBed.createComponent(BoardListComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;

    component.openRenameModal(component.boards[0]);
    component.formTitle = 'Renamed Roadmap';
    component.formDescription = 'Updated';
    component.submitRename();
    fixture.detectChanges();

    expect(boardsServiceMock.updateBoard).toHaveBeenCalledWith('1', {
      title: 'Renamed Roadmap',
      description: 'Updated',
    });
    expect(component.boards[0].title).toBe('Renamed Roadmap');
  });

  it('should delete a board and remove it from the list', () => {
    const fixture = TestBed.createComponent(BoardListComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;

    component.openDeleteModal(component.boards[0]);
    component.confirmDelete();
    fixture.detectChanges();

    expect(boardsServiceMock.deleteBoard).toHaveBeenCalledWith('1');
    expect(component.boards.length).toBe(1);
    expect(component.boards[0].id).toBe('2');
  });

  it('should navigate to board detail when openBoard is called', () => {
    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    const fixture = TestBed.createComponent(BoardListComponent);
    fixture.detectChanges();
    fixture.componentInstance.openBoard('1');

    expect(navigateSpy).toHaveBeenCalledWith(['/boards', '1']);
  });
});
