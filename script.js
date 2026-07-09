/* =========================================================
   FreshFold — booking script
   Rebuilt after mentor feedback:
     1. Real EmailJS integration on "Book now" (was a fake
        setTimeout before)
     2. Manual for-loops swapped for array methods like
        .find(), .some(), .map() and .reduce() — cleaner and
        easier to read once you get used to them
   ========================================================= */

/* ---------- EmailJS setup ----------
   Steps I followed from the EmailJS docs (emailjs.com/docs):
   1. Created a free account on emailjs.com
   2. Added an Email Service (Gmail) -> got a SERVICE_ID
   3. Made an Email Template with {{to_name}}, {{to_email}},
      {{order_summary}} and {{total_amount}} variables ->
      got a TEMPLATE_ID
   4. Grabbed my Public Key from Account > General
   Full walkthrough is in README.md so anyone can set up
   their own keys without touching this file.
*/
const EMAILJS_PUBLIC_KEY = "ICf9591T6xjU4z06b";
const EMAILJS_SERVICE_ID = "service_wtlz5g8";
const EMAILJS_TEMPLATE_ID = "template_5r1xe8d";

// emailjs is loaded from the <script> tag in index.html
emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });

/* ---------- Data ---------- */
const services = [
  { id: 1, name: "Dry Cleaning", price: 200 },
  { id: 2, name: "Wash & Fold", price: 100 },
  { id: 3, name: "Ironing", price: 30 },
  { id: 4, name: "Stain Removal", price: 500 },
  { id: 5, name: "Leather & Suede Cleaning", price: 999 },
  { id: 6, name: "Wedding Dress Cleaning", price: 2800 },
];

// cart just stores the ids of the services the user picked
let cart = [];

/* ---------- Small helpers ---------- */

// turns 200 into "₹200.00"
function formatRupees(amount) {
  return `₹${amount.toFixed(2)}`;
}

// looks up a full service object from just its id
function getServiceById(id) {
  return services.find((service) => service.id === id);
}

/* ---------- Element references ---------- */
const serviceListEl = document.getElementById("serviceList");
const cartBodyEl = document.getElementById("cartBody");
const cartTableEl = document.getElementById("cartTable");
const cartEmptyEl = document.getElementById("cartEmpty");
const totalAmountEl = document.getElementById("totalAmount");

/* ---------- Rendering ---------- */

// draws the list of services with Add/Remove buttons
function renderServices() {
  serviceListEl.innerHTML = services
    .map((service) => {
      const inCart = cart.includes(service.id);
      const buttonLabel = inCart ? "Remove Item" : "Add Item";
      const buttonClass = inCart ? "item-btn added" : "item-btn";

      return `
        <div class="service-row">
          <div class="service-info">
            <div>
              <div class="service-name">${service.name}</div>
              <div class="service-price mono">${formatRupees(service.price)}</div>
            </div>
          </div>
          <button class="${buttonClass}" data-id="${service.id}">${buttonLabel}</button>
        </div>
      `;
    })
    .join("");
}

// draws the cart table + running total
function renderCart() {
  const hasItems = cart.length > 0;

  cartTableEl.style.display = hasItems ? "table" : "none";
  cartEmptyEl.style.display = hasItems ? "none" : "block";

  if (!hasItems) {
    totalAmountEl.textContent = formatRupees(0);
    return;
  }

  cartBodyEl.innerHTML = cart
    .map((id, index) => {
      const service = getServiceById(id);
      return `
        <tr>
          <td class="no">${index + 1}</td>
          <td>${service.name}</td>
          <td class="price mono">${formatRupees(service.price)}</td>
        </tr>
      `;
    })
    .join("");

  const total = cart.reduce((sum, id) => sum + getServiceById(id).price, 0);
  totalAmountEl.textContent = formatRupees(total);
}

/* ---------- Cart logic ---------- */

// adds the service if it isn't in the cart yet, removes it if it is
function toggleItem(id) {
  const idAsNumber = Number(id);
  const alreadyInCart = cart.includes(idAsNumber);

  cart = alreadyInCart
    ? cart.filter((itemId) => itemId !== idAsNumber)
    : [...cart, idAsNumber];

  renderServices();
  renderCart();
}

// event delegation so we don't need a listener per button
serviceListEl.addEventListener("click", (e) => {
  const btn = e.target.closest(".item-btn");
  if (btn) toggleItem(btn.dataset.id);
});

/* ---------- Smooth scroll from hero button ---------- */
document.getElementById("heroBookBtn")?.addEventListener("click", () => {
  document.getElementById("booking").scrollIntoView({ behavior: "smooth", block: "start" });
});

/* ---------- Booking form + EmailJS ---------- */
const bookBtn = document.getElementById("bookNowBtn");
const formError = document.getElementById("formError");
const emailError = document.getElementById("emailError");
const thankYou = document.getElementById("thankYou");

const fullNameInput = document.getElementById("fullName");
const emailInput = document.getElementById("emailId");
const phoneInput = document.getElementById("phoneNumber");

// builds a plain-text list of the items for the email body,
// e.g. "Dry Cleaning (₹200.00), Ironing (₹30.00)"
function buildOrderSummary() {
  return cart
    .map((id) => {
      const service = getServiceById(id);
      return `${service.name} (${formatRupees(service.price)})`;
    })
    .join(", ");
}

function getCartTotal() {
  return cart.reduce((sum, id) => sum + getServiceById(id).price, 0);
}

bookBtn.addEventListener("click", () => {
  const fullName = fullNameInput.value.trim();
  const email = emailInput.value.trim();
  const phone = phoneInput.value.trim();

  formError.classList.remove("show");
  emailError.classList.remove("show");
  thankYou.classList.remove("show");

  const formIsIncomplete = [fullName, email, phone].some((value) => value === "");

  if (cart.length === 0 || formIsIncomplete) {
    formError.classList.add("show");
    return;
  }

  bookBtn.disabled = true;
  bookBtn.textContent = "Sending confirmation...";

  // These keys have to match the {{variable}} names in the
  // EmailJS template — see README.md for the template setup.
  const templateParams = {
    to_name: fullName,
    to_email: email,
    phone_number: phone,
    order_summary: buildOrderSummary(),
    total_amount: formatRupees(getCartTotal()),
  };

  emailjs
    .send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, templateParams)
    .then(() => {
      thankYou.classList.add("show");

      cart = [];
      renderServices();
      renderCart();

      fullNameInput.value = "";
      emailInput.value = "";
      phoneInput.value = "";
    })
    .catch((err) => {
      // If EmailJS fails (bad keys, offline, etc.) let the user know
      // instead of silently pretending it worked.
      console.error("EmailJS send failed:", err);
      emailError.classList.add("show");
    })
    .finally(() => {
      bookBtn.disabled = false;
      bookBtn.textContent = "Book now";
    });
});

/* ---------- First paint ---------- */
renderServices();
renderCart();