import { Schema, models, model } from "mongoose";

const ActivityLogSchema = new Schema(
    {
        issue: { type: Schema.Types.ObjectId, ref: "Issue", required: true },
        field: { type: String, required: true },
        oldValue: { type: String },
        newValue: { type: String },
        changedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    },
    { timestamps: true }
);

export default models.ActivityLog || model("ActivityLog", ActivityLogSchema);