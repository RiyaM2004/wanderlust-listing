document.addEventListener("DOMContentLoaded", () => {
  const heartBtns = document.querySelectorAll(".heart-btn");
  if (heartBtns.length === 0) return;

  const isLoggedIn = document.body.dataset.user === "true";

  function showPopup(message, type) {
    const popup = document.getElementById("popup-msg");

    popup.textContent = message;
    popup.className = `popup-msg show ${type}`;

    setTimeout(() => {
      popup.classList.remove("show");
    }, 2000);
  }

  document.querySelectorAll(".heart-btn").forEach(btn => {

    btn.addEventListener("click", async (e) => {
      e.preventDefault();
      e.stopPropagation();

      //LOGIN CHECK ADD THIS
      if (!isLoggedIn) {
        const overlay = document.getElementById("loginOverlay");
        overlay.classList.remove("hidden");
        return;
      }

      const icon = btn.querySelector(".heart-icon");
      const listingId = btn.dataset.id;

      if (btn.disabled) return;
      btn.disabled = true;

      try {
        const res = await fetch(`/wishlist/${listingId}`, {
          method: "POST",
          headers: {
            "Accept": "application/json" 
          }
        });

        if (!res.ok) {
          const text = await res.text();
          console.log(text); 
          throw new Error("Server error");
        }

        const contentType = res.headers.get("content-type");
        if (!contentType || !contentType.includes("application/json")) {
          throw new Error("Not JSON response");
        }

        const data = await res.json();

        // animation
        icon.classList.add("pump");
        setTimeout(() => icon.classList.remove("pump"), 300);

        //  toggle + popup
        if (data.status === "added") {
          icon.classList.add("active");
          showPopup("Added to wishlist ❤️", "success");

        } else if (data.status === "removed") {
          icon.classList.remove("active");
          showPopup("Removed from wishlist", "error");

          if (window.location.pathname.includes("wishlist")) {
            const card = btn.closest(".listing-card");
            if (card) {
              card.remove();
            }
          }
        }
      } catch (err) {
        console.log(err);
        showPopup("Something went wrong!", "error");
      }
      btn.disabled = false;
    });
  });
});