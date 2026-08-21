const token = localStorage.getItem("edulogAdminToken");
const adminData = JSON.parse(
  localStorage.getItem("edulogAdmin") || "null"
);


// Protect dashboard
if (!token) {
  window.location.href = "/admin/login.html";
}


// Elements
const adminName = document.getElementById("adminName");
const adminEmail = document.getElementById("adminEmail");

const totalCertificates =
  document.getElementById("totalCertificates");

const validCertificates =
  document.getElementById("validCertificates");

const revokedCertificates =
  document.getElementById("revokedCertificates");

const certificateTable =
  document.getElementById("certificateTable");

const tableLoading =
  document.getElementById("tableLoading");

const emptyState =
  document.getElementById("emptyState");

const logoutButton =
  document.getElementById("logoutButton");

const searchInput =
  document.getElementById("searchInput");


// Display admin
if (adminData) {

  adminName.textContent =
    adminData.name || "Admin";

  adminEmail.textContent =
    adminData.email || "";

}


// Logout
logoutButton.addEventListener("click", () => {

  localStorage.removeItem("edulogAdminToken");
  localStorage.removeItem("edulogAdmin");

  window.location.href = "/admin/login.html";

});


// Load certificates
async function loadCertificates() {

  tableLoading.classList.remove("hidden");
  emptyState.classList.add("hidden");

  certificateTable.innerHTML = "";


  try {

    const response = await fetch(
      `${API_URL}/api/certificates`,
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
        "Failed to load certificates."
      );

    }


    updateStatistics(data.certificates);

    renderCertificates(data.certificates);


  } catch (error) {

    console.error(error);

    certificateTable.innerHTML = `
      <tr>
        <td colspan="5" class="px-6 py-10 text-center text-sm text-red-500">
          ${error.message}
        </td>
      </tr>
    `;

  } finally {

    tableLoading.classList.add("hidden");

  }

}


// Statistics
function updateStatistics(certificates) {

  const total = certificates.length;

  const valid = certificates.filter(
    certificate =>
      certificate.status === "valid"
  ).length;

  const revoked = certificates.filter(
    certificate =>
      certificate.status === "revoked"
  ).length;


  totalCertificates.textContent = total;
  validCertificates.textContent = valid;
  revokedCertificates.textContent = revoked;

}


// Render table
function renderCertificates(certificates) {

  certificateTable.innerHTML = "";


  if (!certificates.length) {

    emptyState.classList.remove("hidden");

    return;
  }


  certificates.forEach(certificate => {

    const row = document.createElement("tr");

    row.className =
      "hover:bg-slate-50";


    const statusClass =
      certificate.status === "valid"
        ? "bg-green-100 text-green-700"
        : "bg-red-100 text-red-700";


    row.innerHTML = `

      <td class="whitespace-nowrap px-6 py-4 font-mono text-xs font-semibold text-slate-700">
        ${certificate.certificateId}
      </td>

      <td class="whitespace-nowrap px-6 py-4 font-medium text-slate-900">
        ${certificate.recipientName}
      </td>

      <td class="px-6 py-4 text-slate-600">
        ${certificate.programme}
      </td>

      <td class="px-6 py-4">

        <span
          class="inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusClass}">

          ${certificate.status}

        </span>

      </td>

      <td class="px-6 py-4">

        <button
          class="text-sm font-semibold text-blue-600 hover:text-blue-800"
          onclick="viewCertificate('${certificate._id}')">

          View

        </button>

      </td>

    `;


    certificateTable.appendChild(row);

  });

}


// View certificate
function viewCertificate(id) {

  window.location.href =
    `/admin/certificate.html?id=${id}`;

}


// Search
searchInput.addEventListener(
  "input",
  async () => {

    const query =
      searchInput.value.trim();


    if (!query) {

      loadCertificates();

      return;
    }


    try {

      const response = await fetch(
        `${API_URL}/api/certificates/search?q=${encodeURIComponent(query)}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );


      const data = await response.json();


      if (!response.ok || !data.success) {
        throw new Error(
          data.message ||
          "Search failed."
        );
      }


      renderCertificates(data.certificates);

    } catch (error) {

      console.error(error);

    }

  }
);
document
  .getElementById("bulkCreateButton")
  .addEventListener("click", () => {

    window.location.href =
      "/admin/bulk-create.html";

  });
document
  .getElementById("createCertificateButton")
  .addEventListener("click", () => {

    window.location.href =
      "/admin/create.html";

  });


// Initial load
loadCertificates();