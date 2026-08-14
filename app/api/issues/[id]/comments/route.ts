import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Comment from "@/models/Comment";
import { getSessionUser } from "@/lib/getSessionUser";
import { commentSchema } from "@/lib/validations";

export async function GET(
    _req: Request,
    { params }: { params: { id: string } }
) {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await connectDB();
    const comments = await Comment.find({ issue: params.id })
        .populate("author", "name email")
        .sort({ createdAt: 1 });

    return NextResponse.json(comments);
}

export async function POST(
    req: Request,
    { params }: { params: { id: string } }
) {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    try {
        const body = await req.json();
        const parsed = commentSchema.safeParse(body);
        if (!parsed.success) {
            return NextResponse.json(
                { error: parsed.error.flatten().fieldErrors },
                { status: 400 }
            );
        }

        await connectDB();
        const comment = await Comment.create({
            issue: params.id,
            author: user.id,
            text: parsed.data.text,
        });

        const populated = await Comment.findById(comment._id).populate("author", "name email");
        return NextResponse.json(populated, { status: 201 });
    } catch (err) {
        console.error(err);
        return NextResponse.json({ error: "Server error" }, { status: 500 });
    }
}
