import {
  Body,
  Controller,
  Get,
  Param,
  Post,
} from '@nestjs/common';
import { VisitsService } from './visits.service.js';


@Controller('visits')
export class VisitsController {
  constructor(private readonly visitsService: VisitsService) {}
   @Post()
  create(
    @Body()
    body: {
      person: string;
      address: string;
      navigationType: string;
      found?: boolean;
    },
     ) {
    return this.visitsService.create(body);
  }
    @Get(':personId')
  findByPerson(@Param('personId') personId: string) {
    return this.visitsService.findByPerson(personId);
  }
}
