import { BadRequestException, NotFoundException } from '@nestjs/common';
import { ColumnsService } from '../../src/columns/columns.service';
import { PrismaService } from '../../src/prisma/prisma.service';

describe('ColumnsService', () => {
  let service: ColumnsService;
  let prisma: {
    board: {
      findUnique: jest.Mock;
    };
    column: {
      findUnique: jest.Mock;
      count: jest.Mock;
      create: jest.Mock;
      update: jest.Mock;
      updateMany: jest.Mock;
      delete: jest.Mock;
    };
    $transaction: jest.Mock;
  };

  const boardId = '11111111-1111-1111-1111-111111111111';
  const columnId = '22222222-2222-2222-2222-222222222222';

  const mockBoard = {
    id: boardId,
    title: 'Sprint Board',
    description: null,
    created_at: new Date('2026-01-01T00:00:00Z'),
    updated_at: new Date('2026-01-01T00:00:00Z'),
  };

  const mockColumn = {
    id: columnId,
    board_id: boardId,
    title: 'To Do',
    position: 0,
    created_at: new Date('2026-01-01T00:00:00Z'),
    updated_at: new Date('2026-01-01T00:00:00Z'),
  };

  beforeEach(() => {
    prisma = {
      board: {
        findUnique: jest.fn(),
      },
      column: {
        findUnique: jest.fn(),
        count: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        updateMany: jest.fn(),
        delete: jest.fn(),
      },
      $transaction: jest.fn((callback: (tx: unknown) => Promise<unknown>) =>
        callback(prisma),
      ),
    };
    service = new ColumnsService(prisma as unknown as PrismaService);
  });

  describe('create', () => {
    it('auto-assigns next position when position is omitted', async () => {
      const created = { ...mockColumn, title: 'In Progress', position: 2 };
      prisma.board.findUnique.mockResolvedValue(mockBoard);
      prisma.column.count.mockResolvedValue(2);
      prisma.column.create.mockResolvedValue(created);

      const result = await service.create(boardId, {
        title: '  In Progress  ',
      });

      expect(result).toEqual(created);
      expect(prisma.column.updateMany).not.toHaveBeenCalled();
      expect(prisma.column.create).toHaveBeenCalledWith({
        data: {
          board_id: boardId,
          title: 'In Progress',
          position: 2,
        },
      });
    });

    it('inserts at requested position and shifts existing columns', async () => {
      const created = { ...mockColumn, title: 'Backlog', position: 1 };
      prisma.board.findUnique.mockResolvedValue(mockBoard);
      prisma.column.count.mockResolvedValue(3);
      prisma.column.updateMany.mockResolvedValue({ count: 2 });
      prisma.column.create.mockResolvedValue(created);

      const result = await service.create(boardId, {
        title: 'Backlog',
        position: 1,
      });

      expect(result).toEqual(created);
      expect(prisma.column.updateMany).toHaveBeenCalledWith({
        where: {
          board_id: boardId,
          position: { gte: 1 },
        },
        data: {
          position: { increment: 1 },
        },
      });
      expect(prisma.column.create).toHaveBeenCalledWith({
        data: {
          board_id: boardId,
          title: 'Backlog',
          position: 1,
        },
      });
    });

    it('clamps requested position to current column count', async () => {
      const created = { ...mockColumn, title: 'Done', position: 2 };
      prisma.board.findUnique.mockResolvedValue(mockBoard);
      prisma.column.count.mockResolvedValue(2);
      prisma.column.create.mockResolvedValue(created);

      const result = await service.create(boardId, {
        title: 'Done',
        position: 10,
      });

      expect(result).toEqual(created);
      expect(prisma.column.updateMany).not.toHaveBeenCalled();
      expect(prisma.column.create).toHaveBeenCalledWith({
        data: {
          board_id: boardId,
          title: 'Done',
          position: 2,
        },
      });
    });

    it('throws NotFoundException when board does not exist', async () => {
      prisma.board.findUnique.mockResolvedValue(null);

      await expect(
        service.create(boardId, { title: 'To Do' }),
      ).rejects.toThrow(NotFoundException);
    });

    it('throws BadRequestException when title is empty', async () => {
      await expect(service.create(boardId, { title: '   ' })).rejects.toThrow(
        BadRequestException,
      );
    });

    it('throws BadRequestException when title exceeds 80 chars', async () => {
      await expect(
        service.create(boardId, { title: 'a'.repeat(81) }),
      ).rejects.toThrow(BadRequestException);
    });

    it('throws BadRequestException when position is negative or non-integer', async () => {
      await expect(
        service.create(boardId, { title: 'To Do', position: -1 }),
      ).rejects.toThrow(BadRequestException);

      await expect(
        service.create(boardId, { title: 'To Do', position: 1.5 }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('update', () => {
    it('updates title only without shifting positions', async () => {
      const updated = { ...mockColumn, title: 'Renamed' };
      prisma.column.findUnique.mockResolvedValue(mockColumn);
      prisma.column.update.mockResolvedValue(updated);

      const result = await service.update(columnId, { title: '  Renamed  ' });

      expect(result).toEqual(updated);
      expect(prisma.$transaction).not.toHaveBeenCalled();
      expect(prisma.column.update).toHaveBeenCalledWith({
        where: { id: columnId },
        data: { title: 'Renamed' },
      });
    });

    it('shifts siblings up when moving column to an earlier position', async () => {
      const existing = { ...mockColumn, position: 3 };
      const updated = { ...mockColumn, title: 'Priority', position: 1 };
      prisma.column.findUnique.mockResolvedValue(existing);
      prisma.column.count.mockResolvedValue(4);
      prisma.column.updateMany.mockResolvedValue({ count: 2 });
      prisma.column.update.mockResolvedValue(updated);

      const result = await service.update(columnId, {
        title: 'Priority',
        position: 1,
      });

      expect(result).toEqual(updated);
      expect(prisma.$transaction).toHaveBeenCalledTimes(1);
      expect(prisma.column.updateMany).toHaveBeenCalledWith({
        where: {
          board_id: boardId,
          position: { gte: 1, lt: 3 },
        },
        data: {
          position: { increment: 1 },
        },
      });
      expect(prisma.column.update).toHaveBeenCalledWith({
        where: { id: columnId },
        data: { title: 'Priority', position: 1 },
      });
    });

    it('shifts siblings down when moving column to a later position', async () => {
      const existing = { ...mockColumn, position: 1 };
      const updated = { ...mockColumn, position: 3 };
      prisma.column.findUnique.mockResolvedValue(existing);
      prisma.column.count.mockResolvedValue(4);
      prisma.column.updateMany.mockResolvedValue({ count: 2 });
      prisma.column.update.mockResolvedValue(updated);

      const result = await service.update(columnId, { position: 3 });

      expect(result).toEqual(updated);
      expect(prisma.column.updateMany).toHaveBeenCalledWith({
        where: {
          board_id: boardId,
          position: { gt: 1, lte: 3 },
        },
        data: {
          position: { decrement: 1 },
        },
      });
      expect(prisma.column.update).toHaveBeenCalledWith({
        where: { id: columnId },
        data: { position: 3 },
      });
    });

    it('clamps target position to maxPosition when position exceeds count - 1', async () => {
      const existing = { ...mockColumn, position: 0 };
      const updated = { ...mockColumn, position: 2 };
      prisma.column.findUnique.mockResolvedValue(existing);
      prisma.column.count.mockResolvedValue(3);
      prisma.column.updateMany.mockResolvedValue({ count: 2 });
      prisma.column.update.mockResolvedValue(updated);

      const result = await service.update(columnId, { position: 99 });

      expect(result).toEqual(updated);
      expect(prisma.column.updateMany).toHaveBeenCalledWith({
        where: {
          board_id: boardId,
          position: { gt: 0, lte: 2 },
        },
        data: {
          position: { decrement: 1 },
        },
      });
    });

    it('does not shift siblings when target position equals current position', async () => {
      const existing = { ...mockColumn, position: 1 };
      const updated = { ...mockColumn, position: 1 };
      prisma.column.findUnique.mockResolvedValue(existing);
      prisma.column.count.mockResolvedValue(3);
      prisma.column.update.mockResolvedValue(updated);

      const result = await service.update(columnId, { position: 1 });

      expect(result).toEqual(updated);
      expect(prisma.column.updateMany).not.toHaveBeenCalled();
    });

    it('throws NotFoundException when column does not exist', async () => {
      prisma.column.findUnique.mockResolvedValue(null);

      await expect(
        service.update(columnId, { title: 'Renamed' }),
      ).rejects.toThrow(NotFoundException);
    });

    it('throws BadRequestException when no fields provided', async () => {
      await expect(service.update(columnId, {})).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('remove', () => {
    it('deletes column and re-indexes remaining columns', async () => {
      const existing = { ...mockColumn, position: 1 };
      prisma.column.findUnique.mockResolvedValue(existing);
      prisma.column.delete.mockResolvedValue(existing);
      prisma.column.updateMany.mockResolvedValue({ count: 2 });

      await expect(service.remove(columnId)).resolves.toBeUndefined();

      expect(prisma.$transaction).toHaveBeenCalledTimes(1);
      expect(prisma.column.delete).toHaveBeenCalledWith({
        where: { id: columnId },
      });
      expect(prisma.column.updateMany).toHaveBeenCalledWith({
        where: {
          board_id: boardId,
          position: { gt: 1 },
        },
        data: {
          position: { decrement: 1 },
        },
      });
    });

    it('throws NotFoundException when column does not exist', async () => {
      prisma.column.findUnique.mockResolvedValue(null);

      await expect(service.remove(columnId)).rejects.toThrow(NotFoundException);
    });
  });
});
