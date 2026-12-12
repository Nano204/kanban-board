import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../config/api.config';
import {
  Board,
  BoardWithColumnsAndCards,
  CreateBoardDto,
  UpdateBoardDto,
} from '../models/board.model';

@Injectable({
  providedIn: 'root',
})
export class BoardsService {
  private readonly http = inject(HttpClient);
  private readonly apiBaseUrl = inject(API_BASE_URL);

  listBoards(): Observable<Board[]> {
    return this.http.get<Board[]>(`${this.apiBaseUrl}/boards`);
  }

  getBoard(boardId: string): Observable<BoardWithColumnsAndCards> {
    return this.http.get<BoardWithColumnsAndCards>(
      `${this.apiBaseUrl}/boards/${boardId}`
    );
  }

  createBoard(payload: CreateBoardDto): Observable<Board> {
    return this.http.post<Board>(`${this.apiBaseUrl}/boards`, payload);
  }

  updateBoard(boardId: string, payload: UpdateBoardDto): Observable<Board> {
    return this.http.patch<Board>(
      `${this.apiBaseUrl}/boards/${boardId}`,
      payload
    );
  }

  deleteBoard(boardId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiBaseUrl}/boards/${boardId}`);
  }
}
