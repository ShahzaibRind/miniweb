import { Injectable, NotFoundException } from '@nestjs/common';
import { Site, SiteDocument } from './site.schema.js';
import { Model } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';

@Injectable()
export class SitesService {
    constructor(
        @InjectModel(Site.name)
private readonly siteModel: Model<SiteDocument>,
) {}
  async create(data: {
    address: string;
    title: string;
    html: string;
    author: string;
  }) {
    const address = data.address.trim().toLowerCase();
    const existing = await this.siteModel.findOne({ address });

    if (existing) {
      throw new Error(`Site with address "${address}" already exists.`);
    }
    return this.siteModel.create({
      ...data,
      address,
    });
  }
   async findAll() {
    return this.siteModel.find()
      .populate('author', 'name')
      .sort({ address: 1 })
      .exec();
  }
  async findByAddress(address: string) {
    const site = await this.siteModel.findOne({
      address: address.trim().toLowerCase(),
    }).populate('author', 'name').exec();

    if (!site) {
      throw new NotFoundException('Website not found');
    }

    return site;
  }
    async search(query: string) {
    const term = query.trim();

    if (!term) return [];

    return this.siteModel.find({
      $text: { $search: term },
    }).select('address title html author')
      .populate('author', 'name')
      .exec();
  }
}