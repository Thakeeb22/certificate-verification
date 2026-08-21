const loginForm = document.getElementById("loginForm");
const loginButton = document.getElementById("loginButton");
const loginError = document.getElementById("loginError");


loginForm.addEventListener("submit", async (event) => {

  event.preventDefault();


  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;


  loginError.classList.add("hidden");
  loginButton.disabled = true;
  loginButton.textContent = "Signing in...";


  try {

    const response = await fetch(`${API_URL}/api/admin/login`, {
      method: "POST",

      headers: {
        "Content-Type": "application/json"
      },

      body: JSON.stringify({
        email,
        password
      })
    });


    const data = await response.json();


    if (!response.ok || !data.success) {

      throw new Error(
        data.message || "Unable to login."
      );

    }


    // Store authentication information
    localStorage.setItem(
      "edulogAdminToken",
      data.token
    );


    localStorage.setItem(
      "edulogAdmin",
      JSON.stringify(data.admin)
    );


    // Redirect
    window.location.href = "/admin/dashboard.html";


  } catch (error) {

    loginError.textContent = error.message;
    loginError.classList.remove("hidden");

  } finally {

    loginButton.disabled = false;
    loginButton.textContent = "Sign In";

  }

});