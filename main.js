/* =====================================================================
   main.js
   ---------------------------------------------------------------------
   كل المتطلبات الستة مكتوبة هنا بجافاسكريبت عادية (بدون أي مكتبات).

   1) Scroll Spy      : اللينك النشط في النافبار بيتغير مع السكرول
   2) Theme Switch    : تبديل الدارك/الـlight وحفظ الاختيار
   3) Portfolio Tabs  : تبويبات قسم الأعمال
   4) Carousel        : سلايدر التوصيات
   5) Settings Sidebar: تغيير الألوان والخط
   6) Scroll To Top   : زر الرجوع لأعلى

   وكمان حاجتين إضافيتين من القالب الأصلي (مش من المتطلبات):
   - زرار قائمة الموبايل
   - نموذج التواصل: القوائم المنسدلة + التحقق + رسالة النجاح

   كل دالة بتتأكد الأول إن عناصرها موجودة في الصفحة،
   فلو عنصر ناقص الدالة بتخرج بهدوء ومفيش أي Error في الكونسول.
   ===================================================================== */

"use strict";

/* ---------------------------------------------------------------------
   إعدادات ثابتة
   STORAGE : أسماء المفاتيح اللي بنحفظ بيها في localStorage
   --------------------------------------------------------------------- */
const STORAGE = {
  theme: "portfolio-theme", // "dark" أو "light"
  colors: "portfolio-colors", // { primary, secondary, accent }
  font: "portfolio-font", // "tajawal" أو "cairo" أو "alexandria"
};

/* الألوان الافتراضية (نفس ألوان القالب) */
const DEFAULT_COLORS = {
  primary: "#6366f1",
  secondary: "#8b5cf6",
  accent: "#a855f7",
};

const DEFAULT_FONT = "tajawal";
const FONT_CLASSES = ["font-tajawal", "font-cairo", "font-alexandria"];

/* الألوان الجاهزة اللي بتظهر في الشريط الجانبي */
const COLOR_PRESETS = [
  { name: "بنفسجي", primary: "#6366f1", secondary: "#8b5cf6", accent: "#a855f7" },
  { name: "وردي", primary: "#ec4899", secondary: "#f97316", accent: "#fb923c" },
  { name: "أخضر", primary: "#10b981", secondary: "#059669", accent: "#34d399" },
  { name: "أزرق", primary: "#3b82f6", secondary: "#06b6d4", accent: "#22d3ee" },
  { name: "أحمر", primary: "#ef4444", secondary: "#f43f5e", accent: "#fb7185" },
  { name: "برتقالي", primary: "#f59e0b", secondary: "#ea580c", accent: "#fbbf24" },
];

/* =====================================================================
   1) Scroll Spy
   ---------------------------------------------------------------------
   الفكرة:
   - بنجيب كل لينكات النافبار، وكل قسم مربوط بلينك.
   - مع كل سكرول بنشوف إحنا واقفين في أنهي قسم، ونحط كلاس .active
     على اللينك بتاعه (والقالب فيه ستايل جاهز لكلاس .active).
   - وكمان لو المستخدم ضغط على لينك بنفعّله فورًا من غير انتظار السكرول.
   ===================================================================== */
function initScrollSpy() {
  const links = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  const sections = links
    .map(function (link) {
      return document.querySelector(link.getAttribute("href"));
    })
    .filter(Boolean); // نشيل أي لينك مش لاقيين له قسم في الصفحة

  if (links.length === 0 || sections.length === 0) return;

  const header = document.getElementById("header");
  const navHeight = header ? header.offsetHeight : 80;

  /* بنشيل .active من كل اللينكات ونحطها على لينك واحد بس */
  function setActive(id) {
    links.forEach(function (link) {
      link.classList.toggle("active", link.getAttribute("href") === "#" + id);
    });
  }

  /* أي قسم إحنا واقفين فيه دلوقتي؟ */
  function updateActiveLink() {
    /* الخط الوهمي اللي بنقارن بيه: تحت النافبار بشوية
       (أول قسم بدايته فوق الخط ده هو القسم الحالي) */
    const line = window.scrollY + navHeight + 120;

    let current = sections[0];
    sections.forEach(function (section) {
      const top = section.getBoundingClientRect().top + window.scrollY;
      if (top <= line) current = section;
    });

    setActive(current.id);
  }

  /* requestAnimationFrame: بتخلي الحساب يحصل مرة واحدة في كل فريم
     بدل ما يتنفذ عشرات المرات في نفس اللحظة */
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      updateActiveLink();
      ticking = false;
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);

  /* الضغط على لينك يفعّله على طول، حتى قبل ما السكرول يخلص */
  links.forEach(function (link) {
    link.addEventListener("click", function () {
      setActive(link.getAttribute("href").slice(1));
    });
  });

  /* أول ما الصفحة تفتح: لو في # في الرابط نستخدمه، وإلا نبدأ بالرئيسية */
  const startId = window.location.hash ? window.location.hash.slice(1) : sections[0].id;
  setActive(startId);
  updateActiveLink();
}

