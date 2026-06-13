"use client";

import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { TodoItem } from "@/components/TodoItem";

type Priority = "high" | "medium" | "low";
type Category = "work" | "personal" | "other";
type CategoryFilter = "all" | Category;

type Todo = {
  id: string;
  text: string;
  completed: boolean;
  priority: Priority;
  dueDate?: string;
  category: Category;
};

const STORAGE_KEY = "todo-list-tasks";

const DUMMY_TODOS: Todo[] = [
  {
    id: "dummy-1",
    text: "Next.jsのドキュメントを読む",
    completed: false,
    priority: "high",
    category: "work",
  },
  {
    id: "dummy-2",
    text: "Tailwind CSSでレイアウトを整える",
    completed: true,
    priority: "medium",
    category: "work",
  },
  {
    id: "dummy-3",
    text: "コンポーネントをリファクタリングする",
    completed: false,
    priority: "medium",
    category: "other",
  },
  {
    id: "dummy-4",
    text: "デプロイ設定を確認する",
    completed: false,
    priority: "low",
    category: "work",
  },
  {
    id: "dummy-5",
    text: "READMEを更新する",
    completed: true,
    priority: "low",
    category: "other",
  },
];

const CATEGORY_FILTERS: { value: CategoryFilter; label: string }[] = [
  { value: "all", label: "すべて" },
  { value: "work", label: "仕事" },
  { value: "personal", label: "プライベート" },
  { value: "other", label: "その他" },
];

function isPriority(value: unknown): value is Priority {
  return value === "high" || value === "medium" || value === "low";
}

function isCategory(value: unknown): value is Category {
  return value === "work" || value === "personal" || value === "other";
}

function normalizeTodo(item: unknown): Todo | null {
  if (
    typeof item !== "object" ||
    item === null ||
    typeof (item as Todo).id !== "string" ||
    typeof (item as Todo).text !== "string" ||
    typeof (item as Todo).completed !== "boolean"
  ) {
    return null;
  }

  const raw = item as Record<string, unknown>;

  return {
    id: raw.id as string,
    text: raw.text as string,
    completed: raw.completed as boolean,
    priority: isPriority(raw.priority) ? raw.priority : "medium",
    dueDate: typeof raw.dueDate === "string" ? raw.dueDate : undefined,
    category: isCategory(raw.category) ? raw.category : "other",
  };
}

