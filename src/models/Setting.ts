import { Document, Model, Schema, model, models } from "mongoose";

export interface ISetting extends Document {
  siteTitle: string;
  siteDescription: string;
  siteKeywords: string[];

  logo: string;
  favicon: string;
  ogImage: string;

  primaryColor: string;
  secondaryColor: string;

  footerText: string;
  copyrightText: string;

  googleAnalyticsId?: string;

  maintenanceMode: boolean;

  createdAt: Date;
  updatedAt: Date;
}

const SettingSchema = new Schema<ISetting>(
  {
    siteTitle: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    siteDescription: {
      type: String,
      required: true,
      trim: true,
      maxlength: 300,
    },

    siteKeywords: {
      type: [String],
      default: [],
    },

    logo: {
      type: String,
      default: "",
    },

    favicon: {
      type: String,
      default: "",
    },

    ogImage: {
      type: String,
      default: "",
    },

    primaryColor: {
      type: String,
      default: "#000000",
    },

    secondaryColor: {
      type: String,
      default: "#FFFFFF",
    },

    footerText: {
      type: String,
      default: "",
      maxlength: 200,
    },

    copyrightText: {
      type: String,
      default: "",
      maxlength: 200,
    },

    googleAnalyticsId: {
      type: String,
      default: "",
    },

    maintenanceMode: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

const Setting: Model<ISetting> =
  models.Setting || model<ISetting>("Setting", SettingSchema);

export default Setting;
