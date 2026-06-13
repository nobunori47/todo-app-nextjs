"use client";

type TodoItemProps = {
  id: string;
  text: string;
  completed: boolean;
  isDeleting: boolean;
  isNew: boolean;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
};

export function TodoItem({
  id,
  text,
  completed,
  isDeleting,
  isNew,
  onToggle,
  onDelete,
}: TodoItemProps) {
  return (
    <li
      className={[
        "flex items-center gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-3 shadow-sm transition-all duration-300 dark:border-zinc-700 dark:bg-zinc-900",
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

      <span
        className={[
          "min-w-0 flex-1 text-base leading-relaxed",
          completed
            ? "text-zinc-500 line-through decoration-2 dark:text-zinc-400"
            : "text-zinc-900 dark:text-zinc-100",
        ].join(" ")}
      >
        {text}
      </span>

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
