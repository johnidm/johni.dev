type ChatElements = {
  form: HTMLFormElement;
  input: HTMLInputElement;
  win: HTMLElement;
  suggest: HTMLElement;
  clearBtn: HTMLButtonElement;
};

function clearChat(elements: ChatElements) {
  const { win, input } = elements;
  hideTyping();
  const greeting = win.dataset.greeting ?? "";
  win.replaceChildren();
  if (greeting) {
    addMsg(win, greeting, "bot");
  }
  input.value = "";
  input.focus();
}

function addMsg(win: HTMLElement, text: string, who: "me" | "bot") {
  const msg = document.createElement("div");
  msg.className = `msg ${who}`;

  const mini = document.createElement("div");
  mini.className = "mini";
  mini.textContent = who === "bot" ? "✦" : "🙂";

  const bubble = document.createElement("div");
  bubble.className = "bubble";
  bubble.textContent = text;

  msg.appendChild(mini);
  msg.appendChild(bubble);
  win.appendChild(msg);
  win.scrollTop = win.scrollHeight;
}

function showTyping(win: HTMLElement) {
  const msg = document.createElement("div");
  msg.className = "msg bot";
  msg.id = "typingRow";
  msg.innerHTML =
    '<div class="mini">✦</div><div class="bubble"><div class="typing"><span></span><span></span><span></span></div></div>';
  win.appendChild(msg);
  win.scrollTop = win.scrollHeight;
}

function hideTyping() {
  document.getElementById("typingRow")?.remove();
}

async function ask(elements: ChatElements, question: string) {
  const { win } = elements;
  addMsg(win, question, "me");
  showTyping(win);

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
      win,
      data.answer ??
        "(demo) The RAG assistant answer, based on the portfolio content, goes here.",
      "bot",
    );
  } catch {
    hideTyping();
    addMsg(win, "Oops, something went wrong. Please try again.", "bot");
  }
}

export function initChat() {
  const form = document.getElementById("chatForm");
  const input = document.getElementById("chatText");
  const win = document.getElementById("chatWindow");
  const suggest = document.getElementById("chatSuggest");
  const clearBtn = document.getElementById("chatClear");

  if (
    !(form instanceof HTMLFormElement) ||
    !(input instanceof HTMLInputElement) ||
    !(win instanceof HTMLElement) ||
    !(suggest instanceof HTMLElement) ||
    !(clearBtn instanceof HTMLButtonElement)
  ) {
    return;
  }

  const elements: ChatElements = { form, input, win, suggest, clearBtn };

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const msg = input.value.trim();
    if (!msg) return;
    input.value = "";
    void ask(elements, msg);
  });

  suggest.addEventListener("click", (e) => {
    const target = e.target;
    if (target instanceof HTMLElement && target.classList.contains("chip")) {
      void ask(elements, target.textContent?.trim() ?? "");
    }
  });

  clearBtn.addEventListener("click", () => {
    clearChat(elements);
  });
}