/* =====================================================================
   2) تبديل الثيم (Dark / Light)
   ---------------------------------------------------------------------
   القالب بيستخدم كلاس .dark على وسم <html>.
   إحنا بنشيله ونحطه، وبنحفظ الاختيار في localStorage.
   ===================================================================== */
function initThemeToggle() {
  const html = document.documentElement;
  const button = document.getElementById("theme-toggle-button");

  /* (أ) نطبّق الاختيار المحفوظ أول ما الصفحة تفتح */
  const saved = localStorage.getItem(STORAGE.theme);
  if (saved === "dark" || saved === "light") {
    html.classList.toggle("dark", saved === "dark");
  }

  /* (ب) لو الزر مش موجود في الصفحة نخرج بهدوء */
  if (!button) return;

  button.setAttribute("aria-pressed", html.classList.contains("dark") ? "true" : "false");

  button.addEventListener("click", function () {
    const isDark = html.classList.toggle("dark"); // بترجع الحالة الجديدة
    localStorage.setItem(STORAGE.theme, isDark ? "dark" : "light");
    button.setAttribute("aria-pressed", isDark ? "true" : "false");
  });
}

/* =====================================================================
   3) تبويبات قسم الأعمال (Portfolio Tabs)
   ---------------------------------------------------------------------
   كل زرار عنده data-filter، وكل مشروع عنده data-category.
   بنخفي المشاريع اللي مش من نفس التصنيف.
   ===================================================================== */
function initPortfolioTabs() {
  const buttons = Array.from(document.querySelectorAll(".portfolio-filter"));
  const items = Array.from(document.querySelectorAll(".portfolio-item"));

  if (buttons.length === 0 || items.length === 0) return;

  /* الزرار الأول في HTML جاي جاهز بشكل "مختار" بكلاسات التدرج اللوني.
     بنشيلها منه عشان الشكل كله يبقى متحكم فيه من كلاس .is-active */
  buttons.forEach(function (button) {
    button.classList.remove(
      "active",
      "bg-linear-to-r",
      "from-primary",
      "to-secondary",
      "text-white",
      "shadow-lg",
      "shadow-primary/50",
    );
  });

  function showFilter(filter) {
    /* (أ) نظبط شكل الأزرار */
    buttons.forEach(function (button) {
      button.classList.toggle("is-active", button.getAttribute("data-filter") === filter);
    });

    /* (ب) نظهر/نخفي المشاريع */
    items.forEach(function (item) {
      const match = filter === "all" || item.getAttribute("data-category") === filter;
      item.classList.toggle("is-hidden", !match);
    });
  }

  buttons.forEach(function (button) {
    button.addEventListener("click", function () {
      showFilter(button.getAttribute("data-filter"));
    });
  });

  showFilter("all"); // نبدأ بـ "الكل"
}

/* =====================================================================
   4) سلايدر التوصيات (Testimonials Carousel)
   ---------------------------------------------------------------------
   بنحرك الشريط (track) بمقدار كارت واحد كل مرة:
   translateX = رقم الكارت الحالي × عرض الكارت بالنسبة المئوية.
   ملحوظة: الصفحة RTL، فالقيمة الموجبة بتحرك الشريط لليمين = الكارت اللي بعده.
   ===================================================================== */
