import { useI18n } from "../app/i18n-context";
import type { Task } from "../domain/task";
import { TaskItem } from "./TaskItem";

interface Props {
    tasks: Task[];
    onToggle: (id: string, completed: boolean) => void;
    onEdit: (id: string, text: string) => Promise<boolean>;
    onDelete: (id: string) => void;
    onEditDone: (id: string) => void;
}

/** Active tasks, then completed tasks under their own heading. */
export function TaskList({ tasks, ...handlers }: Props) {
    const { t } = useI18n();
    if (tasks.length === 0) return <p class="empty-state">{t.emptyState}</p>;

    const active = tasks.filter((task) => !task.completed);
    const completed = tasks.filter((task) => task.completed);

    return (
        <>
            {active.length > 0 && (
                <ul class="task-list" aria-label={t.newTaskLabel}>
                    {active.map((task) => (
                        <TaskItem key={task.id} task={task} {...handlers} />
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
