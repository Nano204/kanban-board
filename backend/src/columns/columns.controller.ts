import {
  Body,
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { ColumnsService } from './columns.service';
import { CreateColumnDto } from './dto/create-column.dto';
import { UpdateColumnDto } from './dto/update-column.dto';

@Controller()
export class ColumnsController {
  constructor(private readonly columnsService: ColumnsService) {}

  @Post('boards/:boardId/columns')
  @HttpCode(HttpStatus.CREATED)
  create(
    @Param('boardId', new ParseUUIDPipe()) boardId: string,
    @Body() dto: CreateColumnDto,
  ) {
    return this.columnsService.create(boardId, dto);
  }

  @Patch('columns/:columnId')
  update(
    @Param('columnId', new ParseUUIDPipe()) columnId: string,
    @Body() dto: UpdateColumnDto,
  ) {
    return this.columnsService.update(columnId, dto);
  }

  @Delete('columns/:columnId')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('columnId', new ParseUUIDPipe()) columnId: string) {
    return this.columnsService.remove(columnId);
  }
}
