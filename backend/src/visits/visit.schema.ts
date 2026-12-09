import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Types } from "mongoose";

@Schema({timestamps: true})
export class Visit {
    @Prop({ type: Types.ObjectId, ref: 'Person', required: true })
    person: Types.ObjectId;

    @Prop({ required: true, lowercase: true, trim: true })
    address: string;

     @Prop({
    required: true,
    enum: ['typed', 'link', 'history', 'search', 'forward', 'back'],
  })
   navigationType: string;

  @Prop({ default: false })
  found: boolean;
}
export const VisitSchema = SchemaFactory.createForClass(Visit);