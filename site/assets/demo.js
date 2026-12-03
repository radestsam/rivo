// The hero demo: a working miniature of the Rivo New Tab page.
// Tasks live only in this page's memory. Nothing is stored or sent.

const demo = document.querySelector("[data-demo]");

if (demo) {
    const form = demo.querySelector("form");
    const input = demo.querySelector(".demo-input");
    const list = demo.querySelector(".demo-list");
    const count = demo.querySelector(".demo-count");
    const lang = document.documentElement.lang;
    const formatNumber = new Intl.NumberFormat(lang === "fa" ? "fa-IR" : "en-US").format;

    const updateCount = () => {
        const left = list.querySelectorAll("input:not(:checked)").length;
        const template =
            left === 0 ? count.dataset.done : left === 1 ? count.dataset.one : count.dataset.many;
        count.textContent = template.replace("{n}", formatNumber(left));
    };

    const addTask = (text) => {
        const item = document.createElement("li");
        const label = document.createElement("label");
        const box = document.createElement("input");
        const span = document.createElement("span");
        box.type = "checkbox";
        span.className = "text";
        span.dir = "auto";
        span.textContent = text;
        label.append(box, span);
        item.append(label);
        list.append(item);
    };

    form.addEventListener("submit", (event) => {
        event.preventDefault();
        const text = input.value.trim();
        if (!text) return;
        addTask(text.slice(0, 120));
        input.value = "";
        updateCount();
    });

    list.addEventListener("change", updateCount);
    updateCount();

    // One moment on load: the first task crosses itself off.
    const first = list.querySelector("[data-autocheck]");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (first && !reduceMotion) {
        setTimeout(() => {
            if (first.checked) return;
            first.checked = true;
            updateCount();
        }, 900);
    }
}
