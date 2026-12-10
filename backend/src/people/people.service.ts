import { Injectable, NotFoundException,ConflictException,BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Person, PersonDocument } from './person.schema.js';
import { Model, Types } from 'mongoose';


@Injectable()
export class PeopleService {
    constructor(
        @InjectModel(Person.name) private readonly personModel: Model<PersonDocument>,
) {}

async create(name: string){ 
    const normalizedName = name.trim();

    if(!normalizedName) {
        throw new BadRequestException('Name cannot be empty.');
    }

    const existing = await this.personModel.findOne({ name: normalizedName });

    if(existing) {
        throw new Error(`Person with name "${normalizedName}" already exists.`);
    }
    return this.personModel.create({ name: normalizedName });
}
    async findAll() {
        return this.personModel.find().sort ({ name: 1 }).exec();
    }
    async findOne(id: string) {
        if(!Types.ObjectId.isValid(id)) {
            throw new BadRequestException(`Invalid person ID: "${id}"`);
        }
        const person = await this.personModel.findById(id).exec();
        if(!person) {
            throw new NotFoundException(`Person with name "${name}" not found.`);
        }
        return person;
    }
}
