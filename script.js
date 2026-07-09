const services = [
  { id: 1, name: "Dry Cleaning",           price: 200 },
  { id: 2, name: "Wash & Fold",            price: 100 },
  { id: 3, name: "Ironing",                price: 30  },
  { id: 4, name: "Stain Removal",          price: 500 },
  { id: 5, name: "Leather & Suede Cleaning", price: 999 },
  { id: 6, name: "Wedding Dress Cleaning", price: 2800 },
];

let cart = [];

function makeRupeeString(number) {
  return "₹" + number.toFixed(2);
}

const serviceListEl = document.getElementById('serviceList');
const cartBodyEl = document.getElementById('cartBody');
const cartTableEl = document.getElementById('cartTable');
const cartEmptyEl = document.getElementById('cartEmpty');
const totalAmountEl = document.getElementById('totalAmount');

function renderServices() {
  let htmlString = "";
  
  for (let i = 0; i < services.length; i++) {
    const s = services[i];
    
    let inCart = false;
    for (let j = 0; j < cart.length; j++) {
      if (cart[j] === s.id) {
        inCart = true;
      }
    }

    let buttonText = "Add Item";
    let buttonClass = "item-btn";
    
    if (inCart === true) {
      buttonText = "Remove Item";
      buttonClass = "item-btn added";
    }

    htmlString = htmlString + '<div class="service-row">';
    htmlString = htmlString +   '<div class="service-info">';
    htmlString = htmlString +     '<div>';
    htmlString = htmlString +       '<div class="service-name">' + s.name + '</div>';
    htmlString = htmlString +       '<div class="service-price mono">' + makeRupeeString(s.price) + '</div>';
    htmlString = htmlString +     '</div>';
    htmlString = htmlString +   '</div>';
    htmlString = htmlString +   '<button class="' + buttonClass + '" data-id="' + s.id + '">';
    htmlString = htmlString +     buttonText;
    htmlString = htmlString +   '</button>';
    htmlString = htmlString + '</div>';
  }
  
  serviceListEl.innerHTML = htmlString;
}

function renderCart() {
  if (cart.length === 0) {
    cartTableEl.style.display = 'none';
    cartEmptyEl.style.display = 'block';
    totalAmountEl.textContent = makeRupeeString(0);
  } else {
    cartTableEl.style.display = 'table';
    cartEmptyEl.style.display = 'none';
    
    let cartHtmlString = "";
    let totalAmount = 0;

    for (let i = 0; i < cart.length; i++) {
      const cartItemId = cart[i];
      let currentService = null;
      
      for (let k = 0; k < services.length; k++) {
        if (services[k].id === cartItemId) {
          currentService = services[k];
        }
      }

      totalAmount = totalAmount + currentService.price;

      const rowNumber = i + 1;
      cartHtmlString = cartHtmlString + '<tr>';
      cartHtmlString = cartHtmlString +   '<td class="no">' + rowNumber + '</td>';
      cartHtmlString = cartHtmlString +   '<td>' + currentService.name;
      cartHtmlString = cartHtmlString +   '<td class="price mono">' + makeRupeeString(currentService.price) + '</td>';
      cartHtmlString = cartHtmlString + '</tr>';
    }
    
    cartBodyEl.innerHTML = cartHtmlString;
    totalAmountEl.textContent = makeRupeeString(totalAmount);
  }
}

function toggleItem(id) {
  const idAsNumber = Number(id);
  let foundIndex = -1;
  
  for (let i = 0; i < cart.length; i++) {
    if (cart[i] === idAsNumber) {
      foundIndex = i;
    }
  }
  
  if (foundIndex === -1) {
    cart.push(idAsNumber);
  } else {
    cart.splice(foundIndex, 1);
  }
  
  renderServices();
  renderCart();
}

serviceListEl.addEventListener('click', function(e) {
  const btn = e.target.closest('.item-btn');
  if (btn !== null) {
    toggleItem(btn.getAttribute('data-id'));
  }
});

cartBodyEl.addEventListener('click', function(e) {
  const btn = e.target.closest('.remove-x');
  if (btn !== null) {
    toggleItem(btn.getAttribute('data-id'));
  }
});

renderServices();
renderCart();

const heroBtn = document.getElementById('heroBookBtn');
if (heroBtn !== null) {
  heroBtn.addEventListener('click', function() {
    document.getElementById('booking').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}

const bookBtn = document.getElementById('bookNowBtn');
const formError = document.getElementById('formError');
const thankYou = document.getElementById('thankYou');

bookBtn.addEventListener('click', function() {
  const fullName = document.getElementById('fullName').value.trim();
  const email = document.getElementById('emailId').value.trim();
  const phone = document.getElementById('phoneNumber').value.trim();

  formError.classList.remove('show');
  thankYou.classList.remove('show');

  if (cart.length === 0 || fullName === "" || email === "" || phone === "") {
    formError.classList.add('show');
    return;
  }

  bookBtn.disabled = true;
  bookBtn.textContent = "Processing...";

  setTimeout(function() {
    bookBtn.disabled = false;
    bookBtn.textContent = "Book now";
    
    thankYou.classList.add('show');
    
    cart = [];
    renderServices();
    renderCart();
    
    document.getElementById('fullName').value = "";
    document.getElementById('emailId').value = "";
    document.getElementById('phoneNumber').value = "";
  }, 1000); 
});


