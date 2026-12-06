import { Document, Model, Schema, model, models } from "mongoose";

export enum AdminRole {
  SUPER_ADMIN = "super_admin",
  ADMIN = "admin",
}

export interface IAdmin extends Document {
  name: string;
  email: string;
  password: string;

  profileImage?: string;

  role: AdminRole;

  isActive: boolean;
  emailVerified: boolean;

  lastLogin?: Date;

  createdAt: Date;
  updatedAt: Date;
}

const AdminSchema = new Schema<IAdmin>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 80,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email"],
    },

    password: {
      type: String,
      required: true,
      minlength: 8,
      select: false,
    },

    profileImage: {
      type: String,
      default: "",
    },

    role: {
      type: String,
      enum: Object.values(AdminRole),
      default: AdminRole.SUPER_ADMIN,
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    emailVerified: {
      type: Boolean,
      default: false,
    },

    lastLogin: {
      type: Date,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

const Admin: Model<IAdmin> =
  models.Admin || model<IAdmin>("Admin", AdminSchema);

export default Admin;
