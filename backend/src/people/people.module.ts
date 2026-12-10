import { Module } from '@nestjs/common';
import { PeopleService } from './people.service.js';
import { MongooseModule } from '@nestjs/mongoose';
import { Person, PersonSchema } from './person.schema.js';
import { PeopleController } from './people.controller.js';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Person.name, schema: PersonSchema }]),
  ],
  controllers: [PeopleController],
  providers: [PeopleService],
  exports: [PeopleService],

})
export class PeopleModule {}