function loadTodos(): Todo[] {
  if (typeof window === "undefined") return [];
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return DUMMY_TODOS;
    const parsed: unknown = JSON.parse(stored);
    if (!Array.isArray(parsed)) return DUMMY_TODOS;
    const valid = parsed
      .map(normalizeTodo)
      .filter((item): item is Todo => item !== null);
    return valid.length > 0 ? valid : DUMMY_TODOS;
  } catch {
    return DUMMY_TODOS;
  }
}

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [input, setInput] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");
  const [dueDate, setDueDate] = useState("");
  const [category, setCategory] = useState<Category>("other");
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("all");
  const [isHydrated, setIsHydrated] = useState(false);
  const [newIds, setNewIds] = useState<Set<string>>(new Set());
  const [deletingIds, setDeletingIds] = useState<Set<string>>(new Set());
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setTodos(loadTodos());
    setIsHydrated(true);
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }, [todos, isHydrated]);

  const addTodo = useCallback(
    (e: FormEvent) => {
      e.preventDefault();
      const text = input.trim();
      if (!text) return;

      const id = crypto.randomUUID();
      setTodos((prev) => [
        {
          id,
          text,
          completed: false,
          priority,
          dueDate: dueDate || undefined,
          category,
        },
        ...prev,
      ]);
      setNewIds((prev) => new Set(prev).add(id));
      setInput("");
      setDueDate("");

      setTimeout(() => {
        setNewIds((prev) => {
          const next = new Set(prev);
          next.delete(id);
          return next;
        });
      }, 400);

      inputRef.current?.focus();
    },
    [input, priority, dueDate, category],
  );

  const toggleTodo = useCallback((id: string) => {
    setTodos((prev) =>
      prev.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo,
      ),
    );
  }, []);

  const deleteTodo = useCallback((id: string) => {
    setDeletingIds((prev) => new Set(prev).add(id));
    setTimeout(() => {
      setTodos((prev) => prev.filter((todo) => todo.id !== id));
      setDeletingIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }, 300);
  }, []);

  const filteredTodos =
    categoryFilter === "all"
      ? todos
      : todos.filter((todo) => todo.category === categoryFilter);

  const remaining = todos.filter((t) => !t.completed).length;
  const completed = todos.length - remaining;

  return (
    <div className="flex min-h-full flex-col items-center bg-zinc-50 px-4 py-10 dark:bg-zinc-950">
      <main className="w-full max-w-lg">
        <header className="mb-6 text-center">
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Todoリスト
          </h1>
          <p className="mt-2 text-base text-zinc-600 dark:text-zinc-400">
            タスクを追加して、完了・削除できます
          </p>
        </header>

        <div
          className="mb-6 flex flex-wrap justify-center gap-2"
          role="group"
          aria-label="カテゴリフィルター"
        >
          {CATEGORY_FILTERS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              onClick={() => setCategoryFilter(value)}
              aria-pressed={categoryFilter === value}
              className={[
                "min-h-9 rounded-lg px-4 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500",
                categoryFilter === value
                  ? "bg-indigo-600 text-white dark:bg-indigo-500"
                  : "bg-zinc-200 text-zinc-700 hover:bg-zinc-300 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700",
              ].join(" ")}
            >
              {label}
            </button>
          ))}
        </div>

        <form
          onSubmit={addTodo}
          className="mb-6 flex flex-col gap-3"
          aria-label="タスク追加フォーム"
        >
          <div className="flex gap-3">
            <label htmlFor="todo-input" className="sr-only">
              新しいタスク
            </label>
            <input
              ref={inputRef}
              id="todo-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="新しいタスクを入力..."
              className="min-h-11 flex-1 rounded-xl border border-zinc-300 bg-white px-4 text-base text-zinc-900 placeholder:text-zinc-400 focus-visible:border-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500"
            />
            <button
              type="submit"
              disabled={!input.trim()}
              className="min-h-11 shrink-0 rounded-xl bg-indigo-600 px-5 text-base font-medium text-white transition-all hover:bg-indigo-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-indigo-500 dark:hover:bg-indigo-400"
            >
              追加
            </button>
          </div>
          <div className="flex flex-wrap gap-3">
            <label className="flex flex-1 flex-col gap-1 text-sm text-zinc-600 dark:text-zinc-400">
              優先度
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                className="min-h-11 rounded-xl border border-zinc-300 bg-white px-3 text-base text-zinc-900 focus-visible:border-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100"
              >
                <option value="high">高</option>
                <option value="medium">中</option>
                <option value="low">低</option>
              </select>
            </label>
            <label className="flex flex-1 flex-col gap-1 text-sm text-zinc-600 dark:text-zinc-400">
              期限日
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="min-h-11 rounded-xl border border-zinc-300 bg-white px-3 text-base text-zinc-900 focus-visible:border-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100"
              />
            </label>
            <label className="flex flex-1 flex-col gap-1 text-sm text-zinc-600 dark:text-zinc-400">
              カテゴリ
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
                className="min-h-11 rounded-xl border border-zinc-300 bg-white px-3 text-base text-zinc-900 focus-visible:border-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100"
              >
                <option value="work">仕事</option>
                <option value="personal">プライベート</option>
                <option value="other">その他</option>
              </select>
            </label>
          </div>
        </form>

        {isHydrated && todos.length > 0 && (
          <p
            className="mb-4 text-base text-zinc-600 dark:text-zinc-400"
            aria-live="polite"
          >
            残り {remaining} 件
            {completed > 0 && `（完了 ${completed} 件）`}
          </p>
        )}

        {!isHydrated ? (
          <div className="flex items-center justify-center py-16">
            <p className="text-base text-zinc-500 dark:text-zinc-400">
              読み込み中...
            </p>
          </div>
        ) : todos.length === 0 ? (
          <div className="flex flex-col items-center rounded-2xl border-2 border-dashed border-zinc-200 px-6 py-16 text-center dark:border-zinc-700">
            <div
              className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800"
              aria-hidden="true"
            >
              <svg
                className="h-8 w-8 text-zinc-400 dark:text-zinc-500"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M9 11l3 3L22 4" />
                <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
              </svg>
            </div>
            <p className="text-lg font-medium text-zinc-700 dark:text-zinc-300">
              タスクがありません
            </p>
            <p className="mt-2 text-base text-zinc-500 dark:text-zinc-400">
              上のフォームから最初のタスクを追加しましょう
            </p>
          </div>
        ) : filteredTodos.length === 0 ? (
          <div className="flex flex-col items-center rounded-2xl border-2 border-dashed border-zinc-200 px-6 py-16 text-center dark:border-zinc-700">
            <p className="text-lg font-medium text-zinc-700 dark:text-zinc-300">
              該当するタスクがありません
            </p>
            <p className="mt-2 text-base text-zinc-500 dark:text-zinc-400">
              別のカテゴリを選択するか、新しいタスクを追加してください
            </p>
          </div>
        ) : (
          <ul className="flex flex-col gap-3" aria-label="タスク一覧">
            {filteredTodos.map((todo) => (
              <TodoItem
                key={todo.id}
                id={todo.id}
                text={todo.text}
                completed={todo.completed}
                priority={todo.priority}
                dueDate={todo.dueDate}
                isDeleting={deletingIds.has(todo.id)}
                isNew={newIds.has(todo.id)}
                onToggle={toggleTodo}
                onDelete={deleteTodo}
              />
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
