import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { SitesService } from './sites.service.js';

@Controller('sites')
export class SitesController {
    constructor(private readonly sitesService: SitesService) {}

    @Post()
    create(@Body() body: { address: string; title: string, html: string; author: string },
) {
        return this.sitesService.create(body);
}

    @Get()
    findAll() {
        return this.sitesService.findAll();
    }
    @Get('search')
    search(@Query('q') query: string) {
        return this.sitesService.search(query || '');
    }
    @Get(':address')
    findByAddress(@Param('address') address: string) {
        return this.sitesService.findByAddress(address);
    }
}
