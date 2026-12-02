import type { StorageArea } from "../platform/storage/storage-area";

/** Everything the app takes from its environment, so tests can replace it. */
export interface AppServices {
    storage: StorageArea;
    now: () => number;
    newId: () => string;
    version: string;
    /** Saves a file on the user's device. Nothing is uploaded. */
    download: (filename: string, contents: string) => void;
}

export function downloadFile(filename: string, contents: string): void {
    const url = URL.createObjectURL(new Blob([contents], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    // Firefox needs the URL a moment after the click.
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}
