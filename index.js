const translateForm = document.getElementById("form");
const inputText = document.getElementById("text-input");
const submitButton = translateForm.querySelector("button[type='submit']");

translateForm.addEventListener("submit", translateText);

async function translateText(e) {
  e.preventDefault();

  const userPrompt = inputText.value.trim();
  const language = document.querySelector(`input[type="radio"]:checked`)?.value;
  if (!userPrompt || !language) return;

  setLoading(true);

  try {
    const response = await fetch("/api/translate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ language, userPrompt }),
    });

    const data = await response.json();

    if (!response.ok) throw new Error(data.message);

    translateForm.innerHTML = `
      <p class="textarea-label">Original text</p>
      <textarea id="original-text" readonly></textarea>

      <p class="textarea-label">Your translation</p>
      <textarea id="translated-text" class="translated-text" readonly></textarea>

      <button type="button" id="start-over">Start Over</button>
    `;

    document.getElementById("original-text").value = userPrompt;
    document.getElementById("translated-text").value = data.translatedText;

    document.getElementById("start-over").addEventListener("click", () => {
      location.reload();
    });

  } catch (error) {
    console.error(error);
    translateForm.insertAdjacentHTML(
      "beforeend",
      `<p class="error">Sorry, I can't access what I need right now. Please try again in a bit.</p>`
    );
  } finally {
    setLoading(false);
  }
}

function setLoading(isLoading) {
  if (!submitButton) return;
  submitButton.disabled = isLoading;
  submitButton.textContent = isLoading ? "Translating…" : "Translate";
}
