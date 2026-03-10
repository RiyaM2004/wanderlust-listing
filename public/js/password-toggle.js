// Get elements
const passwordInput = document.getElementById("password");
const togglePassword = document.querySelector(".toggle-password");


// PASSWORD VALIDATION
if (passwordInput) {

  passwordInput.addEventListener("input", function () {

    const value = passwordInput.value;

    const isValid =
      value.length >= 6 &&
      /[A-Za-z]/.test(value) &&
      /\d/.test(value);

    if (isValid) {
      passwordInput.classList.remove("is-invalid");
      passwordInput.classList.add("is-valid");
    } else {
      passwordInput.classList.remove("is-valid");
      passwordInput.classList.add("is-invalid");
    }

  });

}


// EYE TOGGLE
if (togglePassword) {

  togglePassword.addEventListener("click", function () {

    if (passwordInput.type === "password") {
      passwordInput.type = "text";
      this.classList.replace("fa-eye", "fa-eye-slash");
    } else {
      passwordInput.type = "password";
      this.classList.replace("fa-eye-slash", "fa-eye");
    }

  });

}