"use client";

import { CHAT_TOGGLE } from "./Chat";

/** Small note at the end of the page: the character opens the chat. */
export function AskNote() {
  return (
    <button type="button" className="h-ask" onClick={() => window.dispatchEvent(new Event(CHAT_TOGGLE))}>
      <span className="h-ask__dot" aria-hidden>
        <span className="g-dot__body">
          <span className="g-dot__eyes">
            <i />
            <i />
          </span>
        </span>
      </span>
      Questions? Click the character to chat
    </button>
  );
}
