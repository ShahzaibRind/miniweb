import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { PeopleService } from './people.service.js';

@Controller('people')
export class PeopleController {
    constructor(private readonly peopleService: PeopleService) {}
    @Post()
    create(@Body('name') name: string) {
        return this.peopleService.create(name);
}
    @Get()
    findAll() {
        return this.peopleService.findAll();
    }
    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.peopleService.fineOne(id);
    }
}