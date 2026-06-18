import { Document, Model, Schema, models, model } from "mongoose";

// Define the PipelineCard interface
export interface IPipelineCard {
  title: string;
  resortName: string;
  address: string;
  powerCapacity: string;
  identifier: number;
  contactName: string;
  price: string;
}

// Extend the PipelineCard interface with Mongoose Document
export interface IPipelineCardDocument extends IPipelineCard, Document {}

// Define the PipelineCard model type
export interface IPipelineCardModel extends Model<IPipelineCardDocument> {}

// Define the Mongoose schema
const pipelineCardSchema = new Schema<
  IPipelineCardDocument,
  IPipelineCardModel
>(
  {
    title: {
      type: String,
      trim: true,
    },
    resortName: {
      type: String,
      trim: true,
    },
    address: {
      type: String,
      trim: true,
    },
    powerCapacity: {
      type: String,
      trim: true,
    },
    identifier: {
      type: Number,
    },
    contactName: {
      type: String,
      trim: true,
    },
    price: {
      type: String,
      trim: true,
    },
  },
  { timestamps: true }
);

// Create or retrieve the PipelineCard model
const PipelineCard: IPipelineCardModel =
  models?.PipelineCard ||
  model<IPipelineCardDocument, IPipelineCardModel>(
    "PipelineCard",
    pipelineCardSchema
  );

export default PipelineCard;
