"use client";

interface PaginationProps {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
}

export default function Pagination({ currentPage, totalPages, onPageChange }: PaginationProps) {
    if (totalPages <= 1) return null;

    // Build page numbers with ellipsis
    const getPages = (): (number | string)[] => {
        const pages: (number | string)[] = [];
        const maxVisible = 5;

        if (totalPages <= maxVisible + 2) {
            for (let i = 1; i <= totalPages; i++) pages.push(i);
        } else {
            pages.push(1);
            if (currentPage > 3) pages.push("...");

            const start = Math.max(2, currentPage - 1);
            const end = Math.min(totalPages - 1, currentPage + 1);
            for (let i = start; i <= end; i++) pages.push(i);

            if (currentPage < totalPages - 2) pages.push("...");
            pages.push(totalPages);
        }

        return pages;
    };

    const buttonBase: React.CSSProperties = {
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        minWidth: "36px",
        height: "36px",
        padding: "0 8px",
        borderRadius: "8px",
        fontSize: "0.8125rem",
        fontWeight: 500,
        border: "1px solid var(--color-border)",
        cursor: "pointer",
        transition: "all 0.2s ease",
        textDecoration: "none",
        background: "var(--color-surface)",
        color: "var(--color-text-secondary)",
    };

    const activeStyle: React.CSSProperties = {
        ...buttonBase,
        background: "var(--color-primary)",
        color: "white",
        borderColor: "var(--color-primary)",
        fontWeight: 600,
    };

    const disabledStyle: React.CSSProperties = {
        ...buttonBase,
        opacity: 0.4,
        cursor: "not-allowed",
    };

    return (
        <div style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "6px",
            paddingTop: "24px",
        }}>
            {/* Previous */}
            <button
                style={currentPage === 1 ? disabledStyle : buttonBase}
                onClick={() => currentPage > 1 && onPageChange(currentPage - 1)}
                disabled={currentPage === 1}
                aria-label="Previous page"
            >
                ‹
            </button>

            {/* Page numbers */}
            {getPages().map((page, idx) =>
                typeof page === "string" ? (
                    <span key={`ellipsis-${idx}`} style={{
                        minWidth: "36px",
                        height: "36px",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "var(--color-text-muted)",
                        fontSize: "0.875rem",
                    }}>
                        ⋯
                    </span>
                ) : (
                    <button
                        key={page}
                        style={page === currentPage ? activeStyle : buttonBase}
                        onClick={() => onPageChange(page)}
                    >
                        {page}
                    </button>
                )
            )}

            {/* Next */}
            <button
                style={currentPage === totalPages ? disabledStyle : buttonBase}
                onClick={() => currentPage < totalPages && onPageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                aria-label="Next page"
            >
                ›
            </button>
        </div>
    );
}
