(() => {
  // src/i18n/locales.ts
  var locales = {
    en: { label: "English", hreflang: "en" },
    "zh-hans": { label: "\u7B80\u4F53\u4E2D\u6587", hreflang: "zh-Hans" },
    hi: { label: "\u0939\u093F\u0928\u094D\u0926\u0940", hreflang: "hi" },
    es: { label: "Espa\xF1ol", hreflang: "es" },
    ar: {
      label:
        "\u0627\u0644\u0639\u0631\u0628\u064A\u0629 \u0627\u0644\u0641\u0635\u062D\u0649",
      hreflang: "ar",
      rtl: true,
    },
    fr: { label: "Fran\xE7ais", hreflang: "fr" },
    bn: { label: "\u09AC\u09BE\u0982\u09B2\u09BE", hreflang: "bn" },
    pt: { label: "Portugu\xEAs", hreflang: "pt" },
    id: { label: "Bahasa Indonesia", hreflang: "id" },
    ur: { label: "\u0627\u0631\u062F\u0648", hreflang: "ur", rtl: true },
    ru: { label: "\u0420\u0443\u0441\u0441\u043A\u0438\u0439", hreflang: "ru" },
    de: { label: "Deutsch", hreflang: "de" },
    ja: { label: "\u65E5\u672C\u8A9E", hreflang: "ja" },
    pcm: { label: "Naij\xE1", hreflang: null },
    "ar-eg": {
      label:
        "\u0627\u0644\u0639\u0631\u0628\u064A\u0629 \u0627\u0644\u0645\u0635\u0631\u064A\u0629",
      hreflang: "ar-EG",
      rtl: true,
    },
  };
  var localeIds = Object.keys(locales);

  // src/i18n/client.ts
  function fill(message, values = {}) {
    return message.replace(/\{(\w+)\}/g, (hole, name) =>
      name in values ? String(values[name]) : hole,
    );
  }
  function readText(root) {
    return JSON.parse(root.getAttribute("data-ui") ?? "{}");
  }

  // src/lib/dom.ts
  function scoped(selector) {
    const root = document.querySelector(selector);
    if (!root) return void 0;
    return {
      root,
      el: (inner) => {
        const node = root.querySelector(inner);
        if (!node) throw new Error(`Missing ${inner} inside ${selector}`);
        return node;
      },
    };
  }

  // src/tools/grade-calculator/grade-calculator.ts
  var scope = scoped("[data-grade]");
  if (scope) {
    const { el } = scope;
    const text = readText(scope.root);
    const form = el("form");
    const total = el('[name="total"]');
    const correct = el('[name="correct"]');
    const thresholds = Array.from(form.querySelectorAll('[name="threshold"]'));
    const chart = el("[data-chart]");
    const score = el("[data-score]");
    const rows = el("tbody");
    const print = el("[data-print]");
    const format = new Intl.NumberFormat(document.documentElement.lang, {
      style: "percent",
      maximumFractionDigits: 2,
    });
    const update = () => {
      correct.max = total.value;
      const limits = thresholds.map((input) => input.valueAsNumber);
      const valid =
        form.checkValidity() &&
        limits.every(
          (limit, index) => index === 0 || limit < limits[index - 1],
        );
      chart.hidden = print.disabled = !valid;
      if (!valid) {
        score.value = text.invalid;
        return;
      }
      const grade = (ratio2) =>
        ["A", "B", "C", "D"][
          limits.findIndex((limit) => ratio2 >= limit / 100)
        ] ?? "F";
      const count = total.valueAsNumber;
      const ratio = correct.valueAsNumber / count;
      score.value = fill(text.score, {
        percent: format.format(ratio),
        grade: grade(ratio),
      });
      rows.replaceChildren();
      const fragment = document.createDocumentFragment();
      for (let points = count; points >= 0; points--) {
        const row = document.createElement("tr");
        const share = points / count;
        row.insertCell().textContent = String(points);
        row.insertCell().textContent = format.format(share);
        row.insertCell().textContent = grade(share);
        fragment.append(row);
      }
      rows.append(fragment);
    };
    form.addEventListener("submit", (event) => event.preventDefault());
    form.addEventListener("input", update);
    print.addEventListener("click", () => window.print());
    update();
  }
})();
