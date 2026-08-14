import { z } from "zod";

export const issueSchema = z.object({
    title: z.string().min(1, "Title is required"),
    description: z.string().min(1, "Description is required"),
    type: z.enum(["Bug", "Task"], { required_error: "Type is required" }),
    priority: z.enum(["Low", "Medium", "High"], { required_error: "Priority is required" }),
    status: z.enum(["Open", "In Progress", "Resolved", "Closed"]).optional(),
    assignee: z.string().optional().nullable(),
    dueDate: z.string().optional(),
});

export const updateIssueSchema = z.object({
    title: z.string().min(1, "Title is required").optional(),
    description: z.string().min(1, "Description is required").optional(),
    type: z.enum(["Bug", "Task"]).optional(),
    priority: z.enum(["Low", "Medium", "High"]).optional(),
    status: z.enum(["Open", "In Progress", "Resolved", "Closed"]).optional(),
    assignee: z.string().optional().nullable(),
    dueDate: z.string().optional(),
});

export const commentSchema = z.object({
    text: z.string().min(1, "Comment text is required"),
});

export const registerSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.string().email("Invalid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
});

export const loginSchema = z.object({
    email: z.string().email("Invalid email address"),
    password: z.string().min(1, "Password is required"),
});

export type IssueFormData = z.infer<typeof issueSchema>;
export type UpdateIssueFormData = z.infer<typeof updateIssueSchema>;
export type CommentFormData = z.infer<typeof commentSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;
export type LoginFormData = z.infer<typeof loginSchema>;
