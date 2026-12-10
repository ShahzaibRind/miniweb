import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { HydratedDocument, Model, Types } from 'mongoose';
import { Visit } from './visit.schema.js';
import { InjectModel } from '@nestjs/mongoose';
import { Person } from '../people/person.schema.js';

export type VisitDocument = HydratedDocument<Visit>;

@Injectable()
export class VisitsService {
    constructor(
        @InjectModel(Visit.name) private readonly visitModel: Model<VisitDocument>,
        @InjectModel(Person.name) private readonly personModel: Model<any>,
    ) {}

    async create(data:{
        person: string;
        address: string;
        navigationType: string;
        found?: boolean;
    }) {
        if(!Types.ObjectId.isValid(data.person)) {
            throw new BadRequestException(`Invalid person ID: "${data.person}"`);
        }

        const person = await this.personModel.findById(data.person).exec();

        if (!person) {
            throw new Error(`Person with ID "${data.person}" not found.`);
        }
        return this.visitModel.create({
            ...data,
            address: data.address.trim().toLowerCase(),
        });
}
 
async findByPerson(personId: string) {
    if (!Types.ObjectId.isValid(personId)) {
      throw new BadRequestException('Invalid person ID.');
    }

    const person = await this.personModel
      .findById(personId)
      .exec();

    if (!person) {
      throw new NotFoundException('Person not found.');
    }

    return this.visitModel
      .find({
        person: new Types.ObjectId(personId),
      })
      .sort({ createdAt: -1 })
      .populate('person', 'name')
      .exec();
  }
}