function initTestimonialsCarousel() {
  const track = document.getElementById("testimonials-carousel");
  const cards = track ? Array.from(track.querySelectorAll(".testimonial-card")) : [];
  const prevButton = document.getElementById("prev-testimonial");
  const nextButton = document.getElementById("next-testimonial");
  const indicators = Array.from(document.querySelectorAll(".carousel-indicator"));

  if (!track || cards.length === 0) return;

  let index = 0;

  /* كام كارت ظاهر في نفس الوقت؟ (زي كلاسات w-full sm:w-1/2 lg:w-1/3) */
  function visibleCount() {
    if (window.innerWidth < 640) return 1;
    if (window.innerWidth < 1024) return 2;
    return 3;
  }

  /* آخر رقم ممكن نقف عنده (عشان منسيبش فراغ في آخر السلايدر) */
  function maxIndex() {
    return Math.max(0, cards.length - visibleCount());
  }

  function update() {
    if (index > maxIndex()) index = maxIndex();
    if (index < 0) index = 0;

    const step = 100 / visibleCount(); // نسبة عرض الكارت
    track.style.transform = "translateX(" + index * step + "%)";

    /* نلوّن النقطة المطابقة */
    indicators.forEach(function (dot, dotIndex) {
      dot.classList.toggle("active", dotIndex === index);
    });
  }

  function goTo(newIndex) {
    if (newIndex < 0) newIndex = maxIndex(); // لفّ للآخر
    if (newIndex > maxIndex()) newIndex = 0; // لفّ للأول
    index = newIndex;
    update();
  }

  if (nextButton) {
    nextButton.addEventListener("click", function () {
      goTo(index + 1);
    });
  }

  if (prevButton) {
    prevButton.addEventListener("click", function () {
      goTo(index - 1);
    });
  }

  indicators.forEach(function (dot) {
    dot.addEventListener("click", function () {
      const target = Number(dot.getAttribute("data-index"));
      if (target <= maxIndex()) goTo(target);
    });
  });

  /* لو حجم الشاشة اتغير (موبايل / ديسكتوب) نعيد الحساب */
  window.addEventListener("resize", debounce(update, 150));

  update();
}

/* =====================================================================
   5) الشريط الجانبي للإعدادات (ألوان + خط)
   ---------------------------------------------------------------------
   الألوان بتتغير عن طريق CSS Custom Properties على وسم <html>،
   والخط عن طريق كلاس على <body> (font-tajawal / font-cairo / font-alexandria).
   ===================================================================== */

/* تغيير ألوان الموقع + حفظها */
function applyColors(colors) {
  const root = document.documentElement;
  root.style.setProperty("--color-primary", colors.primary);
  root.style.setProperty("--color-secondary", colors.secondary);
  root.style.setProperty("--color-accent", colors.accent);

  localStorage.setItem(STORAGE.colors, JSON.stringify(colors));

  /* تعليم الدائرة المختارة */
  document.querySelectorAll(".theme-color-swatch").forEach(function (swatch) {
    swatch.classList.toggle(
      "is-selected",
      swatch.getAttribute("data-primary") === colors.primary &&
        swatch.getAttribute("data-secondary") === colors.secondary,
    );
  });
}

/* تغيير الخط + حفظه */
function applyFont(fontName) {
  const name = FONT_CLASSES.includes("font-" + fontName) ? fontName : DEFAULT_FONT;

  FONT_CLASSES.forEach(function (className) {
    document.body.classList.remove(className);
  });
  document.body.classList.add("font-" + name);

  localStorage.setItem(STORAGE.font, name);

  document.querySelectorAll(".font-option").forEach(function (button) {
    button.classList.toggle("active", button.getAttribute("data-font") === name);
  });
}

/* تطبيق الاختيارات المحفوظة (بتشتغل حتى لو الشريط الجانبي مش موجود) */
function applySavedCustomization() {
  let colors = DEFAULT_COLORS;

  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE.colors));
    if (saved && saved.primary && saved.secondary && saved.accent) {
      colors = saved;
    }
  } catch (error) {
    /* لو القيمة المحفوظة تالفة بنكمل بالألوان الافتراضية */
    console.warn("قيمة الألوان المحفوظة غير صحيحة، سيتم استخدام الألوان الافتراضية");
  }

  applyColors(colors);
  applyFont(localStorage.getItem(STORAGE.font) || DEFAULT_FONT);
}

