import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MedicineEntity } from './entities/medicine.entity';
import { MedicinesService } from './medicines.service';
import { MedicinesController } from './medicines.controller';

@Module({
  imports: [TypeOrmModule.forFeature([MedicineEntity])],
  providers: [MedicinesService],
  controllers: [MedicinesController],
})
export class MedicinesModule {}
