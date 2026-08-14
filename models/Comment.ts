import { Schema, models, model } from "mongoose";

const CommentSchema = new Schema(
    {
        issue: { type: Schema.Types.ObjectId, ref: "Issue", required: true },
        author: { type: Schema.Types.ObjectId, ref: "User", required: true },
        text: { type: String, required: true },
    },
    { timestamps: true }
);

export default models.Comment || model("Comment", CommentSchema);