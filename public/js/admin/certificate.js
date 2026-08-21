const token = localStorage.getItem("edulogAdminToken");


// Protect page
if (!token) {
  window.location.href = "/admin/login.html";
}


// Get certificate ID from URL
const params = new URLSearchParams(window.location.search);

const certificateMongoId = params.get("id");


const loading = document.getElementById("loading");
const errorState = document.getElementById("errorState");
const errorMessage = document.getElementById("errorMessage");
const certificateContent =
  document.getElementById("certificateContent");


// If no ID
if (!certificateMongoId) {

  showError("No certificate ID was provided.");

} else {

  loadCertificate();

}


// Load certificate
async function loadCertificate() {

  try {

    const response = await fetch(
      `${API_URL}/api/certificates/admin/${encodeURIComponent(certificateMongoId)}`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );


    if (response.status === 401) {

      localStorage.removeItem("edulogAdminToken");
      localStorage.removeItem("edulogAdmin");

      window.location.href = "/admin/login.html";

      return;
    }


    const data = await response.json();


    if (!response.ok || !data.success) {

      throw new Error(
        data.message ||
        "Unable to load certificate."
      );

    }


    displayCertificate(data.certificate);


  } catch (error) {

    console.error(error);

    showError(error.message);

  }

}


// Display certificate
function displayCertificate(certificate) {

  loading.classList.add("hidden");

  certificateContent.classList.remove("hidden");


  document.getElementById(
    "pageCertificateId"
  ).textContent = certificate.certificateId;


  document.getElementById(
    "recipientName"
  ).textContent = certificate.recipientName;


  document.getElementById(
    "programme"
  ).textContent = certificate.programme;


  document.getElementById(
    "certificateId"
  ).textContent = certificate.certificateId;


  document.getElementById(
    "issueDate"
  ).textContent = formatDate(
    certificate.issueDate
  );


  // Status
  const statusBadge =
    document.getElementById("statusBadge");


  statusBadge.textContent =
    certificate.status.toUpperCase();


  if (certificate.status === "valid") {

    statusBadge.className =
      "inline-flex w-fit rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700";

  } else {

    statusBadge.className =
      "inline-flex w-fit rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700";

  }


  // Verification URL
  const verificationUrl =
    `${window.location.origin}/verify/${certificate.certificateId}`;


  const verificationInput =
    document.getElementById("verificationUrl");


  verificationInput.value =
    verificationUrl;


  // QR code
  const qrPath =
    `${API_URL}/qrcodes/${certificate.certificateId}.png`;


  document.getElementById("qrCode").src =
    qrPath;


  document.getElementById("downloadQr").href =
    qrPath;


  // Revoke button
  const revokeButton =
    document.getElementById("revokeButton");


  if (certificate.status === "revoked") {

    revokeButton.disabled = true;

    revokeButton.textContent =
      "Certificate Revoked";

    revokeButton.className =
      "rounded-lg bg-slate-300 px-5 py-3 text-sm font-semibold text-slate-500 cursor-not-allowed";

  } else {

    revokeButton.addEventListener(
      "click",
      () => revokeCertificate(certificate._id)
    );

  }


  // Delete
  document.getElementById(
    "deleteButton"
  ).addEventListener(
    "click",
    () => deleteCertificate(certificate._id)
  );

}


// Format date
function formatDate(date) {

  return new Date(date).toLocaleDateString(
    "en-NG",
    {
      year: "numeric",
      month: "long",
      day: "numeric"
    }
  );

}


// Show error
function showError(message) {

  loading.classList.add("hidden");

  certificateContent.classList.add("hidden");

  errorState.classList.remove("hidden");

  errorMessage.textContent = message;

}


// Copy URL
document.getElementById(
  "copyUrlButton"
).addEventListener(
  "click",
  async () => {

    const input =
      document.getElementById("verificationUrl");

    try {

      await navigator.clipboard.writeText(
        input.value
      );

      const button =
        document.getElementById("copyUrlButton");

      button.textContent = "Copied!";

      setTimeout(() => {
        button.textContent = "Copy";
      }, 2000);

    } catch (error) {

      console.error(error);

    }

  }
);


// Revoke
async function revokeCertificate(id) {

  const confirmed = confirm(
    "Are you sure you want to revoke this certificate? This action will make the certificate invalid for verification."
  );


  if (!confirmed) {
    return;
  }


  try {

    const response = await fetch(
      `${API_URL}/api/certificates/admin/${id}/revoke`,
      {
        method: "PATCH",

        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );


    const data = await response.json();


    if (!response.ok || !data.success) {

      throw new Error(
        data.message ||
        "Failed to revoke certificate."
      );

    }


    alert(
      "Certificate revoked successfully."
    );


    window.location.reload();


  } catch (error) {

    alert(error.message);

  }

}


// Delete
async function deleteCertificate(id) {

  const confirmed = confirm(
    "Are you sure you want to permanently delete this certificate and its QR code?"
  );


  if (!confirmed) {
    return;
  }


  try {

    const response = await fetch(
      `${API_URL}/api/certificates/admin/${id}`,
      {
        method: "DELETE",

        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );


    const data = await response.json();


    if (!response.ok || !data.success) {

      throw new Error(
        data.message ||
        "Failed to delete certificate."
      );

    }


    alert(
      "Certificate deleted successfully."
    );


    window.location.href =
      "/admin/dashboard.html";


  } catch (error) {

    alert(error.message);

  }

}