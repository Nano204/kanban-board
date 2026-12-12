export interface CardSummary {
  id: string;
  column_id: string;
  title: string;
  description?: string | null;
  priority?: string | null;
  due_date?: string | null;
  position: number;
}

export type Card = CardSummary;

export interface ColumnSummary {
  id: string;
  board_id: string;
  title: string;
  position: number;
  cards?: CardSummary[];
}

export interface Column extends ColumnSummary {
  created_at?: string;
  updated_at?: string;
}

export interface CreateColumnDto {
  title: string;
  position?: number;
}

export interface UpdateColumnDto {
  title?: string;
  position?: number;
}

export interface Board {
  id: string;
  title: string;
  description?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface BoardWithColumnsAndCards extends Board {
  columns: ColumnSummary[];
}

export interface CreateBoardDto {
  title: string;
  description?: string;
}

export interface UpdateBoardDto {
  title?: string;
  description?: string;
}
