import { useEffect, useRef, useState } from "preact/hooks";
import { useI18n } from "../app/i18n-context";
import { checkboxId, textId } from "../app/use-app-controller";
import { MAX_TASK_LENGTH, textLength, type Task } from "../domain/task";

interface Props {
    task: Task;
    onToggle: (id: string, completed: boolean) => void;
    onEdit: (id: string, text: string) => Promise<boolean>;
    onDelete: (id: string) => void;
    onEditDone: (id: string) => void;
}

/**
 * One row: checkbox, text, delete. Activating the text edits it inline.
 * Editing: Enter saves, Escape cancels, leaving the field saves valid text
 * and keeps the original when the field is empty or too long.
 */
export function TaskItem({ task, onToggle, onEdit, onDelete, onEditDone }: Props) {
    const { t } = useI18n();
    const [editing, setEditing] = useState(false);

    return (
        <li class={task.completed ? "task is-completed" : "task"}>
            <input
                id={checkboxId(task.id)}
                class="task-check"
                type="checkbox"
                checked={task.completed}
                aria-label={task.text}
                onChange={(e) => onToggle(task.id, e.currentTarget.checked)}
            />
            {editing ? (
                <TaskEditor
                    initial={task.text}
                    onSave={(text) => onEdit(task.id, text)}
                    onClose={() => {
                        setEditing(false);
                        onEditDone(task.id);
                    }}
                />
            ) : (
                <button
                    id={textId(task.id)}
                    type="button"
                    class="task-text"
                    dir="auto"
                    aria-label={t.editTask(task.text)}
                    onClick={() => setEditing(true)}
                >
                    {task.text}
                </button>
            )}
            <button
                type="button"
                class="icon-button task-delete"
                aria-label={t.deleteTask(task.text)}
                title={t.deleteTask(task.text)}
                onClick={() => onDelete(task.id)}
            >
                <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
                    <path
                        d="M4 4l8 8M12 4l-8 8"
                        stroke="currentColor"
                        stroke-width="1.6"
                        stroke-linecap="round"
                    />
                </svg>
            </button>
        </li>
    );
}

interface EditorProps {
    initial: string;
    onSave: (text: string) => Promise<boolean>;
    onClose: () => void;
}

function TaskEditor({ initial, onSave, onClose }: EditorProps) {
    const { t, n } = useI18n();
    const [value, setValue] = useState(initial);
    const input = useRef<HTMLInputElement>(null);
    // Set once the edit ends, so a blur caused by closing does not save twice.
    const finished = useRef(false);
    const tooLong = textLength(value.trim()) > MAX_TASK_LENGTH;
    const empty = value.trim() === "";

    useEffect(() => {
        const el = input.current;
        if (!el) return;
        el.focus();
        el.setSelectionRange(el.value.length, el.value.length);
    }, []);

    const finish = async (save: boolean) => {
        if (finished.current) return;
        finished.current = true;
        if (save && !empty && !tooLong) await onSave(value);
        onClose();
    };

    return (
        <div class="task-editor">
            <input
                ref={input}
                class="task-edit-input"
                type="text"
                dir="auto"
                aria-label={t.editTaskLabel}
                value={value}
                aria-invalid={tooLong}
                onInput={(e) => setValue(e.currentTarget.value)}
                onKeyDown={(e) => {
                    if (e.key === "Escape") {
                        e.preventDefault();
                        void finish(false);
                    } else if (e.key === "Enter" && !e.isComposing) {
                        e.preventDefault();
                        // Enter on invalid text keeps the editor open with the message.
                        if (!empty && !tooLong) void finish(true);
                    }
                }}
                onBlur={() => void finish(true)}
            />
            {tooLong && (
                <p class="field-error" role="alert">
                    {t.tooLong(n(MAX_TASK_LENGTH))}
                </p>
            )}
        </div>
    );
}
