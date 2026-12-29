import mongoose, { Schema, Model } from "mongoose";

interface ILoginAttempt {
  _id: string;
  count: number;
  expiresAt: Date;
}

const loginAttemptSchema = new Schema<ILoginAttempt>({
  _id: { type: String, required: true },
  count: { type: Number, required: true },
  // MongoDB deletes the record once this time has passed.
  expiresAt: { type: Date, required: true, expires: 0 },
});

export const LoginAttempt: Model<ILoginAttempt> =
  mongoose.models?.LoginAttempt ||
  mongoose.model<ILoginAttempt>("LoginAttempt", loginAttemptSchema);
