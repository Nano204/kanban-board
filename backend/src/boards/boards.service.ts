import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Board } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBoardDto } from './dto/create-board.dto';
import { UpdateBoardDto } from './dto/update-board.dto';

@Injectable()
export class BoardsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(): Promise<Board[]> {
    return this.prisma.board.findMany({
      orderBy: { created_at: 'desc' },
    });
  }

  async create(dto: CreateBoardDto): Promise<Board> {
    if (!dto || typeof dto.title !== 'string') {
      throw new BadRequestException('title is required and must be a string');
    }
    const title = dto.title.trim();
    if (title.length === 0 || title.length > 120) {
      throw new BadRequestException(
        'title must be between 1 and 120 characters',
      );
    }
    if (
      dto.description !== undefined &&
      dto.description !== null &&
      typeof dto.description !== 'string'
    ) {
      throw new BadRequestException('description must be a string or null');
    }

    return this.prisma.board.create({
      data: {
        title,
        description: dto.description ?? null,
      },
    });
  }

  async findOne(boardId: string) {
    const board = await this.prisma.board.findUnique({
      where: { id: boardId },
      include: {
        columns: {
          orderBy: { position: 'asc' },
          include: {
            cards: {
              orderBy: { position: 'asc' },
              include: {
                card_labels: {
                  include: {
                    label: true,
                  },
                },
                comments: {
                  orderBy: { created_at: 'asc' },
                },
              },
            },
          },
        },
        labels: true,
      },
    });

    if (!board) {
      throw new NotFoundException(`Board ${boardId} not found`);
    }

    return board;
  }

  async update(boardId: string, dto: UpdateBoardDto): Promise<Board> {
    if (!dto || (dto.title === undefined && dto.description === undefined)) {
      throw new BadRequestException(
        'At least one of title or description must be provided',
      );
    }

    const data: { title?: string; description?: string | null } = {};

    if (dto.title !== undefined) {
      if (typeof dto.title !== 'string') {
        throw new BadRequestException('title must be a string');
      }
      const title = dto.title.trim();
      if (title.length === 0 || title.length > 120) {
        throw new BadRequestException(
          'title must be between 1 and 120 characters',
        );
      }
      data.title = title;
    }

    if (dto.description !== undefined) {
      if (dto.description !== null && typeof dto.description !== 'string') {
        throw new BadRequestException('description must be a string or null');
      }
      data.description = dto.description;
    }

    const existing = await this.prisma.board.findUnique({
      where: { id: boardId },
    });
    if (!existing) {
      throw new NotFoundException(`Board ${boardId} not found`);
    }

    return this.prisma.board.update({
      where: { id: boardId },
      data,
    });
  }

  async remove(boardId: string): Promise<void> {
    const existing = await this.prisma.board.findUnique({
      where: { id: boardId },
    });
    if (!existing) {
      throw new NotFoundException(`Board ${boardId} not found`);
    }

    await this.prisma.board.delete({
      where: { id: boardId },
    });
  }
}
