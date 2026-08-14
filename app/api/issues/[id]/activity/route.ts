import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import ActivityLog from "@/models/ActivityLog";
import { getSessionUser } from "@/lib/getSessionUser";

export async function GET(
    _req: Request,
    { params }: { params: { id: string } }
) {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await connectDB();
    const logs = await ActivityLog.find({ issue: params.id })
        .populate("changedBy", "name email")
        .sort({ createdAt: -1 });

    return NextResponse.json(logs);
}
