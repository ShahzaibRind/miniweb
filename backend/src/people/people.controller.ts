import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { PeopleService } from './people.service.js';
import { CreatePersonDto } from './dto/create-person.dto.js';

@Controller('people')
export class PeopleController {
    constructor(private readonly peopleService: PeopleService) {}

    @Post()
    create(@Body() body: CreatePersonDto) {
        return this.peopleService.create(body.name);
}
    @Get()
    findAll() {
        return this.peopleService.findAll();
    }
    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.peopleService.findOne(id);
    }
}