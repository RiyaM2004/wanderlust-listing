let lastScroll = 0;
const bottomNav = document.querySelector(".mobile-bottom-nav");

// ---------- scroll hide / show ----------
window.addEventListener("scroll", () => {

    let currentScroll = window.pageYOffset;
    let pageHeight = document.documentElement.scrollHeight;
    let windowHeight = window.innerHeight;

    if (currentScroll + windowHeight >= pageHeight - 10) {
        bottomNav.classList.remove("hide");
        return;
    }

    if (currentScroll > lastScroll) {
        bottomNav.classList.add("hide");
    } else {
        bottomNav.classList.remove("hide");
    }

    lastScroll = currentScroll;
});


// ---------- ACTIVE NAV (ONLY THIS LOGIC) ----------
window.addEventListener("pageshow", function (event) {

  // fix back cache
  if (event.persisted) {
    window.location.reload();
  }

  const path = window.location.pathname;

  document.querySelectorAll(".bottom-item").forEach(link => {
    const href = link.getAttribute("href");

    link.classList.remove("active");

    if (href !== "/" && path.startsWith(href)) {
      link.classList.add("active");
    }
  });
});

