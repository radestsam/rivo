import { useState } from "preact/hooks";
import { useI18n } from "../app/i18n-context";
import { TASK_INPUT_ID } from "../app/use-app-controller";
import { MAX_TASK_LENGTH, textLength } from "../domain/task";

interface Props {
    onAdd: (text: string) => Promise<boolean>;
}

/** One line. Enter adds; the field clears only after the task is saved. */
export function TaskInput({ onAdd }: Props) {
    const { t, n } = useI18n();
    const [value, setValue] = useState("");
    const [busy, setBusy] = useState(false);
    const tooLong = textLength(value.trim()) > MAX_TASK_LENGTH;

    const submit = async (event: Event) => {
        event.preventDefault();
        if (busy || tooLong || value.trim() === "") return;
        setBusy(true);
        const saved = await onAdd(value);
        setBusy(false);
        if (saved) setValue("");
    };

    return (
        <form class="task-form" onSubmit={submit}>
            <input
                id={TASK_INPUT_ID}
                class="task-input"
                type="text"
                // Empty: follow the page, so the placeholder sits on the right in Persian.
                dir={value ? "auto" : undefined}
                aria-label={t.newTaskLabel}
                placeholder={t.newTaskPlaceholder}
                autocomplete="off"
                aria-keyshortcuts="/"
                value={value}
                aria-invalid={tooLong}
                aria-describedby={tooLong ? "task-input-error" : undefined}
                onInput={(e) => setValue(e.currentTarget.value)}
            />
            <kbd class="shortcut-hint" aria-hidden="true">
                /
            </kbd>
            {tooLong && (
                <p id="task-input-error" class="field-error" role="alert">
                    {t.tooLong(n(MAX_TASK_LENGTH))}
                </p>
            )}
        </form>
    );
}
