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

function clearChat(elements: ChatElements) {
  const { win, empty, clearBtn, input } = elements;
  hideTyping();
  win.replaceChildren();
  win.hidden = true;
  empty.hidden = false;
  clearBtn.hidden = true;
  input.value = "";
  input.focus();
}

function addMsg(elements: ChatElements, text: string, who: "me" | "bot") {
  const { win, body } = elements;
  const msg = document.createElement("div");
  msg.className = `msg ${who}`;

  const role = document.createElement("div");
  role.className = "msg-role";
  role.textContent =
    who === "bot" ? (win.dataset.assistant ?? "johni.ai") : "you";

  const content = document.createElement("div");
  content.className = "msg-content";
  content.textContent = text;

  msg.appendChild(role);
  msg.appendChild(content);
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

let isAsking = false;

function setAsking(elements: ChatElements, asking: boolean) {
  isAsking = asking;
  if (elements.sendBtn) {
    elements.sendBtn.disabled = asking;
  }
}

async function ask(elements: ChatElements, question: string) {
  if (isAsking) return;
  setAsking(elements, true);
  showConversation(elements);
  addMsg(elements, question, "me");
  showTyping(elements);

  try {
    const res = await fetch("/.netlify/functions/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question }),
    });

    if (!res.ok) {
      throw new Error(`Chat request failed with ${res.status}`);
    }

    const data = (await res.json()) as { answer?: string };
    hideTyping();
    addMsg(
      elements,
      data.answer ??
        "(demo) The RAG assistant answer, based on the portfolio content, goes here.",
      "bot",
    );
  } catch {
    hideTyping();
    addMsg(elements, "Still in development, coming soon.", "bot");
  } finally {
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
