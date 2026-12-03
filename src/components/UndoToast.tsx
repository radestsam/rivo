import { useEffect, useState } from "preact/hooks";
import { useI18n } from "../app/i18n-context";
import { UNDO_BUTTON_ID } from "../app/use-app-controller";

export const UNDO_TIMEOUT_MS = 5000;

interface Props {
    onUndo: () => void;
    onExpire: () => void;
}

/**
 * Offers Undo for 5 seconds after a delete. The timer pauses while the
 * pointer is over the message or focus is inside it, and starts again in full
 * when it leaves.
 */
export function UndoToast({ onUndo, onExpire }: Props) {
    const { t } = useI18n();
    const [hovered, setHovered] = useState(false);
    const [focused, setFocused] = useState(false);
    const paused = hovered || focused;

    useEffect(() => {
        if (paused) return;
        const timer = setTimeout(onExpire, UNDO_TIMEOUT_MS);
        return () => clearTimeout(timer);
    }, [paused, onExpire]);

    return (
        <div
            class="toast"
            role="status"
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            onFocusIn={() => setFocused(true)}
            onFocusOut={() => setFocused(false)}
        >
            <span>{t.taskDeleted}</span>
            <button id={UNDO_BUTTON_ID} type="button" class="text-button" onClick={onUndo}>
                {t.undo}
            </button>
        </div>
    );
}
