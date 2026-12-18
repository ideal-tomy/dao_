export function inspectText(allowed) {
  const issues = [];
  let checked = 0;
  const numberColor = (value) => (value.match(/[\d.]+/g) || []).map(Number);
  const luminance = (color) =>
    color
      .slice(0, 3)
      .map((c) => c / 255)
      .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
      .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
  const contrast = (a, b) => {
    const values = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (values[0] + 0.05) / (values[1] + 0.05);
  };
  const over = (cover, back) => {
    const alpha = cover[3] ?? 1;
    return cover
      .slice(0, 3)
      .map((value, index) => value * alpha + back[index] * (1 - alpha));
  };
  function inspect(el, style, kind, text) {
    const ancestry = [];
    for (let node = el; node; node = node.parentElement) {
      ancestry.push(getComputedStyle(node));
    }
    if (
      ancestry.some((s) => s.display === "none") ||
      ["hidden", "collapse"].includes(style.visibility)
    )
      return;
    if (!el.getClientRects().length && style.display !== "contents") return;
    let background = [255, 255, 255];
    let unknown = false;
    for (const item of (kind.startsWith("::before") ||
    kind.startsWith("::after")
      ? [style, ...ancestry]
      : ancestry
    ).reverse()) {
      const color = numberColor(item.backgroundColor);
      if ((color[3] ?? 1) === 1) unknown = false;
      background = over(color, background);
      if (item.backgroundImage !== "none") unknown = true;
    }
    const colorText =
      el instanceof SVGElement
        ? style.fill
        : style.webkitTextFillColor || style.color;
    const color = numberColor(colorText);
    const opacity =
      (kind.startsWith("::") ? Number(style.opacity) : 1) *
      ancestry.reduce((total, item) => total * Number(item.opacity), 1);
    const ratio = contrast(color, background);
    const reasons = [];
    if (
      !allowed.some((entry) => entry.every((n, i) => n === color[i])) ||
      (color[3] ?? 1) !== 1
    )
      reasons.push("palette");
    if (opacity !== 1) reasons.push("opacity");
    if (unknown) reasons.push("background image/gradient");
    if (ratio < 4.5) reasons.push("contrast");
    checked++;
    if (reasons.length)
      issues.push({
        element: el.tagName.toLowerCase(),
        class: el.getAttribute("class"),
        kind,
        text: text.slice(0, 65),
        color: colorText,
        background,
        ratio: Number(ratio.toFixed(2)),
        reasons,
      });
  }
  for (const el of document.querySelectorAll("body *")) {
    const style = getComputedStyle(el);
    if (
      ["SCRIPT", "STYLE", "TEMPLATE", "NOSCRIPT"].includes(el.tagName) ||
      (el instanceof SVGElement && !["text", "tspan"].includes(el.localName))
    )
      continue;
    if (
      el instanceof HTMLInputElement &&
      el.type === "file" &&
      Number(style.opacity) === 0 &&
      el.closest(".diary-file")
    )
      continue;
    if (el instanceof HTMLOptionElement && !el.selected) continue;
    const text = [...el.childNodes]
      .filter((node) => node.nodeType === Node.TEXT_NODE)
      .map((node) => node.textContent)
      .join("")
      .trim();
    if (
      text ||
      ((el.matches(
        "input:not([type=radio]):not([type=checkbox]):not([type=file]), textarea",
      ) ||
        el.matches("option:checked")) &&
        el.value)
    ) {
      inspect(
        el,
        style,
        el.matches(":disabled") ? "disabled" : "text",
        text || el.value,
      );
    }
    if (
      el.matches(
        "input[placeholder]:placeholder-shown, textarea[placeholder]:placeholder-shown",
      )
    ) {
      inspect(
        el,
        getComputedStyle(el, "::placeholder"),
        "::placeholder",
        el.placeholder,
      );
    }
    for (const pseudo of ["::before", "::after"]) {
      const computed = getComputedStyle(el, pseudo);
      if (/^["'](.+)["']$/.test(computed.content))
        inspect(el, computed, pseudo, computed.content);
    }
  }
  return { checked, issues };
}
