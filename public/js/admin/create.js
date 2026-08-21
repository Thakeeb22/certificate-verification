const token = localStorage.getItem("edulogAdminToken");


// Protect page
if (!token) {
  window.location.href = "/admin/login.html";
}


const form =
  document.getElementById("certificateForm");

const submitButton =
  document.getElementById("submitButton");

const successMessage =
  document.getElementById("successMessage");

const successText =
  document.getElementById("successText");

const errorMessage =
  document.getElementById("errorMessage");

const errorText =
  document.getElementById("errorText");


// Set today's date
const issueDate =
  document.getElementById("issueDate");

const today =
  new Date().toISOString().split("T")[0];

issueDate.value = today;


// Submit
form.addEventListener("submit", async (event) => {

  event.preventDefault();


  // Hide previous messages
  successMessage.classList.add("hidden");
  errorMessage.classList.add("hidden");


  const recipientName =
    document
      .getElementById("recipientName")
      .value
      .trim();


  const programme =
    document
      .getElementById("programme")
      .value
      .trim();


  const selectedDate =
    issueDate.value;


  if (!recipientName || !programme) {

    showError(
      "Recipient name and programme are required."
    );

    return;
  }


  submitButton.disabled = true;

  submitButton.textContent =
    "Creating certificate...";


  try {

    const response = await fetch(
      `${API_URL}/api/certificates`,
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },

        body: JSON.stringify({
          recipientName,
          programme,
          issueDate: selectedDate || undefined
        })
      }
    );


    if (response.status === 401) {

      localStorage.removeItem(
        "edulogAdminToken"
      );

      localStorage.removeItem(
        "edulogAdmin"
      );

      window.location.href =
        "/admin/login.html";

      return;
    }


    const data =
      await response.json();


    if (!response.ok || !data.success) {

      throw new Error(
        data.message ||
        "Failed to create certificate."
      );

    }


    // Success
    successText.innerHTML = `
      Certificate
      <strong>${data.certificate.certificateId}</strong>
      has been created for
      <strong>${data.certificate.recipientName}</strong>.
    `;

    successMessage.classList.remove(
      "hidden"
    );


    // Reset recipient name
    document.getElementById(
      "recipientName"
    ).value = "";


    // Keep programme and today's date
    issueDate.value = today;


    // Scroll to success
    successMessage.scrollIntoView({
      behavior: "smooth",
      block: "center"
    });


    // Ask whether to view
    setTimeout(() => {

      const viewCertificate =
        confirm(
          "Certificate created successfully.\n\nWould you like to view the certificate details?"
        );


      if (viewCertificate) {

        window.location.href =
          `/admin/certificate.html?id=${data.certificate._id}`;

      }

    }, 300);


  } catch (error) {

    console.error(
      "Create certificate error:",
      error
    );

    showError(error.message);

  } finally {

    submitButton.disabled = false;

    submitButton.textContent =
      "Create Certificate";

  }

});


// Show error
function showError(message) {

  errorText.textContent = message;

  errorMessage.classList.remove(
    "hidden"
  );

  errorMessage.scrollIntoView({
    behavior: "smooth",
    block: "center"
  });

}