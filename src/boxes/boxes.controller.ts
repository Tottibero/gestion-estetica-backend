import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Put,
} from '@nestjs/common';
import { BoxesService } from './boxes.service';
import { CreateBoxDto } from './dto/create-box.dto';
import { UpdateBoxDto } from './dto/update-box.dto';
import { SetCellDto } from './dto/set-cell.dto';

@Controller('boxes')
export class BoxesController {
  constructor(private readonly service: BoxesService) {}

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateBoxDto) {
    return this.service.create(dto);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateBoxDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }

  @Put(':id/cells/:row/:col')
  setCell(
    @Param('id') id: string,
    @Param('row', ParseIntPipe) row: number,
    @Param('col', ParseIntPipe) col: number,
    @Body() dto: SetCellDto,
  ) {
    return this.service.setCell(id, row, col, dto);
  }

  @Delete(':id/cells/:row/:col')
  clearCell(
    @Param('id') id: string,
    @Param('row', ParseIntPipe) row: number,
    @Param('col', ParseIntPipe) col: number,
  ) {
    return this.service.clearCell(id, row, col);
  }
}
