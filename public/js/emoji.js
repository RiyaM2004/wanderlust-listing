document.addEventListener("DOMContentLoaded", function () {

  const emojiBtn = document.getElementById("emojiBtn");
  const pickerContainer = document.getElementById("emojiPickerContainer");
  const commentInput = document.getElementById("comment");

  if (!emojiBtn || !pickerContainer || !commentInput) return;

  let pickerVisible = false;

  const picker = new EmojiMart.Picker({
    onEmojiSelect: (emoji) => {
      commentInput.value += emoji.native;
    },
    theme: "light",
    searchPosition: "top"
  });

  pickerContainer.appendChild(picker);

  emojiBtn.addEventListener("click", () => {
    pickerVisible = !pickerVisible;
    pickerContainer.style.display = pickerVisible ? "block" : "none";
  });

  // Click outside close
  document.addEventListener("click", (e) => {
    if (!pickerContainer.contains(e.target) && !emojiBtn.contains(e.target)) {
      pickerContainer.style.display = "none";
      pickerVisible = false;
    }
  });

});