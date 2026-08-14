import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Issue from "@/models/Issue";
import { getSessionUser } from "@/lib/getSessionUser";
import { issueSchema } from "@/lib/validations";

export async function GET(req: Request) {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await connectDB();

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search");
    const status = searchParams.get("status");
    const priority = searchParams.get("priority");
    const type = searchParams.get("type");
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "10", 10);

    const query: any = {};
    if (search) {
        query.$or = [
            { title: { $regex: search, $options: "i" } },
            { description: { $regex: search, $options: "i" } },
        ];
    }
    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (type) query.type = type;

    const skip = (page - 1) * limit;

    const [issues, total] = await Promise.all([
        Issue.find(query)
            .populate("assignee", "name email")
            .populate("createdBy", "name email")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit),
        Issue.countDocuments(query),
    ]);

    return NextResponse.json({
        issues,
        total,
        page,
        totalPages: Math.ceil(total / limit),
    });
}

export async function POST(req: Request) {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    try {
        const body = await req.json();
        const parsed = issueSchema.safeParse(body);
        if (!parsed.success) {
            return NextResponse.json(
                { error: parsed.error.flatten().fieldErrors },
                { status: 400 }
            );
        }

        await connectDB();
        const issue = await Issue.create({ ...parsed.data, createdBy: user.id });
        return NextResponse.json(issue, { status: 201 });
    } catch (err) {
        console.error(err);
        return NextResponse.json({ error: "Server error" }, { status: 500 });
    }
}