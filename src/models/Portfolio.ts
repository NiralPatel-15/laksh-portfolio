import { Document, Model, Schema, model, models } from "mongoose";

export interface IPortfolio extends Document {
  fullName: string;
  profession: string;
  tagline: string;

  about: string;

  profileImage: string;
  coverImage?: string;

  resume: string;

  email: string;
  phone?: string;
  location?: string;

  yearsOfExperience: number;

  availableForWork: boolean;

  createdAt: Date;
  updatedAt: Date;
}

const PortfolioSchema = new Schema<IPortfolio>(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    profession: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    tagline: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },

    about: {
      type: String,
      required: true,
    },

    profileImage: {
      type: String,
      default: "",
    },

    coverImage: {
      type: String,
      default: "",
    },

    resume: {
      type: String,
      default: "",
    },

    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

    phone: {
      type: String,
      default: "",
    },

    location: {
      type: String,
      default: "",
    },

    yearsOfExperience: {
      type: Number,
      default: 0,
      min: 0,
    },

    availableForWork: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

PortfolioSchema.index({ email: 1 });

const Portfolio: Model<IPortfolio> =
  models.Portfolio || model<IPortfolio>("Portfolio", PortfolioSchema);

export default Portfolio;
