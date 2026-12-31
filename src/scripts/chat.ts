type ChatSource = {
  id: number;
  fileId: string;
  filename: string;
  label: string;
};

type ChatApiResponse = {
  answer?: string;
  sources?: ChatSource[];
  responseId?: string;
  error?: string;
};

type ChatElements = {
  trigger: HTMLButtonElement;
  shortcut: HTMLElement | null;
  backdrop: HTMLElement;
  drawer: HTMLElement;
  expandBtn: HTMLButtonElement | null;
  closeBtn: HTMLButtonElement;
  form: HTMLFormElement;
  input: HTMLTextAreaElement;
  sendBtn: HTMLButtonElement | null;
  body: HTMLElement;
  empty: HTMLElement;
  win: HTMLElement;
  suggest: HTMLElement;
  clearBtn: HTMLButtonElement;
};

function createSessionId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `sess_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
}

let isAsking = false;
let previousResponseId: string | null = null;
let sessionId = createSessionId();
let activeController: AbortController | null = null;

function scrollToBottom(body: HTMLElement) {
  body.scrollTop = body.scrollHeight;
}

function setDrawerOpen(elements: ChatElements, open: boolean) {
  const { trigger, backdrop, drawer, input } = elements;
  if (!open) {
    trigger.focus();
  }
  drawer.inert = !open;
  drawer.classList.toggle("is-open", open);
  backdrop.classList.toggle("is-open", open);
  drawer.setAttribute("aria-hidden", String(!open));
  backdrop.setAttribute("aria-hidden", String(!open));
  trigger.setAttribute("aria-expanded", String(open));

  if (open) {
    window.setTimeout(() => input.focus(), 80);
  }
}

function isDrawerOpen(elements: ChatElements) {
  return elements.drawer.classList.contains("is-open");
}

function showConversation(elements: ChatElements) {
  elements.empty.hidden = true;
  elements.win.hidden = false;
  elements.clearBtn.hidden = false;
}

function setAsking(elements: ChatElements, asking: boolean) {
  isAsking = asking;
  if (elements.sendBtn) {
    elements.sendBtn.disabled = asking;
  }
}

function clearChat(elements: ChatElements) {
  const { win, empty, clearBtn, input } = elements;
  if (activeController) {
    activeController.abort();
    activeController = null;
  }
  previousResponseId = null;
  sessionId = createSessionId();
  setAsking(elements, false);
  hideTyping();
  win.replaceChildren();
  win.hidden = true;
  empty.hidden = false;
  clearBtn.hidden = true;
  input.value = "";
  input.focus();
}

function appendTextWithCitations(
  container: HTMLElement,
  text: string,
  sourceMap: Map<number, ChatSource>,
) {
  const citationPattern = /\[(\d+)\]/g;
  let lastIndex = 0;

  for (const match of text.matchAll(citationPattern)) {
    const matchIndex = match.index ?? 0;
    if (matchIndex > lastIndex) {
      container.appendChild(
        document.createTextNode(text.slice(lastIndex, matchIndex)),
      );
    }

    const citationId = Number.parseInt(match[1], 10);
    const source = sourceMap.get(citationId);
    if (source) {
      const badge = document.createElement("sup");
      badge.className = "cite-badge";
      badge.textContent = `[${citationId}]`;
      badge.title = source.filename;
      badge.setAttribute("aria-label", `Source ${citationId}: ${source.filename}`);
      container.appendChild(badge);
    } else {
      container.appendChild(document.createTextNode(match[0]));
    }

    lastIndex = matchIndex + match[0].length;
  }

  if (lastIndex < text.length) {
    container.appendChild(document.createTextNode(text.slice(lastIndex)));
  }
}

function renderFormattedAssistantText(
  container: HTMLElement,
  text: string,
  sources: ChatSource[],
) {
  const sourceMap = new Map<number, ChatSource>();
  for (const source of sources) {
    sourceMap.set(source.id, source);
  }

  const inlinePattern = /(\*\*[^*\n]+\*\*|`[^`\n]+`)/g;
  let lastIndex = 0;

  for (const match of text.matchAll(inlinePattern)) {
    const matchIndex = match.index ?? 0;
    if (matchIndex > lastIndex) {
      appendTextWithCitations(
        container,
        text.slice(lastIndex, matchIndex),
        sourceMap,
      );
    }

    const token = match[0];
    if (token.startsWith("**") && token.endsWith("**")) {
      const strong = document.createElement("strong");
      appendTextWithCitations(strong, token.slice(2, -2), sourceMap);
      container.appendChild(strong);
    } else if (token.startsWith("`") && token.endsWith("`")) {
      const code = document.createElement("code");
      code.textContent = token.slice(1, -1);
      container.appendChild(code);
    }

    lastIndex = matchIndex + token.length;
  }

  if (lastIndex < text.length) {
    appendTextWithCitations(container, text.slice(lastIndex), sourceMap);
  }
}

