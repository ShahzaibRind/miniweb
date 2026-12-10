import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";

export type VisitDocument = HydratedDocument<Visit>;

@Schema({timestamps: true})
export class Visit {
    @Prop({ type: Types.ObjectId, ref: 'Person', required: true })
    person!: Types.ObjectId;

    @Prop({ type: String, required: true, lowercase: true, trim: true })
    address!: string;

     @Prop({
        type: String,
    required: true,
    enum: ['typed', 'link', 'history', 'search', 'forward', 'back'],
  })
   navigationType!: string;

  @Prop({ type: Boolean, required: false, default: false })
  found!: boolean;
}
export const VisitSchema = SchemaFactory.createForClass(Visit);