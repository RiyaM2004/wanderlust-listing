const input = document.getElementById("searchInput");
const suggestionsBox = document.getElementById("suggestions");

if (input) {

    input.addEventListener("input", async () => {

        const query = input.value.trim();

        if (!query) {
            suggestionsBox.innerHTML = "";
            return;
        }

        const res = await fetch(`/listings/search/suggestions?q=${query}`);
        const data = await res.json();

        suggestionsBox.innerHTML = "";

        data.forEach(item => {
            const div = document.createElement("div");
            div.classList.add("suggestion-item");
            div.innerText = `${item.location}, ${item.country}`;

            div.addEventListener("click", () => {
                input.value = item.location;
                suggestionsBox.innerHTML = "";
            });

            suggestionsBox.appendChild(div);
        });

    });

}