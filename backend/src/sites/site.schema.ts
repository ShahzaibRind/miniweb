import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";



@Schema({timestamps: true})
export class Site {
    @Prop({required: true, unique: true, trim: true})
    address: string;

    @Prop({required: true, unique: true, trim: true})
    title: string;

    @Prop({required: true, unique: true, trim: true})
    html: string;

    @Prop({required: true, unique: true, trim: true})
    author: string;
}

export const SiteSchema = SchemaFactory.createForClass(Site);