function initSettingsSidebar() {
  const sidebar = document.getElementById("settings-sidebar");
  const openButton = document.getElementById("settings-toggle");
  const closeButton = document.getElementById("close-settings");
  const resetButton = document.getElementById("reset-settings");
  const colorsGrid = document.getElementById("theme-colors-grid");

  /* (أ) نبني دوائر الألوان جوه الشريط */
  if (colorsGrid) {
    COLOR_PRESETS.forEach(function (preset) {
      const swatch = document.createElement("button");
      swatch.className = "theme-color-swatch";
      swatch.type = "button";
      swatch.title = preset.name;
      swatch.setAttribute("aria-label", "لون " + preset.name);
      swatch.setAttribute("data-primary", preset.primary);
      swatch.setAttribute("data-secondary", preset.secondary);
      swatch.style.backgroundImage = "linear-gradient(135deg, " + preset.primary + ", " + preset.secondary + ")";

      swatch.addEventListener("click", function () {
        applyColors({
          primary: preset.primary,
          secondary: preset.secondary,
          accent: preset.accent,
        });
      });

      colorsGrid.appendChild(swatch);
    });

    /* نعلّم اللون المحفوظ حاليًا */
    const savedColors = JSON.parse(localStorage.getItem(STORAGE.colors));
    if (savedColors) applyColors(savedColors);
  }

  /* (ب) أزرار الخطوط */
  document.querySelectorAll(".font-option").forEach(function (button) {
    button.addEventListener("click", function () {
      applyFont(button.getAttribute("data-font"));
    });
  });

  /* (ج) فتح وقفل الشريط */
  if (!sidebar || !openButton) return;

  function openSidebar() {
    sidebar.classList.add("is-open");
    openButton.classList.add("is-shifted");
    openButton.setAttribute("aria-expanded", "true");
  }

  function closeSidebar() {
    sidebar.classList.remove("is-open");
    openButton.classList.remove("is-shifted");
    openButton.setAttribute("aria-expanded", "false");
  }

  openButton.addEventListener("click", function () {
    if (sidebar.classList.contains("is-open")) {
      closeSidebar();
    } else {
      openSidebar();
    }
  });

  if (closeButton) closeButton.addEventListener("click", closeSidebar);

  /* (د) زرار الاستعادة: نرجّع الألوان والخط الافتراضي */
  if (resetButton) {
    resetButton.addEventListener("click", function () {
      localStorage.removeItem(STORAGE.colors);
      localStorage.removeItem(STORAGE.font);
      applyColors(DEFAULT_COLORS);
      applyFont(DEFAULT_FONT);
    });
  }
}

/* =====================================================================
   6) زر الرجوع لأعلى (Scroll To Top)
   ---------------------------------------------------------------------
   بيظهر بعد ما ننزل 300 بكسل، ولما نضغط عليه نرجع لأول الصفحة.
   ===================================================================== */
function initScrollToTop() {
  const button = document.getElementById("scroll-to-top");
  if (!button) return;

  function toggleButton() {
    button.classList.toggle("is-visible", window.scrollY > 300);
  }

  window.addEventListener("scroll", toggleButton, { passive: true });
  toggleButton(); // نظبط حالته لو الصفحة مفتوحة تحت خلاص

  button.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

/* =====================================================================
   إضافي: زرار قائمة الموبايل
   ---------------------------------------------------------------------
   القالب بيخفي لينكات النافبار على الشاشات الصغيرة
   (أقل من 1024 بكسل)، فبنضيف الزرار اللي بيفتحهم.
   ده مش من المتطلبات الستة، بس من غيره القائمة مش هتفتح على الموبايل.
   ===================================================================== */
function initMobileMenu() {
  const navLinks = document.querySelector(".nav-links");
  const headerContainer = document.querySelector("#header .container");
  if (!navLinks || !headerContainer) return;

  const button = document.createElement("button");
  button.type = "button";
  button.className = "mobile-menu-btn lg:hidden text-slate-900 dark:text-white text-2xl focus:outline-none";
  button.setAttribute("aria-label", "فتح القائمة");
  button.innerHTML = '<i class="fa-solid fa-bars"></i>';
  headerContainer.appendChild(button);

  function closeMenu() {
    navLinks.classList.remove("active");
    button.querySelector("i").className = "fa-solid fa-bars";
    button.setAttribute("aria-label", "فتح القائمة");
  }

  button.addEventListener("click", function () {
    navLinks.classList.toggle("active");

    const isOpen = navLinks.classList.contains("active");
    button.querySelector("i").className = isOpen ? "fa-solid fa-times" : "fa-solid fa-bars";
    button.setAttribute("aria-label", isOpen ? "إغلاق القائمة" : "فتح القائمة");
  });

  /* أي لينك جوه القائمة يقفلها بعد الضغط */
  navLinks.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", closeMenu);
  });
}

/* =====================================================================
   إضافي: نموذج التواصل
   ---------------------------------------------------------------------
   القالب الأصلي كان فيه قوائم منسدلة مخصصة (مش <select> عادي)،
   وتحقق من البيانات، ورسالة نجاح بعد الإرسال.
   كل ده مكتوب هنا بجافاسكريبت عادية بنفس السلوك.
   ===================================================================== */