function renderSourcesFooter(sources: ChatSource[]): HTMLElement {
  const wrap = document.createElement("div");
  wrap.className = "msg-sources";
  wrap.setAttribute("aria-label", "Sources");

  const label = document.createElement("span");
  label.className = "msg-sources-label";
  label.textContent = "Sources";

  const list = document.createElement("ul");
  list.className = "msg-sources-list";

  for (const source of sources) {
    const item = document.createElement("li");
    item.className = "source-chip";
    item.title = source.filename;

    const index = document.createElement("span");
    index.className = "source-index";
    index.textContent = `[${source.id}]`;

    const name = document.createElement("span");
    name.className = "source-name";
    name.textContent = source.label || source.filename;

    item.appendChild(index);
    item.appendChild(name);
    list.appendChild(item);
  }

  wrap.appendChild(label);
  wrap.appendChild(list);
  return wrap;
}

function addMsg(
  elements: ChatElements,
  text: string,
  who: "me" | "bot",
  options?: { sources?: ChatSource[]; isError?: boolean },
) {
  const { win, body } = elements;
  const msg = document.createElement("div");
  msg.className = `msg ${who}${options?.isError ? " is-error" : ""}`;

  const role = document.createElement("div");
  role.className = "msg-role";
  role.textContent =
    who === "bot" ? (win.dataset.assistant ?? "johni.ai") : "you";

  const content = document.createElement("div");
  content.className = "msg-content";

  const sources = options?.sources ?? [];
  if (who === "bot" && !options?.isError) {
    renderFormattedAssistantText(content, text, sources);
  } else {
    content.textContent = text;
  }

  msg.appendChild(role);
  msg.appendChild(content);

  if (who === "bot" && !options?.isError && sources.length > 0) {
    msg.appendChild(renderSourcesFooter(sources));
  }

  win.appendChild(msg);
  scrollToBottom(body);
}

function showTyping(elements: ChatElements) {
  const { win, body } = elements;
  hideTyping();
  const msg = document.createElement("div");
  msg.className = "msg bot";
  msg.id = "typingRow";

  const role = document.createElement("div");
  role.className = "msg-role";
  role.textContent = win.dataset.assistant ?? "johni.ai";

  const typing = document.createElement("div");
  typing.className = "typing";
  typing.innerHTML = "<span></span><span></span><span></span>";

  msg.appendChild(role);
  msg.appendChild(typing);
  win.appendChild(msg);
  scrollToBottom(body);
}

function hideTyping() {
  document.getElementById("typingRow")?.remove();
}

async function ask(elements: ChatElements, question: string) {
  if (isAsking) return;
  setAsking(elements, true);
  showConversation(elements);
  addMsg(elements, question, "me");
  showTyping(elements);

  const controller = new AbortController();
  activeController = controller;

  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        question,
        sessionId,
        ...(previousResponseId ? { previousResponseId } : {}),
      }),
      signal: controller.signal,
    });

    const data = (await res.json().catch(() => null)) as ChatApiResponse | null;

    if (!res.ok) {
      const errorMessage =
        data?.error ||
        (res.status === 429
          ? "Too many requests right now. Please wait a moment and try again."
          : "Unable to get a response right now. Please try again in a moment.");
      hideTyping();
      addMsg(elements, errorMessage, "bot", { isError: true });
      return;
    }

    if (typeof data?.responseId === "string" && data.responseId.trim()) {
      previousResponseId = data.responseId.trim();
    }

    const answer =
      data?.answer?.trim() ||
      "I could not generate an answer from the knowledge base right now. Please try again.";
    const sources = Array.isArray(data?.sources) ? data.sources : [];

    hideTyping();
    addMsg(elements, answer, "bot", { sources });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      return;
    }
    hideTyping();
    addMsg(
      elements,
      "Unable to reach the assistant right now. Please check your connection and try again.",
      "bot",
      { isError: true },
    );
  } finally {
    if (activeController === controller) {
      activeController = null;
    }
    setAsking(elements, false);
  }
}

