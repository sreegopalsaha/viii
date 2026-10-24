import mongoose, { Schema, Document, Model } from "mongoose";

export type EndpointType = "redirect" | "text" | "json";

export interface IEndpoint extends Document {
  path: string;
  type: EndpointType;
  destination?: string;
  body?: string;
  enabled: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const EndpointSchema = new Schema<IEndpoint>(
  {
    path: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    type: {
      type: String,
      required: true,
      enum: ["redirect", "text", "json"],
      index: true,
    },
    destination: {
      type: String,
      trim: true,
      default: "",
    },
    body: {
      type: String,
      default: "",
    },
    enabled: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

export const Endpoint: Model<IEndpoint> =
  mongoose.models.Endpoint || mongoose.model<IEndpoint>("Endpoint", EndpointSchema);
