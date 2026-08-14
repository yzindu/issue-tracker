import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Issue from "@/models/Issue";
import { getSessionUser } from "@/lib/getSessionUser";

export async function GET() {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await connectDB();

    const [
        totalIssues,
        openIssues,
        inProgressIssues,
        resolvedIssues,
        closedIssues,
        highPriorityIssues,
        mediumPriorityIssues,
        lowPriorityIssues,
        bugCount,
        taskCount,
        recentIssues,
        overdueIssues,
    ] = await Promise.all([
        Issue.countDocuments(),
        Issue.countDocuments({ status: "Open" }),
        Issue.countDocuments({ status: "In Progress" }),
        Issue.countDocuments({ status: "Resolved" }),
        Issue.countDocuments({ status: "Closed" }),
        Issue.countDocuments({ priority: "High" }),
        Issue.countDocuments({ priority: "Medium" }),
        Issue.countDocuments({ priority: "Low" }),
        Issue.countDocuments({ type: "Bug" }),
        Issue.countDocuments({ type: "Task" }),
        Issue.find()
            .sort({ createdAt: -1 })
            .limit(5)
            .populate("assignee", "name email"),
        Issue.countDocuments({
            dueDate: { $lt: new Date() },
            status: { $nin: ["Closed", "Resolved"] },
        }),
    ]);

    return NextResponse.json({
        totalIssues,
        openIssues,
        inProgressIssues,
        resolvedIssues,
        closedIssues,
        highPriorityIssues,
        mediumPriorityIssues,
        lowPriorityIssues,
        bugCount,
        taskCount,
        recentIssues,
        overdueIssues,
    });
}
