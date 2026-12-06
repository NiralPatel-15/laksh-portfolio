import { Document, Model, Schema, model, models } from "mongoose";

export interface ISkill extends Document {
  name: string;

  category: string;

  icon: string;

  proficiency: number;

  experience: number;

  description?: string;

  featured: boolean;

  displayOrder: number;

  isVisible: boolean;

  createdAt: Date;
  updatedAt: Date;
}

const SkillSchema = new Schema<ISkill>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      unique: true,
      maxlength: 100,
    },

    category: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    icon: {
      type: String,
      default: "",
    },

    proficiency: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },

    experience: {
      type: Number,
      default: 0,
      min: 0,
    },

    description: {
      type: String,
      default: "",
      maxlength: 500,
    },

    featured: {
      type: Boolean,
      default: false,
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

SkillSchema.index({ name: 1 }, { unique: true });
SkillSchema.index({ category: 1 });
SkillSchema.index({ featured: 1 });
SkillSchema.index({ displayOrder: 1 });
SkillSchema.index({ isVisible: 1 });

const Skill: Model<ISkill> =
  models.Skill || model<ISkill>("Skill", SkillSchema);

export default Skill;
