function initLocationAutocomplete(inputId, latId, lngId) {
  const input = document.getElementById(inputId);
  const latInput = document.getElementById(latId);
  const lngInput = document.getElementById(lngId);

  if (!input) return;

  const suggestionsBox = document.createElement("div");
  suggestionsBox.classList.add("suggestions-box");
  input.parentNode.appendChild(suggestionsBox);

  let timeout;

  input.addEventListener("input", function () {
    const query = input.value.trim();

    // clear previous timeout
    clearTimeout(timeout);

    // if less than 3 chars → clear suggestions
    if (query.length < 3) {
      suggestionsBox.innerHTML = "";
      return;
    }

    // debounce (wait 300ms before API call)
    timeout = setTimeout(async () => {
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${query}`
        );

        if (!res.ok) throw new Error("API error");

        const data = await res.json();

        suggestionsBox.innerHTML = "";

        data.forEach(place => {
          const div = document.createElement("div");
          div.innerText = place.display_name;

          div.addEventListener("click", () => {
            input.value = place.display_name;

            if (latInput && lngInput) {
              latInput.value = place.lat;
              lngInput.value = place.lon;
            }

            suggestionsBox.innerHTML = "";
          });

          suggestionsBox.appendChild(div);
        });

      } catch (err) {
        console.log(err);
        suggestionsBox.innerHTML = "<div>Error loading locations</div>";
      }
    }, 300);
  });
}

document.addEventListener("DOMContentLoaded", function () {
  initLocationAutocomplete("location", "lat", "lng");
});