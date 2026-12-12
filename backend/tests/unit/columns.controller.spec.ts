import { Test, TestingModule } from '@nestjs/testing';
import { ColumnsController } from '../../src/columns/columns.controller';
import { ColumnsService } from '../../src/columns/columns.service';

describe('ColumnsController', () => {
  let controller: ColumnsController;
  let service: {
    create: jest.Mock;
    update: jest.Mock;
    remove: jest.Mock;
  };

  const boardId = '11111111-1111-1111-1111-111111111111';
  const columnId = '22222222-2222-2222-2222-222222222222';

  const mockColumn = {
    id: columnId,
    board_id: boardId,
    title: 'To Do',
    position: 0,
    created_at: new Date('2026-01-01T00:00:00Z'),
    updated_at: new Date('2026-01-01T00:00:00Z'),
  };

  beforeEach(async () => {
    service = {
      create: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ColumnsController],
      providers: [{ provide: ColumnsService, useValue: service }],
    }).compile();

    controller = module.get<ColumnsController>(ColumnsController);
  });

  it('create delegates to ColumnsService.create', async () => {
    service.create.mockResolvedValue(mockColumn);

    const dto = { title: 'To Do' };
    const result = await controller.create(boardId, dto);

    expect(result).toEqual(mockColumn);
    expect(service.create).toHaveBeenCalledWith(boardId, dto);
  });

  it('update delegates to ColumnsService.update', async () => {
    const updated = { ...mockColumn, title: 'In Progress', position: 1 };
    service.update.mockResolvedValue(updated);

    const dto = { title: 'In Progress', position: 1 };
    const result = await controller.update(columnId, dto);

    expect(result).toEqual(updated);
    expect(service.update).toHaveBeenCalledWith(columnId, dto);
  });

  it('remove delegates to ColumnsService.remove', async () => {
    service.remove.mockResolvedValue(undefined);

    await expect(controller.remove(columnId)).resolves.toBeUndefined();
    expect(service.remove).toHaveBeenCalledWith(columnId);
  });
});
