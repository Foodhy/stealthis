const notes = {
  readme: {
    file: "README.md",
    title: "Personal knowledge",
    body: [
      "This folder is a readable map of interests, tools, and working style. Nothing here is locked behind a proprietary store.",
      "The notes stay local. You can open them, correct them, or delete a file if the model inferred the wrong thing.",
    ],
    related: ["setup", "taste", "writing"],
  },
  setup: {
    file: "Mac setup.md",
    title: "Mac setup and shortcuts",
    body: [
      "The useful machine is the one whose state you can inspect. Search, dictation, window management, and screenshots should stay one shortcut away.",
      "A larger model is not automatically better if a smaller one answers sooner and fits in memory.",
    ],
    related: ["readme", "taste"],
  },
  taste: {
    file: "Interface taste.md",
    title: "Product design and interface taste",
    body: [
      "One obvious action, visible context, and strong type matter more than a futuristic costume.",
      "Hidden system state is a particular frustration. Polish includes being able to tell what a tool is doing.",
    ],
    related: ["writing", "readme"],
  },
  writing: {
    file: "Writing preferences.md",
    title: "Writing preferences",
    body: [
      "Lead with the point, then give enough reasoning to trust it. Repetition is not the same as clarity.",
      "Replies should sound like the person who will send them, which is why selected writing samples stay editable.",
    ],
    related: ["taste", "readme"],
  },
};

const title = document.getElementById("title");
const body = document.getElementById("body");
const fileLabel = document.getElementById("file-label");
const related = document.getElementById("related");
const buttons = [...document.querySelectorAll("[data-file]")];

function render(id) {
  const note = notes[id];
  fileLabel.textContent = note.file;
  title.textContent = note.title;
  body.innerHTML = note.body.map((paragraph) => `<p>${paragraph}</p>`).join("");
  related.innerHTML = note.related
    .map((key) => `<button type="button" data-file="${key}">${notes[key].file}</button>`)
    .join("");
  for (const button of buttons) {
    button.setAttribute("aria-current", button.dataset.file === id ? "true" : "false");
  }
}

document.body.addEventListener("click", (event) => {
  const button = event.target.closest("[data-file]");
  if (button) render(button.dataset.file);
});

render("readme");
