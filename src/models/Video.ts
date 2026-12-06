import { Document, Model, Schema, model, models } from "mongoose";

export enum VideoPlatform {
  YOUTUBE = "YouTube",
  VIMEO = "Vimeo",
  INSTAGRAM = "Instagram",
  DRIVE = "Google Drive",
  OTHER = "Other",
}

export enum VideoStatus {
  DRAFT = "draft",
  PUBLISHED = "published",
}

export interface IVideo extends Document {
  title: string;
  slug: string;

  description: string;

  thumbnail: string;

  videoUrl: string;

  platform: VideoPlatform;

  duration?: string;

  category: string;

  featured: boolean;

  displayOrder: number;

  views?: number;

  status: VideoStatus;

  createdAt: Date;
  updatedAt: Date;
}

const VideoSchema = new Schema<IVideo>(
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

    description: {
      type: String,
      required: true,
      trim: true,
    },

    thumbnail: {
      type: String,
      required: true,
    },

    videoUrl: {
      type: String,
      required: true,
    },

    platform: {
      type: String,
      enum: Object.values(VideoPlatform),
      default: VideoPlatform.YOUTUBE,
    },

    duration: {
      type: String,
      default: "",
    },

    category: {
      type: String,
      default: "Showreel",
    },

    featured: {
      type: Boolean,
      default: false,
    },

    displayOrder: {
      type: Number,
      default: 0,
    },

    views: {
      type: Number,
      default: 0,
      min: 0,
    },

    status: {
      type: String,
      enum: Object.values(VideoStatus),
      default: VideoStatus.PUBLISHED,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

VideoSchema.index({ slug: 1 });
VideoSchema.index({ featured: 1 });
VideoSchema.index({ status: 1 });
VideoSchema.index({ displayOrder: 1 });

const Video: Model<IVideo> =
  models.Video || model<IVideo>("Video", VideoSchema);

export default Video;
