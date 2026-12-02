import { render } from "preact";
import { App } from "../../src/app/App";
import { applyDocumentSettings, readCachedSettings } from "../../src/app/document-settings";
import { downloadFile, type AppServices } from "../../src/app/services";
import { createBrowserStorageArea } from "../../src/platform/storage/browser-storage";
import "../../src/styles/main.css";

// Apply the last known language and theme before the first paint.
const cached = readCachedSettings();
if (cached) applyDocumentSettings(cached);

const services: AppServices = {
    storage: createBrowserStorageArea(),
    now: () => Date.now(),
    newId: () => crypto.randomUUID(),
    version: __APP_VERSION__,
    download: downloadFile,
};

render(<App services={services} initialSettings={cached} />, document.getElementById("app")!);
