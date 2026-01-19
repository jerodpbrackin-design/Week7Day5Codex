import promptSync from "prompt-sync";

import dotenv from "dotenv";
dotenv.config();

const prompt = promptSync();

const apiAccount = process.env.API_CLOUDFLARE_ACCT_ID;
const apiToken = process.env.API_CLOUDFLARE_TOKEN;
const apiModel = process.env.API_CLOUDFLARE_MODEL;

if (!apiAccount || !apiToken || !apiModel) {
  throw new Error("Missing Cloudflare API env vars");
}

async function run() {
  console.log("\n🟢 Codex Academy Assistant initialized.");
  console.log(
    "Ask a Codex-related coding question (or type 'quit' to exit).\n",
  );

  const messages = [
    {
      role: "system",
      content: `
            You are the Codex Academy Assistant.

        You MUST answer questions about:
        • Full‑Stack Development
        • Web Fundamentals (HTML, CSS, JavaScript)
        • Backend Architecture (Node.js, APIs, Databases)
        • AI integration into real‑world projects
        • **Background and historical information related to the above topics**

        If the user asks about anything outside these topics, you must refuse.

        Refusal must be:
        "I'm only able to assist with Codex Academy curriculum questions. Please ask a coding or bootcamp related question!"
      `,
    },
  ];

  while (true) {
    const userInput = prompt(
      "What coding question do you have? (or 'quit' to exit): ",
    );
    const text = userInput?.trim();
    if (!text) continue;
    if (text.toLowerCase() === "quit") {
      console.log("\n✨ Codex Assistant: Happy coding! Keep building!\n");
      break;
    }

    const confirm = prompt(
      "Press Enter to send, or type 'c' then Enter to cancel: ",
    );
    if (confirm && confirm.trim().toLowerCase() === "c") {
      console.log("Message cancelled.");
      continue;
    }

    messages.push({ role: "user", content: text });

    const response = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${apiAccount}/ai/run/${apiModel}`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ messages }),
      },
    );

    if (!response.ok) {
      console.error(`API error: ${response.status}`);
      continue;
    }

    const result = await response.json();
    const reply =
      result?.result?.response ||
      "Sorry — no useful response was returned. Try rephrasing your Codex question.";

    console.log(`\n🟣 Codex Assistant: ${reply}\n`);

    messages.push({ role: "assistant", content: reply });
  }
}

export default run;

run().catch((err) => console.error(err));
