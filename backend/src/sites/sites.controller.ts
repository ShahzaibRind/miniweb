import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { SitesService } from './sites.service.js';
import { CreateSiteDto } from './dto/create-site.dto.js';

@Controller('sites')
export class SitesController {
    constructor(private readonly sitesService: SitesService) {}

    @Post()
    create(@Body() body: CreateSiteDto) {
        return this.sitesService.create(body);
    }

    @Get('search')
    search(@Query('q') query: string) {
        return this.sitesService.search(query || '');
    }
    @Get()
    findAll() {
        return this.sitesService.findAll();
    }
    @Get(':address')
    findByAddress(@Param('address') address: string) {
        return this.sitesService.findByAddress(address);
    }
}