function submitInput(elements: ChatElements) {
  const msg = elements.input.value.trim();
  if (!msg) return;
  elements.input.value = "";
  void ask(elements, msg);
}

export function initChat() {
  const trigger = document.getElementById("chatTrigger");
  const shortcut = document.getElementById("chatShortcut");
  const backdrop = document.getElementById("chatBackdrop");
  const drawer = document.getElementById("chatDrawer");
  const expandBtn = document.getElementById("chatExpand");
  const closeBtn = document.getElementById("chatClose");
  const form = document.getElementById("chatForm");
  const input = document.getElementById("chatText");
  const body = document.getElementById("chatBody");
  const empty = document.getElementById("chatEmpty");
  const win = document.getElementById("chatWindow");
  const suggest = document.getElementById("chatSuggest");
  const clearBtn = document.getElementById("chatClear");

  if (
    !(trigger instanceof HTMLButtonElement) ||
    !(backdrop instanceof HTMLElement) ||
    !(drawer instanceof HTMLElement) ||
    !(closeBtn instanceof HTMLButtonElement) ||
    !(form instanceof HTMLFormElement) ||
    !(input instanceof HTMLTextAreaElement) ||
    !(body instanceof HTMLElement) ||
    !(empty instanceof HTMLElement) ||
    !(win instanceof HTMLElement) ||
    !(suggest instanceof HTMLElement) ||
    !(clearBtn instanceof HTMLButtonElement)
  ) {
    return;
  }

  const sendBtn = form.querySelector(".send-btn");

  const elements: ChatElements = {
    trigger,
    shortcut,
    backdrop,
    drawer,
    expandBtn: expandBtn instanceof HTMLButtonElement ? expandBtn : null,
    closeBtn,
    form,
    input,
    sendBtn: sendBtn instanceof HTMLButtonElement ? sendBtn : null,
    body,
    empty,
    win,
    suggest,
    clearBtn,
  };

  if (shortcut && !/Mac|iPhone|iPad|iPod/i.test(navigator.userAgent)) {
    shortcut.textContent = "Ctrl+J";
  }

  trigger.addEventListener("click", () => {
    setDrawerOpen(elements, true);
  });

  document.querySelectorAll("[data-open-chat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      setDrawerOpen(elements, true);
    });
  });

  closeBtn.addEventListener("click", () => {
    setDrawerOpen(elements, false);
  });

  backdrop.addEventListener("click", () => {
    setDrawerOpen(elements, false);
  });

  elements.expandBtn?.addEventListener("click", () => {
    const expanded = drawer.classList.toggle("is-expanded");
    elements.expandBtn?.setAttribute("aria-pressed", String(expanded));
    elements.expandBtn?.setAttribute(
      "aria-label",
      expanded ? "Collapse sidebar width" : "Expand sidebar",
    );
  });

  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "j") {
      e.preventDefault();
      setDrawerOpen(elements, !isDrawerOpen(elements));
      return;
    }
    if (e.key === "Escape" && isDrawerOpen(elements)) {
      e.preventDefault();
      setDrawerOpen(elements, false);
    }
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    submitInput(elements);
  });

  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submitInput(elements);
    }
  });

  suggest.addEventListener("click", (e) => {
    const target = e.target;
    if (!(target instanceof HTMLElement)) return;
    const chip = target.closest(".suggest-chip");
    const question =
      chip instanceof HTMLElement
        ? chip.dataset.question?.trim() || chip.textContent?.trim()
        : "";
    if (question) {
      void ask(elements, question);
    }
  });

  clearBtn.addEventListener("click", () => {
    clearChat(elements);
  });
}
