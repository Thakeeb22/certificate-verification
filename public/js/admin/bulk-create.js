const token = localStorage.getItem("edulogAdminToken");


// Protect page
if (!token) {
  window.location.href = "/admin/login.html";
}


// Elements
const programmeInput =
  document.getElementById("programme");

const issueDateInput =
  document.getElementById("issueDate");

const participantsInput =
  document.getElementById("participants");

const participantCount =
  document.getElementById("participantCount");

const generateButton =
  document.getElementById("generateButton");

const successMessage =
  document.getElementById("successMessage");

const successText =
  document.getElementById("successText");

const errorMessage =
  document.getElementById("errorMessage");

const errorText =
  document.getElementById("errorText");

const emptyState =
  document.getElementById("emptyState");

const results =
  document.getElementById("results");


// Today's date
const today =
  new Date().toISOString().split("T")[0];

issueDateInput.value = today;


// Get participant names
function getParticipants() {

  return participantsInput.value
    .split("\n")
    .map(name => name.trim())
    .filter(name => name.length > 0);

}


// Update participant count
function updateCount() {

  const participants =
    getParticipants();

  participantCount.textContent =
    `${participants.length} participant${
      participants.length === 1 ? "" : "s"
    }`;

}


// Listen for typing
participantsInput.addEventListener(
  "input",
  updateCount
);


// Generate certificates
generateButton.addEventListener(
  "click",
  async () => {

    hideMessages();


    const participants =
      getParticipants();

    const programme =
      programmeInput.value.trim();

    const issueDate =
      issueDateInput.value;


    // Validation
    if (!programme) {

      showError(
        "Please enter the programme name."
      );

      return;
    }


    if (!issueDate) {

      showError(
        "Please select an issue date."
      );

      return;
    }


    if (participants.length === 0) {

      showError(
        "Please enter at least one participant."
      );

      return;
    }


    if (participants.length > 100) {

      showError(
        "You can create a maximum of 100 certificates at once."
      );

      return;
    }


    // Confirm
    const confirmed = confirm(
      `You are about to create ${participants.length} certificate${
        participants.length === 1 ? "" : "s"
      }.\n\nDo you want to continue?`
    );


    if (!confirmed) {
      return;
    }


    generateButton.disabled = true;

    generateButton.textContent =
      "Generating certificates...";


    try {

      const response = await fetch(
        `${API_URL}/api/certificates/bulk`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },

          body: JSON.stringify({
            participants,
            programme,
            issueDate
          })
        }
      );


      // Unauthorized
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
          "Failed to create certificates."
        );

      }


      // Display success
      successText.textContent =
        data.message;

      successMessage.classList.remove(
        "hidden"
      );


      // Display certificates
      renderResults(
        data.certificates
      );


      // Clear names
      participantsInput.value = "";

      updateCount();


      // Scroll results into view
      results.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });


    } catch (error) {

      console.error(error);

      showError(error.message);

    } finally {

      generateButton.disabled = false;

      generateButton.textContent =
        "Generate Certificates";

    }

  }
);


// Render results
function renderResults(certificates) {

  emptyState.classList.add(
    "hidden"
  );

  results.classList.remove(
    "hidden"
  );

  results.innerHTML = "";


  certificates.forEach(
    (certificate) => {

      const item =
        document.createElement("div");


      item.className =
        "p-5";


      item.innerHTML = `

        <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

          <div class="min-w-0">

            <p class="truncate font-semibold text-slate-900">
              ${escapeHtml(certificate.recipientName)}
            </p>

            <p class="mt-1 font-mono text-xs text-slate-500">
              ${escapeHtml(certificate.certificateId)}
            </p>

          </div>


          <div class="flex shrink-0 gap-2">

            <a
              href="/admin/certificate.html?id=${encodeURIComponent(certificate._id)}"
              class="rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700">

              View

            </a>


            <a
              href="${certificate.qrCode}"
              download
              class="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">

              QR

            </a>

          </div>

        </div>

      `;


      results.appendChild(item);

    }
  );

}


// Escape HTML
function escapeHtml(value) {

  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

}


// Show error
function showError(message) {

  errorText.textContent =
    message;

  errorMessage.classList.remove(
    "hidden"
  );

}


// Hide messages
function hideMessages() {

  successMessage.classList.add(
    "hidden"
  );

  errorMessage.classList.add(
    "hidden"
  );

}