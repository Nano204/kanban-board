import { Injectable, signal } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class HeaderActionService {
  readonly showNewBoardButton = signal(false);
  private readonly createBoardRequested$ = new Subject<void>();
  readonly onCreateBoardRequested$ = this.createBoardRequested$.asObservable();

  setShowNewBoardButton(show: boolean): void {
    this.showNewBoardButton.set(show);
  }

  requestCreateBoard(): void {
    this.createBoardRequested$.next();
  }
}
