import { Schema, models, model } from "mongoose";

const IssueSchema = new Schema(
    {
        title: { type: String, required: true, trim: true },
        description: { type: String, required: true },
        type: { type: String, enum: ["Bug", "Task"], required: true },
        priority: { type: String, enum: ["Low", "Medium", "High"], required: true },
        status: {
            type: String,
            enum: ["Open", "In Progress", "Resolved", "Closed"],
            default: "Open",
        },
        assignee: { type: Schema.Types.ObjectId, ref: "User", default: null },
        dueDate: { type: Date },
        createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    },
    { timestamps: true }
);

export default models.Issue || model("Issue", IssueSchema);