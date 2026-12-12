import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../config/api.config';
import {
  Column,
  CreateColumnDto,
  UpdateColumnDto,
} from '../models/board.model';

@Injectable({
  providedIn: 'root',
})
export class ColumnsService {
  private readonly http = inject(HttpClient);
  private readonly apiBaseUrl = inject(API_BASE_URL);

  createColumn(boardId: string, payload: CreateColumnDto): Observable<Column> {
    return this.http.post<Column>(
      `${this.apiBaseUrl}/boards/${boardId}/columns`,
      payload
    );
  }

  updateColumn(columnId: string, payload: UpdateColumnDto): Observable<Column> {
    return this.http.patch<Column>(
      `${this.apiBaseUrl}/columns/${columnId}`,
      payload
    );
  }

  deleteColumn(columnId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiBaseUrl}/columns/${columnId}`);
  }
}
