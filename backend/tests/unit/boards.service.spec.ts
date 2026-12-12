import { BadRequestException, NotFoundException } from '@nestjs/common';
import { BoardsService } from '../../src/boards/boards.service';
import { PrismaService } from '../../src/prisma/prisma.service';

describe('BoardsService', () => {
  let service: BoardsService;
  let prisma: {
    board: {
      findMany: jest.Mock;
      create: jest.Mock;
      findUnique: jest.Mock;
      update: jest.Mock;
      delete: jest.Mock;
    };
  };

  const mockBoard = {
    id: '11111111-1111-1111-1111-111111111111',
    title: 'Sprint Board',
    description: 'Main sprint board',
    created_at: new Date('2026-01-01T00:00:00Z'),
    updated_at: new Date('2026-01-01T00:00:00Z'),
  };

  beforeEach(() => {
    prisma = {
      board: {
        findMany: jest.fn(),
        create: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
    };
    service = new BoardsService(prisma as unknown as PrismaService);
  });

  describe('findAll', () => {
    it('returns all boards ordered by created_at desc', async () => {
      prisma.board.findMany.mockResolvedValue([mockBoard]);

      const result = await service.findAll();

      expect(result).toEqual([mockBoard]);
      expect(prisma.board.findMany).toHaveBeenCalledWith({
        orderBy: { created_at: 'desc' },
      });
    });
  });

  describe('create', () => {
    it('creates a board with trimmed title and description', async () => {
      prisma.board.create.mockResolvedValue(mockBoard);

      const result = await service.create({
        title: '  Sprint Board  ',
        description: 'Main sprint board',
      });

      expect(result).toEqual(mockBoard);
      expect(prisma.board.create).toHaveBeenCalledWith({
        data: {
          title: 'Sprint Board',
          description: 'Main sprint board',
        },
      });
    });

    it('throws BadRequestException when title is empty', async () => {
      await expect(service.create({ title: '   ' })).rejects.toThrow(
        BadRequestException,
      );
    });

    it('throws BadRequestException when title exceeds 120 chars', async () => {
      await expect(
        service.create({ title: 'a'.repeat(121) }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('findOne', () => {
    it('returns board with columns, cards, labels, and comments', async () => {
      const detailedBoard = { ...mockBoard, columns: [], labels: [] };
      prisma.board.findUnique.mockResolvedValue(detailedBoard);

      const result = await service.findOne(mockBoard.id);

      expect(result).toEqual(detailedBoard);
    });

    it('throws NotFoundException when board does not exist', async () => {
      prisma.board.findUnique.mockResolvedValue(null);

      await expect(service.findOne(mockBoard.id)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    it('updates a board when found', async () => {
      const updated = { ...mockBoard, title: 'Renamed Board' };
      prisma.board.findUnique.mockResolvedValue(mockBoard);
      prisma.board.update.mockResolvedValue(updated);

      const result = await service.update(mockBoard.id, {
        title: 'Renamed Board',
      });

      expect(result).toEqual(updated);
      expect(prisma.board.update).toHaveBeenCalledWith({
        where: { id: mockBoard.id },
        data: { title: 'Renamed Board' },
      });
    });

    it('throws NotFoundException when board does not exist', async () => {
      prisma.board.findUnique.mockResolvedValue(null);

      await expect(
        service.update(mockBoard.id, { title: 'Renamed' }),
      ).rejects.toThrow(NotFoundException);
    });

    it('throws BadRequestException when no fields provided', async () => {
      await expect(service.update(mockBoard.id, {})).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('remove', () => {
    it('deletes a board when found', async () => {
      prisma.board.findUnique.mockResolvedValue(mockBoard);
      prisma.board.delete.mockResolvedValue(mockBoard);

      await expect(service.remove(mockBoard.id)).resolves.toBeUndefined();
      expect(prisma.board.delete).toHaveBeenCalledWith({
        where: { id: mockBoard.id },
      });
    });

    it('throws NotFoundException when board does not exist', async () => {
      prisma.board.findUnique.mockResolvedValue(null);

      await expect(service.remove(mockBoard.id)).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
