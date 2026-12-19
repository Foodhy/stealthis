for (const link of document.querySelectorAll(".roll")) {
  const text = link.textContent ?? "";
  link.setAttribute("aria-label", text);
  link.textContent = "";
  for (const [index, char] of [...text].entries()) {
    const wrap = document.createElement("span");
    wrap.className = "char";
    wrap.style.setProperty("--i", String(index));
    wrap.setAttribute("aria-hidden", "true");
    const safe = char === " " ? "\u00a0" : char;
    wrap.innerHTML = `<span>${safe}</span><span>${safe}</span>`;
    link.append(wrap);
  }
}
