import { test, expect, APIRequestContext } from '@playwright/test';

const API_BASE_URL = (
  process.env.API_BASE_URL ?? 'http://localhost:3000/api/v1'
).replace(/\/$/, '');

const MISSING_UUID = '00000000-0000-0000-0000-000000000000';

interface ColumnDto {
  id: string;
  board_id: string;
  title: string;
  position: number;
  created_at: string;
  updated_at: string;
}

interface BoardDetailDto {
  id: string;
  title: string;
  description: string | null;
  columns: ColumnDto[];
}

async function createTestBoard(
  request: APIRequestContext,
  title = `QA Columns Board ${Date.now()}`,
): Promise<string> {
  const res = await request.post(`${API_BASE_URL}/boards`, {
    data: { title, description: 'Automated API QA board for issue-004' },
  });
  expect(res.status()).toBe(201);
  const body = (await res.json()) as { id: string };
  expect(body.id).toBeTruthy();
  return body.id;
}

async function getBoardDetail(
  request: APIRequestContext,
  boardId: string,
): Promise<BoardDetailDto> {
  const res = await request.get(`${API_BASE_URL}/boards/${boardId}`);
  expect(res.status()).toBe(200);
  return (await res.json()) as BoardDetailDto;
}

test.describe('Columns CRUD & Ordering API (issue-004)', () => {
  const createdBoardIds: string[] = [];

  test.afterEach(async ({ request }) => {
    while (createdBoardIds.length > 0) {
      const boardId = createdBoardIds.pop();
      if (boardId) {
        await request.delete(`${API_BASE_URL}/boards/${boardId}`);
      }
    }
  });

  test('creates columns with auto-assigned positions and persists order', async ({
    request,
  }) => {
    const boardId = await createTestBoard(request);
    createdBoardIds.push(boardId);

    const col1Res = await request.post(
      `${API_BASE_URL}/boards/${boardId}/columns`,
      { data: { title: '  To Do  ' } },
    );
    expect(col1Res.status()).toBe(201);
    const col1 = (await col1Res.json()) as ColumnDto;
    expect(col1.board_id).toBe(boardId);
    expect(col1.title).toBe('To Do');
    expect(col1.position).toBe(0);

    const col2Res = await request.post(
      `${API_BASE_URL}/boards/${boardId}/columns`,
      { data: { title: 'In Progress' } },
    );
    expect(col2Res.status()).toBe(201);
    const col2 = (await col2Res.json()) as ColumnDto;
    expect(col2.position).toBe(1);

    const col3Res = await request.post(
      `${API_BASE_URL}/boards/${boardId}/columns`,
      { data: { title: 'Done' } },
    );
    expect(col3Res.status()).toBe(201);
    const col3 = (await col3Res.json()) as ColumnDto;
    expect(col3.position).toBe(2);

    const board = await getBoardDetail(request, boardId);
    expect(board.columns.map((c) => ({ title: c.title, position: c.position }))).toEqual([
      { title: 'To Do', position: 0 },
      { title: 'In Progress', position: 1 },
      { title: 'Done', position: 2 },
    ]);
  });

  test('inserts column at requested position, shifts siblings, and clamps oversized position', async ({
    request,
  }) => {
    const boardId = await createTestBoard(request);
    createdBoardIds.push(boardId);

    await request.post(`${API_BASE_URL}/boards/${boardId}/columns`, {
      data: { title: 'To Do' },
    });
    await request.post(`${API_BASE_URL}/boards/${boardId}/columns`, {
      data: { title: 'Done' },
    });

    // Insert at position 1 -> should shift 'Done' to position 2
    const midRes = await request.post(
      `${API_BASE_URL}/boards/${boardId}/columns`,
      { data: { title: 'In Progress', position: 1 } },
    );
    expect(midRes.status()).toBe(201);
    const mid = (await midRes.json()) as ColumnDto;
    expect(mid.position).toBe(1);

    // Insert with oversized position -> should clamp to 3
    const endRes = await request.post(
      `${API_BASE_URL}/boards/${boardId}/columns`,
      { data: { title: 'Archive', position: 99 } },
    );
    expect(endRes.status()).toBe(201);
    const end = (await endRes.json()) as ColumnDto;
    expect(end.position).toBe(3);

    const board = await getBoardDetail(request, boardId);
    expect(board.columns.map((c) => ({ title: c.title, position: c.position }))).toEqual([
      { title: 'To Do', position: 0 },
      { title: 'In Progress', position: 1 },
      { title: 'Done', position: 2 },
      { title: 'Archive', position: 3 },
    ]);
  });

  test('renames and reorders columns in both directions and persists changes', async ({
    request,
  }) => {
    const boardId = await createTestBoard(request);
    createdBoardIds.push(boardId);

    const titles = ['Col A', 'Col B', 'Col C', 'Col D'];
    const cols: ColumnDto[] = [];
    for (const title of titles) {
      const res = await request.post(
        `${API_BASE_URL}/boards/${boardId}/columns`,
        { data: { title } },
      );
      expect(res.status()).toBe(201);
      cols.push((await res.json()) as ColumnDto);
    }

    // Rename only without changing position
    const renameRes = await request.patch(
      `${API_BASE_URL}/columns/${cols[1].id}`,
      { data: { title: '  Col B Renamed  ' } },
    );
    expect(renameRes.status()).toBe(200);
    const renamed = (await renameRes.json()) as ColumnDto;
    expect(renamed.title).toBe('Col B Renamed');
    expect(renamed.position).toBe(1);

    // Move Col D (pos 3) -> pos 1
    const moveUpRes = await request.patch(
      `${API_BASE_URL}/columns/${cols[3].id}`,
      { data: { position: 1 } },
    );
    expect(moveUpRes.status()).toBe(200);
    expect(((await moveUpRes.json()) as ColumnDto).position).toBe(1);

    let board = await getBoardDetail(request, boardId);
    expect(board.columns.map((c) => ({ title: c.title, position: c.position }))).toEqual([
      { title: 'Col A', position: 0 },
      { title: 'Col D', position: 1 },
      { title: 'Col B Renamed', position: 2 },
      { title: 'Col C', position: 3 },
    ]);

    // Move Col A (pos 0) -> pos 99 (clamped to 3)
    const moveDownRes = await request.patch(
      `${API_BASE_URL}/columns/${cols[0].id}`,
      { data: { position: 99 } },
    );
    expect(moveDownRes.status()).toBe(200);
    expect(((await moveDownRes.json()) as ColumnDto).position).toBe(3);

    board = await getBoardDetail(request, boardId);
    expect(board.columns.map((c) => ({ title: c.title, position: c.position }))).toEqual([
      { title: 'Col D', position: 0 },
      { title: 'Col B Renamed', position: 1 },
      { title: 'Col C', position: 2 },
      { title: 'Col A', position: 3 },
    ]);
  });

  test('deletes a column and re-indexes remaining columns', async ({
    request,
  }) => {
    const boardId = await createTestBoard(request);
    createdBoardIds.push(boardId);

    const cols: ColumnDto[] = [];
    for (const title of ['First', 'Second', 'Third']) {
      const res = await request.post(
        `${API_BASE_URL}/boards/${boardId}/columns`,
        { data: { title } },
      );
      expect(res.status()).toBe(201);
      cols.push((await res.json()) as ColumnDto);
    }

    const delRes = await request.delete(
      `${API_BASE_URL}/columns/${cols[1].id}`,
    );
    expect(delRes.status()).toBe(204);

    const board = await getBoardDetail(request, boardId);
    expect(board.columns.map((c) => ({ title: c.title, position: c.position }))).toEqual([
      { title: 'First', position: 0 },
      { title: 'Third', position: 1 },
    ]);
  });

  test('returns 400 and 404 for validation and missing resource edge cases', async ({
    request,
  }) => {
    const boardId = await createTestBoard(request);
    createdBoardIds.push(boardId);

    // Missing board
    const missingBoardRes = await request.post(
      `${API_BASE_URL}/boards/${MISSING_UUID}/columns`,
      { data: { title: 'To Do' } },
    );
    expect(missingBoardRes.status()).toBe(404);

    // Empty title
    const emptyTitleRes = await request.post(
      `${API_BASE_URL}/boards/${boardId}/columns`,
      { data: { title: '   ' } },
    );
    expect(emptyTitleRes.status()).toBe(400);

    // Title > 80 chars
    const longTitleRes = await request.post(
      `${API_BASE_URL}/boards/${boardId}/columns`,
      { data: { title: 'x'.repeat(81) } },
    );
    expect(longTitleRes.status()).toBe(400);

    // Negative / non-integer position
    const negPosRes = await request.post(
      `${API_BASE_URL}/boards/${boardId}/columns`,
      { data: { title: 'Valid', position: -1 } },
    );
    expect(negPosRes.status()).toBe(400);

    const floatPosRes = await request.post(
      `${API_BASE_URL}/boards/${boardId}/columns`,
      { data: { title: 'Valid', position: 1.5 } },
    );
    expect(floatPosRes.status()).toBe(400);

    // Create a valid column to test PATCH validation
    const colRes = await request.post(
      `${API_BASE_URL}/boards/${boardId}/columns`,
      { data: { title: 'Valid Col' } },
    );
    expect(colRes.status()).toBe(201);
    const col = (await colRes.json()) as ColumnDto;

    // Empty PATCH body
    const emptyPatchRes = await request.patch(
      `${API_BASE_URL}/columns/${col.id}`,
      { data: {} },
    );
    expect(emptyPatchRes.status()).toBe(400);

    // Empty title on PATCH
    const emptyPatchTitleRes = await request.patch(
      `${API_BASE_URL}/columns/${col.id}`,
      { data: { title: '   ' } },
    );
    expect(emptyPatchTitleRes.status()).toBe(400);

    // Title > 80 chars on PATCH
    const longPatchTitleRes = await request.patch(
      `${API_BASE_URL}/columns/${col.id}`,
      { data: { title: 'y'.repeat(81) } },
    );
    expect(longPatchTitleRes.status()).toBe(400);

    // Missing column on PATCH and DELETE
    const missingPatchRes = await request.patch(
      `${API_BASE_URL}/columns/${MISSING_UUID}`,
      { data: { title: 'Nope' } },
    );
    expect(missingPatchRes.status()).toBe(404);

    const missingDeleteRes = await request.delete(
      `${API_BASE_URL}/columns/${MISSING_UUID}`,
    );
    expect(missingDeleteRes.status()).toBe(404);
  });
});
