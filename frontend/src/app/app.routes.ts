import { Routes } from '@angular/router';
import { BoardDetailComponent } from './features/boards/board-detail/board-detail.component';
import { BoardListComponent } from './features/boards/board-list/board-list.component';

export const routes: Routes = [
  {
    path: '',
    component: BoardListComponent,
  },
  {
    path: 'boards',
    component: BoardListComponent,
  },
  {
    path: 'boards/:boardId',
    component: BoardDetailComponent,
  },
  {
    path: '**',
    redirectTo: 'boards',
  },
];
