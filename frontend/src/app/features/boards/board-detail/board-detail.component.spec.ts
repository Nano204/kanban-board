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
import { BoardDetailComponent } from './board-detail.component';

describe('BoardDetailComponent', () => {
  let boardsServiceMock: {
    getBoard: ReturnType<typeof vi.fn>;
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
      getBoard: vi.fn().mockReturnValue(
        of({
          id: 'b1',
          title: 'Product Roadmap',
          description: 'Core milestones',
          columns: [
            { id: 'c1', board_id: 'b1', title: 'To Do', position: 0, cards: [] },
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
      ],
    }).compileComponents();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should load and display board title and columns', () => {
    const fixture = TestBed.createComponent(BoardDetailComponent);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(
      el.querySelector('[data-testid="board-detail-title"]')?.textContent
    ).toContain('Product Roadmap');
    expect(el.querySelector('[data-testid="columns-row"]')?.textContent).toContain(
      'To Do'
    );
  });

  it('should show empty columns state when board has no columns', () => {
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
  });

  it('should show error state when getBoard fails', () => {
    boardsServiceMock.getBoard.mockReturnValue(
      throwError(() => new Error('Not found'))
    );

    const fixture = TestBed.createComponent(BoardDetailComponent);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('[data-testid="board-detail-error"]')).toBeTruthy();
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
