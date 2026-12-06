import { Document, Model, Schema, model, models } from "mongoose";

export interface IStatistic extends Document {
  title: string;
  value: number;
  suffix?: string;
  icon?: string;
  description?: string;
  displayOrder: number;
  isVisible: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const StatisticSchema = new Schema<IStatistic>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    value: {
      type: Number,
      required: true,
      min: 0,
    },

    suffix: {
      type: String,
      default: "",
      trim: true,
      maxlength: 10,
    },

    icon: {
      type: String,
      default: "",
    },

    description: {
      type: String,
      default: "",
      maxlength: 250,
    },

    displayOrder: {
      type: Number,
      default: 0,
      min: 0,
    },

    isVisible: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

StatisticSchema.index({ displayOrder: 1 });
StatisticSchema.index({ isVisible: 1 });

const Statistic: Model<IStatistic> =
  models.Statistic || model<IStatistic>("Statistic", StatisticSchema);

export default Statistic;
