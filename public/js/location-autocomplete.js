function initLocationAutocomplete(inputId, latId, lngId) {
  const input = document.getElementById(inputId);
  const latInput = document.getElementById(latId);
  const lngInput = document.getElementById(lngId);

  if (!input) return;

  const suggestionsBox = document.createElement("div");
  suggestionsBox.classList.add("suggestions-box");
  input.parentNode.appendChild(suggestionsBox);

  input.addEventListener("input", async function () {
    const query = input.value;
    if (query.length < 3) return;

    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${query}`
    );
    const data = await res.json();

    suggestionsBox.innerHTML = "";

    data.forEach(place => {
      const div = document.createElement("div");
      div.innerText = place.display_name;

      div.addEventListener("click", () => {
        input.value = place.display_name;
        latInput.value = place.lat;
        lngInput.value = place.lon;
        suggestionsBox.innerHTML = "";
      });

      suggestionsBox.appendChild(div);
    });
  });
}

document.addEventListener("DOMContentLoaded", function () {
  initLocationAutocomplete("location", "lat", "lng");
});
