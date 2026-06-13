"use client";

type Priority = "high" | "medium" | "low";

type TodoItemProps = {
  id: string;
  text: string;
  completed: boolean;
  priority: Priority;
  dueDate?: string;
  isDeleting: boolean;
  isNew: boolean;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
};

const PRIORITY_BORDER: Record<Priority, string> = {
  high: "border-l-4 border-l-red-500",
  medium: "border-l-4 border-l-yellow-400",
  low: "border-l-4 border-l-blue-400",
};

function getDueDateStatus(dueDate: string): "overdue" | "today" | "future" {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dueDate);
  due.setHours(0, 0, 0, 0);

  if (due < today) return "overdue";
  if (due.getTime() === today.getTime()) return "today";
  return "future";
}

function formatDueDate(dueDate: string): string {
  const date = new Date(dueDate);
  return date.toLocaleDateString("ja-JP", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function TodoItem({
  id,
  text,
  completed,
  priority,
  dueDate,
  isDeleting,
  isNew,
  onToggle,
  onDelete,
}: TodoItemProps) {
  const dueDateStatus = dueDate ? getDueDateStatus(dueDate) : null;

  return (
    <li
      className={[
        "flex items-center gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-3 shadow-sm transition-all duration-300 dark:border-zinc-700 dark:bg-zinc-900",
        PRIORITY_BORDER[priority],
        isDeleting ? "animate-slide-out pointer-events-none" : "",
        isNew ? "animate-slide-in" : "",
        completed ? "opacity-75" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <button
        type="button"
        onClick={() => onToggle(id)}
        aria-label={completed ? "未完了に戻す" : "完了にする"}
        aria-pressed={completed}
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border-2 border-zinc-300 transition-colors hover:border-indigo-400 hover:bg-indigo-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:border-zinc-600 dark:hover:border-indigo-400 dark:hover:bg-indigo-950"
      >
        <span
          className={[
            "flex h-6 w-6 items-center justify-center rounded-md border-2 transition-all",
            completed
              ? "border-indigo-600 bg-indigo-600 text-white dark:border-indigo-400 dark:bg-indigo-500"
              : "border-zinc-400 bg-transparent dark:border-zinc-500",
          ].join(" ")}
          aria-hidden="true"
        >
          {completed && (
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          )}
        </span>
      </button>

      <div className="min-w-0 flex-1">
        <span
          className={[
            "block text-base leading-relaxed",
            completed
              ? "text-zinc-500 line-through decoration-2 dark:text-zinc-400"
              : "text-zinc-900 dark:text-zinc-100",
          ].join(" ")}
        >
          {text}
        </span>
        {dueDate && dueDateStatus && (
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <span
              className={[
                "text-sm",
                dueDateStatus === "overdue"
                  ? "text-red-600 dark:text-red-400"
                  : dueDateStatus === "today"
                    ? "text-orange-600 dark:text-orange-400"
                    : "text-zinc-500 dark:text-zinc-400",
              ].join(" ")}
            >
              {formatDueDate(dueDate)}
            </span>
            {dueDateStatus === "overdue" && (
              <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700 dark:bg-red-950 dark:text-red-300">
                ⚠️ 期限切れ
              </span>
            )}
            {dueDateStatus === "today" && (
              <span className="rounded-full bg-orange-100 px-2 py-0.5 text-xs font-medium text-orange-700 dark:bg-orange-950 dark:text-orange-300">
                📅 今日まで
              </span>
            )}
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={() => onDelete(id)}
        aria-label={`「${text}」を削除`}
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500 dark:text-zinc-400 dark:hover:bg-red-950 dark:hover:text-red-400"
      >
        <svg
          className="h-5 w-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M3 6h18" />
          <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
          <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
        </svg>
      </button>
    </li>
  );
}
