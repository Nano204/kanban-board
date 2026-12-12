import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Column } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateColumnDto } from './dto/create-column.dto';
import { UpdateColumnDto } from './dto/update-column.dto';

@Injectable()
export class ColumnsService {
  constructor(private readonly prisma: PrismaService) {}

  private validateTitle(title: unknown): string {
    if (typeof title !== 'string') {
      throw new BadRequestException('title is required and must be a string');
    }
    const trimmed = title.trim();
    if (trimmed.length === 0 || trimmed.length > 80) {
      throw new BadRequestException('title must be between 1 and 80 characters');
    }
    return trimmed;
  }

  private validatePosition(position: unknown): number {
    if (
      typeof position !== 'number' ||
      !Number.isInteger(position) ||
      position < 0
    ) {
      throw new BadRequestException(
        'position must be a non-negative integer',
      );
    }
    return position;
  }

  async create(boardId: string, dto: CreateColumnDto): Promise<Column> {
    if (!dto) {
      throw new BadRequestException('title is required and must be a string');
    }
    const title = this.validateTitle(dto.title);
    const requestedPosition =
      dto.position !== undefined
        ? this.validatePosition(dto.position)
        : undefined;

    const board = await this.prisma.board.findUnique({
      where: { id: boardId },
    });
    if (!board) {
      throw new NotFoundException(`Board ${boardId} not found`);
    }

    return this.prisma.$transaction(async (tx) => {
      const count = await tx.column.count({
        where: { board_id: boardId },
      });

      const targetPosition =
        requestedPosition === undefined
          ? count
          : Math.min(requestedPosition, count);

      if (requestedPosition !== undefined && targetPosition < count) {
        await tx.column.updateMany({
          where: {
            board_id: boardId,
            position: { gte: targetPosition },
          },
          data: {
            position: { increment: 1 },
          },
        });
      }

      return tx.column.create({
        data: {
          board_id: boardId,
          title,
          position: targetPosition,
        },
      });
    });
  }

  async update(columnId: string, dto: UpdateColumnDto): Promise<Column> {
    if (!dto || (dto.title === undefined && dto.position === undefined)) {
      throw new BadRequestException(
        'At least one of title or position must be provided',
      );
    }

    const title =
      dto.title !== undefined ? this.validateTitle(dto.title) : undefined;
    const requestedPosition =
      dto.position !== undefined
        ? this.validatePosition(dto.position)
        : undefined;

    const existing = await this.prisma.column.findUnique({
      where: { id: columnId },
    });
    if (!existing) {
      throw new NotFoundException(`Column ${columnId} not found`);
    }

    if (requestedPosition === undefined) {
      return this.prisma.column.update({
        where: { id: columnId },
        data: { title },
      });
    }

    return this.prisma.$transaction(async (tx) => {
      const totalColumns = await tx.column.count({
        where: { board_id: existing.board_id },
      });
      const maxPosition = Math.max(0, totalColumns - 1);
      const targetPosition = Math.min(requestedPosition, maxPosition);
      const oldPosition = existing.position;

      if (targetPosition < oldPosition) {
        await tx.column.updateMany({
          where: {
            board_id: existing.board_id,
            position: { gte: targetPosition, lt: oldPosition },
          },
          data: {
            position: { increment: 1 },
          },
        });
      } else if (targetPosition > oldPosition) {
        await tx.column.updateMany({
          where: {
            board_id: existing.board_id,
            position: { gt: oldPosition, lte: targetPosition },
          },
          data: {
            position: { decrement: 1 },
          },
        });
      }

      const data: { title?: string; position: number } = {
        position: targetPosition,
      };
      if (title !== undefined) {
        data.title = title;
      }

      return tx.column.update({
        where: { id: columnId },
        data,
      });
    });
  }

  async remove(columnId: string): Promise<void> {
    const existing = await this.prisma.column.findUnique({
      where: { id: columnId },
    });
    if (!existing) {
      throw new NotFoundException(`Column ${columnId} not found`);
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.column.delete({
        where: { id: columnId },
      });

      await tx.column.updateMany({
        where: {
          board_id: existing.board_id,
          position: { gt: existing.position },
        },
        data: {
          position: { decrement: 1 },
        },
      });
    });
  }
}
