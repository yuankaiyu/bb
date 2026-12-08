import { contextBridge, ipcRenderer } from "electron";
import {
  BB_DESKTOP_BROWSER_GUEST_MESSAGE_CHANNEL,
  BB_DESKTOP_BROWSER_PAGE_BRIDGE_KEY,
  BB_DESKTOP_BROWSER_PAGE_WORLD_ID,
} from "./desktop-browser-ipc.js";

// Google Docs paints text on a canvas unless an allowlisted accessibility
// extension asks for its annotated SVG layer (text and selection as
// rect[aria-label]). Docs reads the flag once while it boots, so set it in the
// page's own world before any page script runs. The Doc Tandem plugin reads
// selections and lines from that layer.
if (window.location.hostname === "docs.google.com") {
  contextBridge.executeInMainWorld({
    func: () => {
      (
        window as unknown as { _docs_annotate_canvas_by_ext?: string }
      )._docs_annotate_canvas_by_ext = "kbfnbcaeplbcioakkpcpgfkobkghlhen";
    },
  });
}

contextBridge.exposeInIsolatedWorld(
  BB_DESKTOP_BROWSER_PAGE_WORLD_ID,
  BB_DESKTOP_BROWSER_PAGE_BRIDGE_KEY,
  {
    postMessage(channel: unknown, data: unknown): void {
      ipcRenderer.send(BB_DESKTOP_BROWSER_GUEST_MESSAGE_CHANNEL, {
        channel,
        data,
      });
    },
  },
);