/* (أ) القوائم المنسدلة المخصصة */
function initCustomSelects() {
  const selects = Array.from(document.querySelectorAll(".custom-select"));
  if (selects.length === 0) return;

  /* بنقفل كل القوائم المفتوحة (بنستخدمها في أكتر من مكان) */
  function closeAll(except) {
    document.querySelectorAll(".custom-options").forEach(function (box) {
      if (box === except) return;
      box.classList.add("hidden");
      /* بنشيل كلاس is-open من الصندوق عشان السهم يرجع زي ما كان */
      box.previousElementSibling.classList.remove("is-open");
    });
  }

  selects.forEach(function (select) {
    const optionsBox = select.nextElementSibling; // الـ div اللي فيه الخيارات
    if (!optionsBox) return;

    const label = select.querySelector(".selected-text");

    /* بنحفظ النص الأصلي (اختر نوع المشروع مثلًا) عشان نرجعه وقت الاستعادة */
    if (label) select.setAttribute("data-placeholder", label.textContent.trim());

    /* الضغط على الصندوق بيفتح/يقفل القائمة */
    select.addEventListener("click", function (event) {
      event.stopPropagation(); // عشان مايتقفلش فورًا بالليسنر اللي تحت
      closeAll(optionsBox);

      const isHidden = optionsBox.classList.toggle("hidden");
      select.classList.toggle("is-open", !isHidden);
    });

    /* الضغط على أي خيار */
    optionsBox.querySelectorAll(".custom-option").forEach(function (option) {
      option.addEventListener("click", function (event) {
        event.stopPropagation();

        if (label) {
          label.textContent = option.getAttribute("data-value");
          label.classList.remove("text-slate-500", "dark:text-slate-400");
          label.classList.add("text-slate-800", "dark:text-white");
        }

        /* بنحفظ القيمة المختارة على الصندوق نفسه */
        select.setAttribute("data-value", option.getAttribute("data-value"));
        select.classList.remove("border-red-500");

        /* نعلّم الخيار المختار */
        optionsBox.querySelectorAll(".custom-option").forEach(function (other) {
          other.classList.toggle("bg-primary/10", other === option);
        });

        optionsBox.classList.add("hidden");
        select.classList.remove("is-open");
      });
    });
  });

  /* الضغط في أي مكان بره القائمة بيقفلها */
  document.addEventListener("click", function () {
    closeAll(null);
  });
}

