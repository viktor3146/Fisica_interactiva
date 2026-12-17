// Initialize Lucide icons
lucide.createIcons();

// ---- Mobile menu toggle ----
const menuToggle = document.getElementById("menuToggle");
const mobileMenu = document.getElementById("mobileMenu");
let menuOpen = false;

function setMenuIcon(open) {
  // Lucide sustituye el <i> original por un <svg id="menuIcon">, así que lo buscamos por id
  const icon = document.getElementById("menuIcon");
  if (!icon) return;
  icon.setAttribute("data-lucide", open ? "x" : "menu");
  const classes = (icon.getAttribute("class") || "")
    .split(/\s+/)
    .filter((c) => c && !c.startsWith("lucide"));
  icon.setAttribute("class", classes.join(" "));
  lucide.createIcons();
}

menuToggle.addEventListener("click", () => {
  menuOpen = !menuOpen;
  mobileMenu.classList.toggle("open", menuOpen);
  menuToggle.setAttribute("aria-label", menuOpen ? "Cerrar menú" : "Abrir menú");
  setMenuIcon(menuOpen);
});

// Close mobile menu on link click
mobileMenu.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    menuOpen = false;
    mobileMenu.classList.remove("open");
    menuToggle.setAttribute("aria-label", "Abrir menú");
    setMenuIcon(false);
  });
});

// ---- Scroll fade-in ----
const fadeEls = document.querySelectorAll(".fade-up");
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        // Stagger siblings slightly
        setTimeout(() => {
          entry.target.classList.add("visible");
        }, i * 60);
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.1, rootMargin: "0px 0px -40px 0px" },
);

fadeEls.forEach((el) => observer.observe(el));

// ---- Active nav on scroll ----
const sections = document.querySelectorAll("section[id]");
const navLinks = document.querySelectorAll(".nav-link");

function updateActiveNav() {
  // La primera sección visible es #temas (la portada arranca en las tarjetas)
  let current = "temas";
  sections.forEach((section) => {
    const top = section.offsetTop - 100;
    if (scrollY >= top) {
      current = section.getAttribute("id");
    }
  });

  navLinks.forEach((link) => {
    link.classList.remove("active");
    if (link.getAttribute("href") === "#" + current) {
      link.classList.add("active");
    }
  });
}

window.addEventListener("scroll", updateActiveNav);
updateActiveNav();

// ---- Theme toggle (claro / oscuro) ----
const themeToggle = document.getElementById("themeToggle");
const root = document.documentElement;

function syncThemeButton() {
  if (!themeToggle) return;
  const dark = root.classList.contains("dark");
  const label = dark ? "Cambiar a tema claro" : "Cambiar a tema oscuro";
  themeToggle.setAttribute("aria-label", label);
  themeToggle.setAttribute("title", label);
  themeToggle.setAttribute("aria-pressed", String(dark));
}

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const dark = root.classList.toggle("dark");
    try {
      localStorage.setItem("fisicalab-theme", dark ? "dark" : "light");
    } catch (e) {}
    syncThemeButton();

    // Transición breve solo al hacer clic (no al cargar la página)
    root.classList.add("theme-anim");
    window.setTimeout(() => root.classList.remove("theme-anim"), 300);
  });
  syncThemeButton();
}

// ---- Toast ----
function showToast(msg) {
  const toast = document.getElementById("toast");
  const toastMsg = document.getElementById("toastMsg");
  toastMsg.textContent = msg;
  toast.classList.add("show");
  setTimeout(() => {
    toast.classList.remove("show");
  }, 2500);
}

// ---- Contact form ----
document.getElementById("contactForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const message = document.getElementById("message").value.trim();

  if (!name || !email || !message) {
    showToast("Por favor completa todos los campos requeridos");
    return;
  }

  // Simple email validation
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showToast("Ingresa un correo electrónico válido");
    return;
  }

  showToast("¡Mensaje enviado! Gracias, " + name);
  e.target.reset();
});
