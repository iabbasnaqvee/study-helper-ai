const input = document.getElementById("q");
const askBtn = document.getElementById("ask");
const out = document.getElementById("out");
const lang = document.getElementById("lang");
const style = document.getElementById("style");

askBtn.addEventListener("click", async () => {

  const question = input.value.trim();

  if (!question) {
    out.innerText = "Please type a question";
    return;
  }

  out.innerText = "Thinking... 🤖";

  try {
    const res = await fetch("/ask", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        question,
        language: lang.value,
        style: style.value
      })
    });

    const data = await res.json();

    out.innerText = data.answer || "No response";

  } catch (error) {
    out.innerText = "AI connection failed 😢";
  }
});