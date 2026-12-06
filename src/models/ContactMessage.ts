import { Document, Model, Schema, model, models } from "mongoose";

export enum ContactStatus {
  NEW = "new",
  READ = "read",
  REPLIED = "replied",
  ARCHIVED = "archived",
}

export interface IContactMessage extends Document {
  name: string;
  email: string;
  phone?: string;

  company?: string;

  subject: string;

  service?: string;

  budget?: string;

  message: string;

  status: ContactStatus;

  isStarred: boolean;

  ipAddress?: string;

  userAgent?: string;

  createdAt: Date;
  updatedAt: Date;
}

const ContactMessageSchema = new Schema<IContactMessage>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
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
      trim: true,
    },

    company: {
      type: String,
      default: "",
      trim: true,
    },

    subject: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },

    service: {
      type: String,
      default: "",
      trim: true,
    },

    budget: {
      type: String,
      default: "",
      trim: true,
    },

    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 5000,
    },

    status: {
      type: String,
      enum: Object.values(ContactStatus),
      default: ContactStatus.NEW,
    },

    isStarred: {
      type: Boolean,
      default: false,
    },

    ipAddress: {
      type: String,
      default: "",
    },

    userAgent: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

ContactMessageSchema.index({ status: 1 });
ContactMessageSchema.index({ createdAt: -1 });
ContactMessageSchema.index({ email: 1 });
ContactMessageSchema.index({ isStarred: 1 });

const ContactMessage: Model<IContactMessage> =
  models.ContactMessage ||
  model<IContactMessage>("ContactMessage", ContactMessageSchema);

export default ContactMessage;
