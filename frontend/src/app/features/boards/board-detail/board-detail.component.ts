import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  BoardWithColumnsAndCards,
  ColumnSummary,
} from '../../../core/models/board.model';
import { BoardsService } from '../../../core/services/boards.service';
import { ColumnsService } from '../../../core/services/columns.service';

@Component({
  selector: 'app-board-detail',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './board-detail.component.html',
  styleUrl: './board-detail.component.css',
})
export class BoardDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly boardsService = inject(BoardsService);
  private readonly columnsService = inject(ColumnsService);

  board: BoardWithColumnsAndCards | null = null;
  loading = true;
  errorMessage: string | null = null;
  private currentBoardId: string | null = null;

  showRenameModal = false;
  showDeleteModal = false;
  submitting = false;
  modalError: string | null = null;

  formTitle = '';
  formDescription = '';

  // Column CRUD & Ordering state
  showAddColumnForm = false;
  newColumnTitle = '';
  editingColumnId: string | null = null;
  renameColumnTitle = '';
  pendingDeleteColumn: ColumnSummary | null = null;
  columnSubmitting = false;
  columnError: string | null = null;
  draggedColumnIndex: number | null = null;
  dragOverColumnIndex: number | null = null;

  get orderedColumns(): ColumnSummary[] {
    if (!this.board?.columns) return [];
    return [...this.board.columns].sort((a, b) => a.position - b.position);
  }

  ngOnInit(): void {
    const boardId = this.route.snapshot.paramMap.get('boardId');
    this.currentBoardId = boardId;
    if (!boardId) {
      this.errorMessage = 'Board ID is missing.';
      this.loading = false;
      return;
    }
    this.loadBoard(boardId);
  }

  loadBoard(boardId: string): void {
    this.loading = true;
    this.errorMessage = null;
    this.boardsService.getBoard(boardId).subscribe({
      next: (board) => {
        this.board = {
          ...board,
          columns: [...(board.columns ?? [])].sort(
            (a, b) => a.position - b.position
          ),
        };
        this.loading = false;
      },
      error: () => {
        this.errorMessage =
          'We could not fetch the columns for this board. Please verify your connection and try again.';
        this.loading = false;
      },
    });
  }

  retryLoad(): void {
    if (this.currentBoardId) {
      this.loadBoard(this.currentBoardId);
    }
  }

  // Board Rename / Delete
  openRenameModal(): void {
    if (!this.board) return;
    this.formTitle = this.board.title;
    this.formDescription = this.board.description ?? '';
    this.modalError = null;
    this.showRenameModal = true;
  }

  openDeleteModal(): void {
    if (!this.board) return;
    this.modalError = null;
    this.showDeleteModal = true;
  }

  closeModals(): void {
    this.showRenameModal = false;
    this.showDeleteModal = false;
    this.pendingDeleteColumn = null;
    this.modalError = null;
    this.submitting = false;
    this.columnSubmitting = false;
  }

  submitRename(): void {
    if (!this.board) return;
    const title = this.formTitle.trim();
    if (!title) {
      this.modalError = 'Board title is required.';
      return;
    }

    this.submitting = true;
    this.modalError = null;
    const description = this.formDescription.trim();
    this.boardsService
      .updateBoard(this.board.id, { title, description })
      .subscribe({
        next: (updated) => {
          if (this.board) {
            this.board = {
              ...this.board,
              title: updated.title,
              description: updated.description,
              updated_at: updated.updated_at,
            };
          }
          this.closeModals();
        },
        error: () => {
          this.modalError = 'Failed to update board.';
          this.submitting = false;
        },
      });
  }

  confirmDelete(): void {
    if (!this.board) return;
    this.submitting = true;
    this.modalError = null;
    this.boardsService.deleteBoard(this.board.id).subscribe({
      next: () => {
        this.closeModals();
        this.router.navigate(['/boards']);
      },
      error: () => {
        this.modalError = 'Failed to delete board.';
        this.submitting = false;
      },
    });
  }

  // Column Create
  openAddColumnForm(): void {
    this.showAddColumnForm = true;
    this.newColumnTitle = '';
    this.columnError = null;
  }

  cancelAddColumnForm(): void {
    this.showAddColumnForm = false;
    this.newColumnTitle = '';
    this.columnError = null;
  }

  submitNewColumn(): void {
    if (!this.board) return;
    const title = this.newColumnTitle.trim();
    if (!title) {
      this.columnError = 'Column title is required.';
      return;
    }

    const nextPosition = this.orderedColumns.length;
    this.columnSubmitting = true;
    this.columnError = null;

    this.columnsService
      .createColumn(this.board.id, { title, position: nextPosition })
      .subscribe({
        next: (created) => {
          if (this.board) {
            const newCol: ColumnSummary = {
              ...created,
              cards: created.cards ?? [],
            };
            this.board = {
              ...this.board,
              columns: [...this.board.columns, newCol].sort(
                (a, b) => a.position - b.position
              ),
            };
          }
          this.columnSubmitting = false;
          this.cancelAddColumnForm();
        },
        error: () => {
          this.columnError = 'Failed to add column.';
          this.columnSubmitting = false;
        },
      });
  }

  // Column Rename
  startColumnRename(column: ColumnSummary): void {
    this.editingColumnId = column.id;
    this.renameColumnTitle = column.title;
    this.columnError = null;
  }

  cancelColumnRename(): void {
    this.editingColumnId = null;
    this.renameColumnTitle = '';
    this.columnError = null;
  }

  saveColumnRename(column: ColumnSummary): void {
    if (!this.board) return;
    const title = this.renameColumnTitle.trim();
    if (!title) {
      this.columnError = 'Column title is required.';
      return;
    }

    this.columnSubmitting = true;
    this.columnError = null;

    this.columnsService.updateColumn(column.id, { title }).subscribe({
      next: (updated) => {
        if (this.board) {
          this.board = {
            ...this.board,
            columns: this.board.columns.map((c) =>
              c.id === column.id
                ? { ...c, title: updated.title, position: updated.position }
                : c
            ),
          };
        }
        this.columnSubmitting = false;
        this.cancelColumnRename();
      },
      error: () => {
        this.columnError = 'Failed to rename column.';
        this.columnSubmitting = false;
      },
    });
  }

  // Column Reorder (buttons & drag-and-drop)
  moveColumn(index: number, delta: -1 | 1): void {
    if (!this.board || this.columnSubmitting) return;
    const targetIndex = index + delta;
    if (targetIndex < 0 || targetIndex >= this.orderedColumns.length) return;
    this.reorderColumn(index, targetIndex);
  }

  onColumnDragStart(
    event: DragEvent,
    index: number,
    columnEl?: HTMLElement
  ): void {
    if (this.columnSubmitting) {
      event.preventDefault();
      return;
    }
    this.draggedColumnIndex = index;
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', String(index));
      if (columnEl) {
        event.dataTransfer.setDragImage(columnEl, 24, 24);
      }
    }
  }

  onColumnDragOver(event: DragEvent, index: number): void {
    if (this.draggedColumnIndex === null || this.columnSubmitting) return;
    event.preventDefault();
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'move';
    }
    this.dragOverColumnIndex = index;
  }

  onColumnDrop(event: DragEvent, targetIndex: number): void {
    event.preventDefault();
    const sourceIndex = this.draggedColumnIndex;
    this.draggedColumnIndex = null;
    this.dragOverColumnIndex = null;

    if (
      sourceIndex === null ||
      sourceIndex === targetIndex ||
      !this.board ||
      this.columnSubmitting
    ) {
      return;
    }

    this.reorderColumn(sourceIndex, targetIndex);
  }

  onColumnDragEnd(): void {
    this.draggedColumnIndex = null;
    this.dragOverColumnIndex = null;
  }

  private reorderColumn(sourceIndex: number, targetIndex: number): void {
    if (!this.board || this.columnSubmitting) return;
    const cols = this.orderedColumns;
    if (
      sourceIndex < 0 ||
      sourceIndex >= cols.length ||
      targetIndex < 0 ||
      targetIndex >= cols.length ||
      sourceIndex === targetIndex
    ) {
      return;
    }

    const previousColumns = this.board.columns;
    const reordered = [...cols];
    const [moved] = reordered.splice(sourceIndex, 1);
    reordered.splice(targetIndex, 0, moved);

    // Optimistic UI update
    this.board = {
      ...this.board,
      columns: reordered.map((c, idx) => ({ ...c, position: idx })),
    };
    this.columnSubmitting = true;
    this.columnError = null;

    this.columnsService
      .updateColumn(moved.id, { position: targetIndex })
      .subscribe({
        next: () => {
          this.columnSubmitting = false;
        },
        error: () => {
          if (this.board) {
            this.board = {
              ...this.board,
              columns: previousColumns,
            };
          }
          this.columnError = 'Failed to reorder column.';
          this.columnSubmitting = false;
        },
      });
  }

  // Column Delete
  requestDeleteColumn(column: ColumnSummary): void {
    this.pendingDeleteColumn = column;
    this.modalError = null;
  }

  cancelDeleteColumn(): void {
    this.pendingDeleteColumn = null;
    this.modalError = null;
    this.columnSubmitting = false;
  }

  confirmDeleteColumn(): void {
    if (!this.board || !this.pendingDeleteColumn) return;
    const targetId = this.pendingDeleteColumn.id;
    this.columnSubmitting = true;
    this.modalError = null;

    this.columnsService.deleteColumn(targetId).subscribe({
      next: () => {
        if (this.board) {
          const remaining = this.board.columns
            .filter((c) => c.id !== targetId)
            .sort((a, b) => a.position - b.position)
            .map((c, idx) => ({ ...c, position: idx }));
          this.board = {
            ...this.board,
            columns: remaining,
          };
        }
        this.cancelDeleteColumn();
      },
      error: () => {
        this.modalError = 'Failed to delete column.';
        this.columnSubmitting = false;
      },
    });
  }

  formatPriority(priority: string): string {
    const normalized = priority.trim().toLowerCase();
    return normalized.charAt(0).toUpperCase() + normalized.slice(1);
  }
}
