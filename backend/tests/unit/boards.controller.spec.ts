import { Test, TestingModule } from '@nestjs/testing';
import { BoardsController } from '../../src/boards/boards.controller';
import { BoardsService } from '../../src/boards/boards.service';

describe('BoardsController', () => {
  let controller: BoardsController;
  let service: {
    findAll: jest.Mock;
    create: jest.Mock;
    findOne: jest.Mock;
    update: jest.Mock;
    remove: jest.Mock;
  };

  const mockBoard = {
    id: '11111111-1111-1111-1111-111111111111',
    title: 'Sprint Board',
    description: 'Main sprint board',
    created_at: new Date('2026-01-01T00:00:00Z'),
    updated_at: new Date('2026-01-01T00:00:00Z'),
  };

  beforeEach(async () => {
    service = {
      findAll: jest.fn(),
      create: jest.fn(),
      findOne: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [BoardsController],
      providers: [{ provide: BoardsService, useValue: service }],
    }).compile();

    controller = module.get<BoardsController>(BoardsController);
  });

  it('findAll delegates to BoardsService.findAll', async () => {
    service.findAll.mockResolvedValue([mockBoard]);

    const result = await controller.findAll();

    expect(result).toEqual([mockBoard]);
    expect(service.findAll).toHaveBeenCalledTimes(1);
  });

  it('create delegates to BoardsService.create', async () => {
    service.create.mockResolvedValue(mockBoard);

    const dto = { title: 'Sprint Board', description: 'Main sprint board' };
    const result = await controller.create(dto);

    expect(result).toEqual(mockBoard);
    expect(service.create).toHaveBeenCalledWith(dto);
  });

  it('findOne delegates to BoardsService.findOne', async () => {
    const detailed = { ...mockBoard, columns: [], labels: [] };
    service.findOne.mockResolvedValue(detailed);

    const result = await controller.findOne(mockBoard.id);

    expect(result).toEqual(detailed);
    expect(service.findOne).toHaveBeenCalledWith(mockBoard.id);
  });

  it('update delegates to BoardsService.update', async () => {
    const updated = { ...mockBoard, title: 'Updated' };
    service.update.mockResolvedValue(updated);

    const result = await controller.update(mockBoard.id, { title: 'Updated' });

    expect(result).toEqual(updated);
    expect(service.update).toHaveBeenCalledWith(mockBoard.id, {
      title: 'Updated',
    });
  });

  it('remove delegates to BoardsService.remove', async () => {
    service.remove.mockResolvedValue(undefined);

    await expect(controller.remove(mockBoard.id)).resolves.toBeUndefined();
    expect(service.remove).toHaveBeenCalledWith(mockBoard.id);
  });
});
