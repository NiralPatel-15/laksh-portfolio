import { Document, Model, Schema, model, models } from "mongoose";

export enum ProjectStatus {
  DRAFT = "draft",
  PUBLISHED = "published",
}

export interface IProject extends Document {
  title: string;
  slug: string;

  clientName?: string;
  projectType: string;

  shortDescription: string;
  description: string;

  thumbnail: string;
  gallery: string[];

  videoUrl?: string;
  youtubeUrl?: string;
  instagramUrl?: string;
  behanceUrl?: string;
  driveUrl?: string;

  softwareUsed: string[];

  completionDate?: Date;

  featured: boolean;

  displayOrder: number;

  status: ProjectStatus;

  createdAt: Date;
  updatedAt: Date;
}

const ProjectSchema = new Schema<IProject>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    clientName: {
      type: String,
      default: "",
      trim: true,
    },

    projectType: {
      type: String,
      required: true,
      trim: true,
    },

    shortDescription: {
      type: String,
      required: true,
      maxlength: 250,
      trim: true,
    },

    description: {
      type: String,
      required: true,
    },

    thumbnail: {
      type: String,
      required: true,
    },

    gallery: {
      type: [String],
      default: [],
    },

    videoUrl: {
      type: String,
      default: "",
    },

    youtubeUrl: {
      type: String,
      default: "",
    },

    instagramUrl: {
      type: String,
      default: "",
    },

    behanceUrl: {
      type: String,
      default: "",
    },

    driveUrl: {
      type: String,
      default: "",
    },

    softwareUsed: {
      type: [String],
      default: [],
    },

    completionDate: {
      type: Date,
    },

    featured: {
      type: Boolean,
      default: false,
    },

    displayOrder: {
      type: Number,
      default: 0,
    },

    status: {
      type: String,
      enum: Object.values(ProjectStatus),
      default: ProjectStatus.DRAFT,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

ProjectSchema.index({ slug: 1 });
ProjectSchema.index({ status: 1 });
ProjectSchema.index({ featured: 1 });
ProjectSchema.index({ displayOrder: 1 });

const Project: Model<IProject> =
  models.Project || model<IProject>("Project", ProjectSchema);

export default Project;
