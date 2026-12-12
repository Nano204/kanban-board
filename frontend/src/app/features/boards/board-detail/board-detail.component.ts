import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { BoardWithColumnsAndCards } from '../../../core/models/board.model';
import { BoardsService } from '../../../core/services/boards.service';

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

  board: BoardWithColumnsAndCards | null = null;
  loading = true;
  errorMessage: string | null = null;

  showRenameModal = false;
  showDeleteModal = false;
  submitting = false;
  modalError: string | null = null;

  formTitle = '';
  formDescription = '';

  ngOnInit(): void {
    const boardId = this.route.snapshot.paramMap.get('boardId');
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
        this.board = board;
        this.loading = false;
      },
      error: () => {
        this.errorMessage = 'Failed to load board details.';
        this.loading = false;
      },
    });
  }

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
    this.modalError = null;
    this.submitting = false;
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
}
