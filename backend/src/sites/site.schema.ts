import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";

export type SiteDocument = HydratedDocument<Site>;

@Schema({timestamps: true})
export class Site {
    @Prop({type: String, required: true, unique: true, lowercase: true, trim: true})
    address!: string;

    @Prop({type: String, required: true, unique: true, trim: true})
    title!: string;

    @Prop({type: String, required: true})
    html!: string;

    @Prop({type: Types.ObjectId, ref: 'Person', required: true})
    author!: Types.ObjectId;
}

export const SiteSchema = SchemaFactory.createForClass(Site);

SiteSchema.index({
  title: 'text',
  html: 'text',
  address: 'text',
});