import { CommonModule } from '@angular/common';
import { Component, DestroyRef, OnDestroy, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Board } from '../../../core/models/board.model';
import { BoardsService } from '../../../core/services/boards.service';
import { HeaderActionService } from '../../../core/services/header-action.service';

@Component({
  selector: 'app-board-list',
  imports: [CommonModule, FormsModule],
  templateUrl: './board-list.component.html',
  styleUrl: './board-list.component.css',
})
export class BoardListComponent implements OnInit, OnDestroy {
  private readonly boardsService = inject(BoardsService);
  private readonly headerActionService = inject(HeaderActionService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly router = inject(Router);

  boards: Board[] = [];
  loading = true;
  errorMessage: string | null = null;

  showCreateModal = false;
  showRenameModal = false;
  showDeleteModal = false;

  submitting = false;
  modalError: string | null = null;

  formTitle = '';
  formDescription = '';
  selectedBoard: Board | null = null;

  ngOnInit(): void {
    this.headerActionService.setShowNewBoardButton(true);
    this.headerActionService.onCreateBoardRequested$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.openCreateModal());
    this.loadBoards();
  }

  ngOnDestroy(): void {
    this.headerActionService.setShowNewBoardButton(false);
  }

  loadBoards(): void {
    this.loading = true;
    this.errorMessage = null;
    this.boardsService.listBoards().subscribe({
      next: (boards) => {
        this.boards = boards;
        this.loading = false;
      },
      error: () => {
        this.errorMessage = 'Failed to load boards. Please try again.';
        this.loading = false;
      },
    });
  }

  openBoard(boardId: string): void {
    this.router.navigate(['/boards', boardId]);
  }

  openCreateModal(): void {
    this.formTitle = '';
    this.formDescription = '';
    this.modalError = null;
    this.showCreateModal = true;
  }

  openRenameModal(board: Board): void {
    this.selectedBoard = board;
    this.formTitle = board.title;
    this.formDescription = board.description ?? '';
    this.modalError = null;
    this.showRenameModal = true;
  }

  openDeleteModal(board: Board): void {
    this.selectedBoard = board;
    this.modalError = null;
    this.showDeleteModal = true;
  }

  closeModals(): void {
    this.showCreateModal = false;
    this.showRenameModal = false;
    this.showDeleteModal = false;
    this.selectedBoard = null;
    this.modalError = null;
    this.submitting = false;
  }

  submitCreate(): void {
    const title = this.formTitle.trim();
    if (!title) {
      this.modalError = 'Board title is required.';
      return;
    }

    this.submitting = true;
    this.modalError = null;
    const description = this.formDescription.trim();
    this.boardsService
      .createBoard({
        title,
        ...(description ? { description } : {}),
      })
      .subscribe({
        next: (created) => {
          this.boards = [created, ...this.boards];
          this.closeModals();
        },
        error: () => {
          this.modalError = 'Failed to create board.';
          this.submitting = false;
        },
      });
  }

  submitRename(): void {
    if (!this.selectedBoard) return;
    const title = this.formTitle.trim();
    if (!title) {
      this.modalError = 'Board title is required.';
      return;
    }

    this.submitting = true;
    this.modalError = null;
    const description = this.formDescription.trim();
    this.boardsService
      .updateBoard(this.selectedBoard.id, {
        title,
        description,
      })
      .subscribe({
        next: (updated) => {
          this.boards = this.boards.map((b) =>
            b.id === updated.id ? updated : b
          );
          this.closeModals();
        },
        error: () => {
          this.modalError = 'Failed to update board.';
          this.submitting = false;
        },
      });
  }

  confirmDelete(): void {
    if (!this.selectedBoard) return;
    const boardId = this.selectedBoard.id;

    this.submitting = true;
    this.modalError = null;
    this.boardsService.deleteBoard(boardId).subscribe({
      next: () => {
        this.boards = this.boards.filter((b) => b.id !== boardId);
        this.closeModals();
      },
      error: () => {
        this.modalError = 'Failed to delete board.';
        this.submitting = false;
      },
    });
  }
}
