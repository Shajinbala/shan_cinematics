/*
 * Booking: "Book a shoot" stepper (service → date & slot → details) and the
 * "Send an enquiry" form. Both end on a review screen. The site is static, so
 * a request is sent to the studio as a pre-filled WhatsApp message (with an
 * email fallback).
 */
(function (Shan) {
  const { $, $$, h, icon, pad, formatPrice } = Shan.utils;
  const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  const state = { mode: "book", month: null, date: null, slot: null };
  let panel, bookForm, enquiryForm, bookSelect, enquirySelect, steps, rateBox, calendar, review;

  const today = () => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  };
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const fromIso = (s) => new Date(s + "T00:00:00");
  const longDate = (s) => fromIso(s).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "long", year: "numeric" });
  const shortDate = (s) => fromIso(s).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

  function init() {
    const site = window.SITE;
    panel = $(".request-panel");
    bookForm = $("[data-booking-form]");
    enquiryForm = $("[data-enquiry-form]");
    bookSelect = $("[data-service-select]", bookForm);
    enquirySelect = $("[data-service-select]", enquiryForm);
    steps = $("[data-booking-steps]");
    rateBox = $("[data-booking-rate]");
    calendar = $("[data-calendar]");
    review = $("[data-review]");

    const options = () => site.services.map((s, i) => h("option", { value: String(i) }, s.name));
    bookSelect.append(h("option", { value: "", disabled: true, selected: true }, "Select a service"), ...options());
    enquirySelect.append(h("option", { value: "" }, "General enquiry"), ...options());

    // Absolute URL: a url() inside a custom property resolves against the stylesheet, not the page.
    if (site.about.poster) calendar.style.setProperty("--calendar-image", `url("${new URL(site.about.poster, location.href).href}")`);

    $("[data-contact-links]").append(
      h("a", { class: "inline-link", href: "https://wa.me/" + site.whatsapp, target: "_blank", rel: "noopener" }, "WhatsApp ", icon("arrow")),
      h("a", { class: "inline-link", href: "https://www.instagram.com/" + site.instagram + "/", target: "_blank", rel: "noopener" }, "@" + site.instagram + " ", icon("arrow"))
    );

    $$("[data-mode]", panel).forEach((tab) => tab.addEventListener("click", () => setMode(tab.dataset.mode)));
    $$("[data-mode-switch]", panel).forEach((btn) => btn.addEventListener("click", () => setMode(btn.dataset.modeSwitch)));
    // Any link elsewhere on the page can pick the mode it opens with.
    $$("[data-book-mode]").forEach((a) => a.addEventListener("click", () => setMode(a.dataset.bookMode)));

    bookSelect.addEventListener("change", onServiceChosen);

    const t = today();
    state.month = new Date(t.getFullYear(), t.getMonth(), 1);

    for (const form of [bookForm, enquiryForm]) {
      form.addEventListener("submit", onSubmit);
      form.addEventListener("input", (e) => {
        e.target.removeAttribute("aria-invalid");
        $("[data-form-error]", form).textContent = "";
      });
    }
  }

  function setMode(mode) {
    state.mode = mode;
    $$("[data-mode]", panel).forEach((tab) => tab.setAttribute("aria-selected", String(tab.dataset.mode === mode)));
    $$("[data-mode-body]", panel).forEach((body) => (body.hidden = body.dataset.modeBody !== mode));
    review.hidden = true;
  }

  /* ---------- Step 1: service ---------- */
  function onServiceChosen() {
    const s = window.SITE.services[Number(bookSelect.value)];
    if (!s) return;
    rateBox.replaceChildren(
      h("strong", {}, formatPrice(s.low, s.high) + " per video"),
      h("small", {}, window.SITE.pricingNote)
    );
    steps.hidden = false;
    renderCalendar();
  }

  /* ---------- Step 2: date & slot ---------- */
  function renderCalendar() {
    const t = today();
    const first = state.month;
    const { closedWeekdays, slots, monthsAhead } = window.SITE.booking;
    const minMonth = new Date(t.getFullYear(), t.getMonth(), 1);
    const maxMonth = new Date(t.getFullYear(), t.getMonth() + monthsAhead, 1);
    const daysInMonth = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
    const leading = (first.getDay() + 6) % 7; // weeks start on Monday

    const shift = (n) => {
      state.month = new Date(first.getFullYear(), first.getMonth() + n, 1);
      renderCalendar();
    };

    const days = [];
    for (let i = 0; i < leading; i++) days.push(h("span", { class: "date-placeholder", "aria-hidden": "true" }));
    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(first.getFullYear(), first.getMonth(), d);
      const key = iso(date);
      const past = date < t;
      const closed = !past && closedWeekdays.includes(date.getDay());
      days.push(
        h(
          "button",
          {
            type: "button",
            class: past ? "past" : closed ? "closed" : "open",
            disabled: past || closed,
            "aria-pressed": String(state.date === key),
            "aria-label": longDate(key) + (past ? " (past)" : closed ? " (closed)" : ""),
            onclick: () => {
              state.date = key;
              state.slot = null;
              renderCalendar();
            },
          },
          String(d),
          h("small", {}, past ? "–" : closed ? "Closed" : "Open")
        )
      );
    }

    const slotList = state.date
      ? [
          h("strong", {}, `${shortDate(state.date)} · ${slots.length} available`),
          ...slots.map((slot) =>
            h(
              "button",
              {
                type: "button",
                "aria-pressed": String(state.slot === slot),
                onclick: () => {
                  state.slot = slot;
                  renderCalendar();
                },
              },
              h("span", {}, slot),
              h("small", {}, state.slot === slot ? "Selected" : "Available")
            )
          ),
        ]
      : [h("p", { class: "hint" }, "Pick a date to see the open slots.")];

    calendar.replaceChildren(
      h(
        "div",
        { class: "calendar-head" },
        h("b", { "aria-live": "polite" }, icon("calendar"), first.toLocaleDateString("en-IN", { month: "long", year: "numeric" })),
        h(
          "div",
          { class: "actions" },
          h("button", { class: "icon round", type: "button", "aria-label": "Previous month", disabled: first <= minMonth, onclick: () => shift(-1) }, icon("prev")),
          h("button", { class: "icon round", type: "button", "aria-label": "Next month", disabled: first >= maxMonth, onclick: () => shift(1) }, icon("next"))
        )
      ),
      h("div", { class: "weekdays", "aria-hidden": "true" }, WEEKDAYS.map((w) => h("span", {}, w))),
      h("div", { class: "days" }, days),
      h("div", { class: "calendar-slots" }, slotList)
    );
  }

  /* ---------- Submit & review ---------- */
  function validate(form, data) {
    const fail = (name, message) => {
      const input = form.elements[name];
      if (input) {
        input.setAttribute("aria-invalid", "true");
        input.focus();
      }
      return message;
    };
    if (form === bookForm) {
      if (bookSelect.value === "") return fail("service", "Please choose a service.");
      if (!state.date) return "Please pick a date.";
      if (!state.slot) return "Please pick a time slot.";
    }
    if ((data.name || "").trim().length < 2) return fail("name", "Please enter your name.");
    if ((data.phone || "").replace(/\D/g, "").length < 7) return fail("phone", "Please enter a valid WhatsApp or phone number.");
    if (data.email && !form.elements.email.checkValidity()) return fail("email", "Please check your email address.");
    if (!data.agree) return "Please agree to be contacted to continue.";
    return "";
  }

  function onSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    const problem = validate(form, data);
    $("[data-form-error]", form).textContent = problem;
    if (!problem) showReview(data);
  }

  function summaryRows(data) {
    const service = data.service === "" || data.service == null ? null : window.SITE.services[Number(data.service)];
    const booking = state.mode === "book";
    const rows = [["Request", booking ? "Shoot booking" : "Enquiry"], ["Service", service ? service.name : "General enquiry"]];
    if (service) rows.push(["Rate", formatPrice(service.low, service.high) + " per video"]);
    if (booking) rows.push(["Date", longDate(state.date)], ["Time slot", state.slot]);
    else if (data.preferred) rows.push(["Preferred date", longDate(data.preferred)]);
    rows.push(["Name", data.name.trim()], ["WhatsApp / phone", data.phone.trim()]);
    if (data.email) rows.push(["Email", data.email.trim()]);
    if (data.location) rows.push(["Location", data.location.trim()]);
    if (data.budget) rows.push(["Budget", data.budget.trim()]);
    if (data.message && data.message.trim()) rows.push(["Project", data.message.trim()]);
    return rows;
  }

  function showReview(data) {
    const site = window.SITE;
    const rows = summaryRows(data);
    const intro = state.mode === "book" ? "Hi Shan Cinematics, I'd like to book a shoot." : "Hi Shan Cinematics, I have an enquiry.";
    const text = [intro, "", ...rows.map(([k, v]) => `${k}: ${v}`)].join("\n");
    const wa = "https://wa.me/" + site.whatsapp + "?text=" + encodeURIComponent(text);
    const mail = "mailto:" + site.email + "?subject=" + encodeURIComponent("Shoot enquiry from " + data.name.trim()) + "&body=" + encodeURIComponent(text);

    review.replaceChildren(
      h("p", { class: "kicker" }, "Review request"),
      h("h3", {}, "Check your details"),
      h("dl", {}, rows.flatMap(([k, v]) => [h("dt", {}, k), h("dd", {}, v)])),
      h("p", { class: "muted" }, "Sending opens WhatsApp with this message filled in. The studio replies to confirm."),
      h(
        "div",
        { class: "actions" },
        h("a", { class: "pill light", href: wa, target: "_blank", rel: "noopener", onclick: () => setTimeout(showSuccess, 400) }, "Send on WhatsApp ", icon("arrow")),
        h("a", { class: "inline-link", href: mail }, "Send by email instead ", icon("arrow")),
        h("button", { class: "inline-link", type: "button", onclick: () => setMode(state.mode) }, "Edit request")
      )
    );
    $$("[data-mode-body]", panel).forEach((body) => (body.hidden = true));
    review.hidden = false;
    Shan.smooth.scrollTo(panel);
  }

  function showSuccess() {
    review.replaceChildren(
      h("p", { class: "kicker" }, "Enquiry sent"),
      h("h3", {}, "Thank you"),
      h("p", { class: "muted" }, "Your request is on its way to the studio. You'll hear back on WhatsApp soon."),
      h(
        "div",
        { class: "actions" },
        h("button", { class: "pill", type: "button", onclick: resetAll }, "Send another enquiry"),
        h("a", { class: "inline-link", href: "#home" }, "Back to home ", icon("up"))
      )
    );
  }

  function resetAll() {
    bookForm.reset();
    enquiryForm.reset();
    state.date = null;
    state.slot = null;
    steps.hidden = true;
    setMode("book");
  }

  // Opens the booking panel in a mode, optionally with a service picked.
  function open(mode, serviceIndex) {
    setMode(mode);
    if (serviceIndex !== undefined) {
      if (mode === "book") {
        bookSelect.value = String(serviceIndex);
        onServiceChosen();
      } else {
        enquirySelect.value = String(serviceIndex);
      }
    }
    Shan.smooth.scrollTo(document.getElementById("book"));
  }

  const selectService = (index) => open("book", index);

  Shan.booking = { init, open, selectService };
})(window.Shan);