/* (ب) التحقق من النموذج + رسالة النجاح */
function initContactForm() {
  initCustomSelects();

  const form = document.querySelector("#contact form");
  if (!form) return;

  const nameInput = form.querySelector('input[type="text"]');
  const emailInput = form.querySelector('input[type="email"]');
  const phoneInput = form.querySelector('input[type="tel"]');
  const messageInput = form.querySelector("textarea");
  const projectSelect = form.querySelector('.custom-select[data-name="project-type"]');

  /* بنضيف رسالة خطأ تحت الحقل */
  function showError(field, message) {
    field.classList.add("border-red-500");

    const error = document.createElement("p");
    error.className = "error-message text-red-400 text-sm mt-1";
    error.textContent = message;

    /* لو الحقل ده قائمة منسدلة، الرسالة بتتحط جوه الـ wrapper */
    field.parentElement.appendChild(error);
  }

  /* بنشيل كل رسايل الخطأ */
  function clearErrors() {
    form.querySelectorAll(".error-message").forEach(function (error) {
      error.remove();
    });
    form.querySelectorAll(".border-red-500").forEach(function (field) {
      field.classList.remove("border-red-500");
    });
  }

  /* أي كتابة في الحقل بتشيل خطأه */
  form.querySelectorAll("input, textarea").forEach(function (field) {
    field.addEventListener("input", function () {
      field.classList.remove("border-red-500");
      const error = field.parentElement.querySelector(".error-message");
      if (error) error.remove();
    });
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault(); // بنمنع إعادة تحميل الصفحة
    clearErrors();

    let isValid = true;

    /* 1) الاسم مطلوب */
    if (!nameInput.value.trim()) {
      showError(nameInput, "يرجى إدخال الاسم الكامل");
      isValid = false;
    }

    /* 2) البريد الإلكتروني مطلوب وبشكل صحيح */
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailInput.value.trim()) {
      showError(emailInput, "يرجى إدخال البريد الإلكتروني");
      isValid = false;
    } else if (!emailPattern.test(emailInput.value.trim())) {
      showError(emailInput, "يرجى إدخال بريد إلكتروني صحيح");
      isValid = false;
    }

    /* 3) الهاتف اختياري، بس لو اتكتب لازم يكون صح */
    const phonePattern = /^[+]?[(]?[0-9]{3}[)]?[-\s.]?[0-9]{3}[-\s.]?[0-9]{4,6}$/;
    const phoneValue = phoneInput.value.replace(/\s/g, "");
    if (phoneValue && !phonePattern.test(phoneValue)) {
      showError(phoneInput, "يرجى إدخال رقم هاتف صحيح");
      isValid = false;
    }

    /* 4) نوع المشروع مطلوب */
    if (projectSelect && !projectSelect.getAttribute("data-value")) {
      showError(projectSelect, "يرجى اختيار نوع المشروع");
      isValid = false;
    }

    /* 5) تفاصيل المشروع مطلوبة ومش أقل من 10 حروف */
    const message = messageInput.value.trim();
    if (!message) {
      showError(messageInput, "يرجى إدخال تفاصيل المشروع");
      isValid = false;
    } else if (message.length < 10) {
      showError(messageInput, "يرجى إدخال المزيد من التفاصيل");
      isValid = false;
    }

    if (!isValid) return;

    /* كل حاجة تمام: بنفضّي النموذج ونعرض رسالة النجاح */
    form.reset();

    form.querySelectorAll(".custom-select").forEach(function (select) {
      const label = select.querySelector(".selected-text");
      if (label) {
        label.textContent = select.getAttribute("data-placeholder") || "";
        label.classList.add("text-slate-500", "dark:text-slate-400");
        label.classList.remove("text-slate-800", "dark:text-white");
      }
      select.removeAttribute("data-value");
      select.classList.remove("is-open");
      select.parentElement.querySelectorAll(".custom-option").forEach(function (option) {
        option.classList.remove("bg-primary/10");
      });
    });

    showSuccessPopup();
  });
}

/* رسالة النجاح اللي بتظهر في النص */
function showSuccessPopup() {
  const popup = document.createElement("div");
  popup.className = "fixed inset-0 flex items-center justify-center z-50 bg-slate-950/80 backdrop-blur-sm";
  popup.innerHTML = `
      <div class="bg-slate-800 rounded-2xl p-8 max-w-md mx-4 text-center border border-slate-700 shadow-2xl">
        <div class="w-20 h-20 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6">
          <i class="fa-solid fa-check text-4xl text-white"></i>
        </div>
        <h3 class="text-2xl font-bold mb-3 text-white">تم إرسال رسالتك بنجاح!</h3>
        <p class="text-slate-400 mb-6">شكراً لتواصلك. سأرد عليك في أقرب وقت ممكن.</p>
        <button type="button" class="success-popup-close bg-gradient-to-r from-primary to-secondary px-8 py-3 rounded-xl font-bold text-white hover:shadow-lg transition-all duration-300">
          حسناً
        </button>
      </div>
    `;

  document.body.appendChild(popup);

  /* إغلاق الرسالة بالزرار أو تلقائيًا بعد 5 ثواني */
  popup.querySelector(".success-popup-close").addEventListener("click", function () {
    popup.remove();
  });
  setTimeout(function () {
    popup.remove();
  }, 5000);
}

/* =====================================================================
   أدوات مساعدة
   ===================================================================== */

/* debounce: بتخلي الدالة تشتغل بعد ما المستخدم يبطّل حركة لمدة معينة */
function debounce(fn, wait) {
  let timer;
  return function () {
    const args = arguments;
    const context = this;
    clearTimeout(timer);
    timer = setTimeout(function () {
      fn.apply(context, args);
    }, wait);
  };
}

/* =====================================================================
   التشغيل
   ===================================================================== */
function init() {
  applySavedCustomization(); // الألوان والخط المحفوظين
  initThemeToggle(); // 2
  initScrollSpy(); // 1
  initPortfolioTabs(); // 3
  initTestimonialsCarousel(); // 4
  initSettingsSidebar(); // 5
  initScrollToTop(); // 6
  initMobileMenu(); // إضافي للموبايل
  initContactForm(); // إضافي: نموذج التواصل
}

document.addEventListener("DOMContentLoaded", init);
