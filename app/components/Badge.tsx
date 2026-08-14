interface BadgeProps {
    type: "status" | "priority" | "issueType";
    value: string;
}

const statusMap: Record<string, string> = {
    Open: "badge-open",
    "In Progress": "badge-in-progress",
    Resolved: "badge-resolved",
    Closed: "badge-closed",
};

const priorityMap: Record<string, string> = {
    High: "badge-high",
    Medium: "badge-medium",
    Low: "badge-low",
};

const typeMap: Record<string, string> = {
    Bug: "badge-bug",
    Task: "badge-task",
};

const iconMap: Record<string, string> = {
    // Status icons
    Open: "○",
    "In Progress": "◔",
    Resolved: "✓",
    Closed: "●",
    // Priority icons
    High: "↑",
    Medium: "→",
    Low: "↓",
    // Type icons
    Bug: "🐛",
    Task: "✦",
};

export default function Badge({ type, value }: BadgeProps) {
    let className = "badge ";

    if (type === "status") {
        className += statusMap[value] || "";
    } else if (type === "priority") {
        className += priorityMap[value] || "";
    } else if (type === "issueType") {
        className += typeMap[value] || "";
    }

    return (
        <span className={className}>
            <span style={{ fontSize: "0.625rem" }}>{iconMap[value] || ""}</span>
            {value}
        </span>
    );
}
