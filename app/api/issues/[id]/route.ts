import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Issue from "@/models/Issue";
import ActivityLog from "@/models/ActivityLog";
import Comment from "@/models/Comment";
import { getSessionUser } from "@/lib/getSessionUser";
import { updateIssueSchema } from "@/lib/validations";

export async function GET(
    _req: Request,
    { params }: { params: { id: string } }
) {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await connectDB();
    const issue = await Issue.findById(params.id)
        .populate("assignee", "name email")
        .populate("createdBy", "name email");
    if (!issue) return NextResponse.json({ error: "Not found" }, { status: 404 });

    return NextResponse.json(issue);
}

export async function PUT(
    req: Request,
    { params }: { params: { id: string } }
) {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    try {
        const body = await req.json();
        const parsed = updateIssueSchema.safeParse(body);
        if (!parsed.success) {
            return NextResponse.json(
                { error: parsed.error.flatten().fieldErrors },
                { status: 400 }
            );
        }

        await connectDB();
        const existing = await Issue.findById(params.id);
        if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

        // Log changes for tracked fields
        const trackedFields = ["status", "priority", "type", "assignee"] as const;
        const activityPromises = [];

        for (const field of trackedFields) {
            if (parsed.data[field] !== undefined && String(parsed.data[field]) !== String(existing[field])) {
                activityPromises.push(
                    ActivityLog.create({
                        issue: existing._id,
                        field,
                        oldValue: existing[field] ? String(existing[field]) : "None",
                        newValue: parsed.data[field] ? String(parsed.data[field]) : "None",
                        changedBy: user.id,
                    })
                );
            }
        }

        if (activityPromises.length > 0) {
            await Promise.all(activityPromises);
        }

        Object.assign(existing, parsed.data);
        await existing.save();

        const updated = await Issue.findById(existing._id)
            .populate("assignee", "name email")
            .populate("createdBy", "name email");

        return NextResponse.json(updated);
    } catch (err) {
        console.error(err);
        return NextResponse.json({ error: "Server error" }, { status: 500 });
    }
}

export async function DELETE(
    _req: Request,
    { params }: { params: { id: string } }
) {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await connectDB();
    const deleted = await Issue.findByIdAndDelete(params.id);
    if (!deleted) return NextResponse.json({ error: "Not found" }, { status: 404 });

    // Cascade delete comments and activity logs
    await Promise.all([
        Comment.deleteMany({ issue: params.id }),
        ActivityLog.deleteMany({ issue: params.id }),
    ]);

    return NextResponse.json({ message: "Deleted" });
}