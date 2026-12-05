import type { CSSProperties } from "preact";
import { useRef, useState } from "preact/hooks";
import { useI18n } from "../app/i18n-context";
import type { Task } from "../domain/task";
import { TaskItem, type MoveHandle } from "./TaskItem";

interface Props {
    tasks: Task[];
    onToggle: (id: string, completed: boolean) => void;
    onEdit: (id: string, text: string) => Promise<boolean>;
    onDelete: (id: string) => void;
    onEditDone: (id: string) => void;
    onMove: (id: string, toIndex: number) => void;
    /** False hides the Completed section. */
    showCompleted?: boolean;
}

/** A drag in progress. Positions are in CSS pixels on the block axis. */
interface Drag {
    id: string;
    pointerId: number;
    startY: number;
    offset: number;
    from: number;
    to: number;
    /** The middle of each row when the drag started, in list order. */
    mids: number[];
    /** The height of the dragged row: the distance the other rows move. */
    height: number;
}

/** The index the dragged row goes to: one place after each row it passed. */
function dropIndex(drag: Drag, offset: number): number {
    const mid = (drag.mids[drag.from] ?? 0) + offset;
    return drag.mids.filter((m, i) => i !== drag.from && m < mid).length;
}

/** How far a row moves to make room for the dragged row. */
function shiftFor(drag: Drag, index: number): number {
    if (index === drag.from) return drag.offset;
    if (drag.from < drag.to && index > drag.from && index <= drag.to) return -drag.height;
    if (drag.to < drag.from && index >= drag.to && index < drag.from) return drag.height;
    return 0;
}

/**
 * Active tasks, then completed tasks under their own heading, unless the user
 * hides them in Settings. The user can
 * drag an active task by its handle to a new place, or move it one place with
 * the Up and Down arrow keys while the handle has focus.
 */
export function TaskList({ tasks, onMove, showCompleted = true, ...handlers }: Props) {
    const { t } = useI18n();
    const list = useRef<HTMLUListElement>(null);
    const [drag, setDrag] = useState<Drag | null>(null);
    if (tasks.length === 0) return <p class="empty-state">{t.emptyState}</p>;

    const active = tasks.filter((task) => !task.completed);
    const completed = showCompleted ? tasks.filter((task) => task.completed) : [];

    const handleFor = (task: Task, index: number): MoveHandle | undefined => {
        if (active.length < 2) return undefined;
        const mine = drag?.id === task.id ? drag : null;
        return {
            onPointerDown: (e) => {
                if (drag || e.button !== 0 || !list.current) return;
                e.preventDefault();
                const rows = Array.from(list.current.children, (el) => el.getBoundingClientRect());
                const target = e.currentTarget;
                if (typeof target.setPointerCapture === "function")
                    target.setPointerCapture(e.pointerId);
                setDrag({
                    id: task.id,
                    pointerId: e.pointerId,
                    startY: e.clientY,
                    offset: 0,
                    from: index,
                    to: index,
                    mids: rows.map((r) => r.top + r.height / 2),
                    height: rows[index]?.height ?? 0,
                });
            },
            onPointerMove: (e) => {
                if (!mine || e.pointerId !== mine.pointerId) return;
                const offset = e.clientY - mine.startY;
                setDrag({ ...mine, offset, to: dropIndex(mine, offset) });
            },
            onPointerUp: (e) => {
                if (!mine || e.pointerId !== mine.pointerId) return;
                setDrag(null);
                if (mine.to !== mine.from) onMove(task.id, mine.to);
            },
            onPointerCancel: () => mine && setDrag(null),
            onKeyDown: (e) => {
                if (e.key === "Escape" && mine) {
                    e.preventDefault();
                    setDrag(null);
                } else if (e.key === "ArrowUp" && !drag && index > 0) {
                    e.preventDefault();
                    onMove(task.id, index - 1);
                } else if (e.key === "ArrowDown" && !drag && index < active.length - 1) {
                    e.preventDefault();
                    onMove(task.id, index + 1);
                }
            },
        };
    };

    const rowStyle = (index: number): CSSProperties | undefined => {
        if (!drag) return undefined;
        const shift = shiftFor(drag, index);
        return shift === 0 ? undefined : { transform: `translateY(${shift}px)` };
    };

    return (
        <>
            {active.length > 0 && (
                <ul
                    ref={list}
                    class={drag ? "task-list is-sorting" : "task-list"}
                    aria-label={t.newTaskLabel}
                >
                    {active.map((task, index) => (
                        <TaskItem
                            key={task.id}
                            task={task}
                            handle={handleFor(task, index)}
                            dragging={drag?.id === task.id}
                            style={rowStyle(index)}
                            {...handlers}
                        />
                    ))}
                </ul>
            )}
            {completed.length > 0 && (
                <section class="completed-section" aria-labelledby="completed-heading">
                    <h2 id="completed-heading" class="section-heading">
                        {t.completedHeading}
                    </h2>
                    <ul class="task-list">
                        {completed.map((task) => (
                            <TaskItem key={task.id} task={task} {...handlers} />
                        ))}
                    </ul>
                </section>
            )}
        </>
    );
}
