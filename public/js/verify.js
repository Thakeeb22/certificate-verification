const loading = document.getElementById("loading");
const result = document.getElementById("result");

const statusHeader = document.getElementById("statusHeader");
const statusIcon = document.getElementById("statusIcon");
const statusTitle = document.getElementById("statusTitle");
const statusMessage = document.getElementById("statusMessage");

const certificateInfo = document.getElementById("certificateInfo");

const recipientName = document.getElementById("recipientName");
const programme = document.getElementById("programme");
const certificateId = document.getElementById("certificateId");
const issueDate = document.getElementById("issueDate");


// Get certificate ID from URL
const pathParts = window.location.pathname.split("/");

const id = pathParts[pathParts.length - 1];


// Format date
const formatDate = (date) => {
  return new Date(date).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });
};


// Show result
const showResult = (data) => {

  loading.classList.add("hidden");
  result.classList.remove("hidden");


  // VALID
  if (data.status === "valid") {

    statusHeader.className =
      "bg-green-50 px-6 py-8 text-center";

    statusIcon.className =
      "mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-3xl text-green-600";

    statusIcon.textContent = "✓";

    statusTitle.className =
      "mt-4 text-2xl font-bold text-green-700";

    statusTitle.textContent =
      "Certificate Valid";

    statusMessage.className =
      "mt-2 text-sm text-green-600";

    statusMessage.textContent =
      "This certificate has been successfully verified.";

  }


  // REVOKED
  else if (data.status === "revoked") {

    statusHeader.className =
      "bg-amber-50 px-6 py-8 text-center";

    statusIcon.className =
      "mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 text-3xl text-amber-600";

    statusIcon.textContent = "!";

    statusTitle.className =
      "mt-4 text-2xl font-bold text-amber-700";

    statusTitle.textContent =
      "Certificate Revoked";

    statusMessage.className =
      "mt-2 text-sm text-amber-600";

    statusMessage.textContent =
      "This certificate is no longer valid.";

  }


  // INVALID
  else {

    statusHeader.className =
      "bg-red-50 px-6 py-8 text-center";

    statusIcon.className =
      "mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-3xl text-red-600";

    statusIcon.textContent = "×";

    statusTitle.className =
      "mt-4 text-2xl font-bold text-red-700";

    statusTitle.textContent =
      "Certificate Invalid";

    statusMessage.className =
      "mt-2 text-sm text-red-600";

    statusMessage.textContent =
      "This certificate could not be verified.";
  }


  // Display certificate information
  if (data.certificate) {

    certificateInfo.classList.remove("hidden");

    recipientName.textContent =
      data.certificate.recipientName;

    programme.textContent =
      data.certificate.programme;

    certificateId.textContent =
      data.certificate.certificateId;

    issueDate.textContent =
      formatDate(data.certificate.issueDate);

  }
};


// Verify certificate
const verifyCertificate = async () => {

  try {

    if (!id) {
      showResult({
        status: "invalid",
        message: "No certificate ID provided."
      });

      return;
    }


    const response = await fetch(
  `${API_URL}/api/certificates/verify/${encodeURIComponent(id)}`
);


    const data = await response.json();


    showResult(data);

  } catch (error) {

    console.error(error);

    showResult({
      status: "invalid",
      message: "Unable to connect to the verification server."
    });

  }

};


verifyCertificate();