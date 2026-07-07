function myNav() {
  let bar = document.querySelector(".bar");
  let nav = document.querySelector(".navigation");
  bar.onclick = () => {
    if (nav.style.left == "0%") {
      nav.style.left = "-100%";
      bar.src = "assets/images/others/menu.png";
      document.body.style.overflow = "";
    } else {
      nav.style.left = "0%";
      bar.src = "assets/images/others/x.png";
      document.body.style.overflow = "hidden";
    }
  };
  document.onclick = (event) => {
    if (
      !nav.contains(event.target) &&
      !bar.contains(event.target) &&
      nav.style.left == "0%"
    ) {
      nav.style.left = "-100%";
      bar.src = "assets/images/others/menu.png";
      document.body.style.overflow = "";
    }
  };
}
myNav();

document.addEventListener("contextmenu", function (e) {
  e.preventDefault();
});

document.addEventListener("keydown", function (e) {
  if (e.key === "F12") {
    e.preventDefault();
  }
  if (e.ctrlKey && e.shiftKey && (e.key === "I" || e.key === "J")) {
    e.preventDefault();
  }
  if (e.ctrlKey && e.key === "u") {
    e.preventDefault();
  }
  if (e.ctrlKey && e.key === "s") {
    e.preventDefault();
  }
});

// Mengambil data dari localStorage
let cart = JSON.parse(localStorage.getItem('laris_barokah_cart')) || [];

document.addEventListener('DOMContentLoaded', () => {
  updateCartUI();
});

function toggleCartPanel() {
  const panel = document.getElementById('cart-panel');
  panel.style.right = (panel.style.right === '0px') ? '-400px' : '0px';
}

function addToCart(productName, price) {
  const existingProduct = cart.find(item => item.name === productName);
  if (existingProduct) {
    existingProduct.quantity += 1;
  } else {
    cart.push({ name: productName, price: parseInt(price), quantity: 1 });
  }
  saveAndRefreshCart();
  document.getElementById('cart-panel').style.right = '0px';
}

function changeQuantity(productName, amount) {
  const product = cart.find(item => item.name === productName);
  if (!product) return;
  product.quantity += amount;
  if (product.quantity <= 0) {
    cart = cart.filter(item => item.name !== productName);
  }
  saveAndRefreshCart();
}

function saveAndRefreshCart() {
  localStorage.setItem('laris_barokah_cart', JSON.stringify(cart));
  updateCartUI();
}

function updateCartUI() {
  const container = document.getElementById('cart-items-container');
  const badge = document.getElementById('cart-badge');
  const totalText = document.getElementById('cart-total-price');
  if (!container || !badge || !totalText) return;

  let totalItems = 0;
  let totalBayar = 0;
  container.innerHTML = '';

  if (cart.length === 0) {
    container.innerHTML = '<p style="color:#555; text-align:center; margin-top:40px; font-size:14px;">Keranjang Anda kosong.</p>';
    badge.style.display = 'none';
    totalText.innerText = 'Rp 0';
    return;
  }

  cart.forEach(item => {
    totalItems += item.quantity;
    const subTotal = item.price * item.quantity;
    totalBayar += subTotal;

    container.innerHTML += `
      <div style="display:flex; flex-direction:column; border:1px solid #2d2d2d; padding:15px; border-radius:6px; margin-bottom:12px; gap:8px;">
        <div style="display:flex; justify-content:space-between;">
          <span style="color:#fff; font-size:14px; font-weight:500;">${item.name}</span>
          <span style="color:#fff; font-size:13px; font-weight:600;">Rp ${subTotal.toLocaleString('id-ID')}</span>
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <span style="color:#666; font-size:12px;">Rp ${item.price.toLocaleString('id-ID')}</span>
          <div style="display:flex; border:1px solid #444; border-radius:4px; overflow:hidden; background:#000;">
            <button onclick="changeQuantity('${item.name}', -1)" style="background:transparent; color:#fff; border:none; width:25px; height:24px; cursor:pointer;">-</button>
            <span style="color:#fff; font-size:13px; min-width:20px; text-align:center; padding-top:3px;">${item.quantity}</span>
            <button onclick="changeQuantity('${item.name}', 1)" style="background:transparent; color:#fff; border:none; width:25px; height:24px; cursor:pointer;">+</button>
          </div>
        </div>
      </div>`;
  });

  badge.innerText = totalItems;
  badge.style.display = 'flex';
  totalText.innerText = `Rp ${totalBayar.toLocaleString('id-ID')}`;
}

function checkoutWhatsApp() {
  if (cart.length === 0) return alert("Keranjang belanja kosong!");
  
  const customerName =
      document.getElementById('customer-name').value;

  const customerPhone =
      document.getElementById('customer-phone').value;

  const pickupDate =
      document.getElementById('pickup-date').value;

  const pickupTime =
      document.getElementById('pickup-time').value;

  if (
      !customerName ||
      !customerPhone ||
      !pickupDate ||
      !pickupTime
  ) {
      return alert(
          "Lengkapi nama, nomor HP, dan jadwal pengambilan terlebih dahulu!"
      );
  }

  const phoneNumber = "6285264578898"; // Ganti nomor WA tokomu
  const orderId = "PSN-" + Math.floor(1000 + Math.random() * 9000);
  
  let message = `*Format Pesanan - Laris Barokah*\n`;
  message += `Nama: ${customerName}\n`;
  message += `No. HP: ${customerPhone}\n`;
  message += `Tanggal Ambil: ${pickupDate}\n`;
  message += `Jam Ambil: ${pickupTime}\n`;
  message += `ID Pesanan: ${orderId}\n=============================\n\n`;
  
  let totalBayar = 0;
  let itemsSummary = [];

  cart.forEach((item, index) => {
    const subTotal = item.price * item.quantity;
    totalBayar += subTotal;
    message += `${index + 1}. *${item.name}* (${item.quantity}x) -> Rp ${subTotal.toLocaleString('id-ID')}\n`;
    itemsSummary.push(`${item.name} (${item.quantity}x)`);
  });

  message += `\n=============================\n*Total: Rp ${totalBayar.toLocaleString('id-ID')}*`;

  // === JEMBATAN OTOMATIS KE PANEL ADMIN ===
  let currentOrders = JSON.parse(localStorage.getItem('admin_orders_items')) || [];
  currentOrders.push({
    id: orderId,
    customer: customerName,
    phone: customerPhone,
    pickup: `${pickupDate} ${pickupTime}`,
    menu: itemsSummary.join(', '),
    amount: totalBayar,
    status: "Pending"
  });
  localStorage.setItem('admin_orders_items', JSON.stringify(currentOrders));

  // Bersihkan keranjang belanja
  cart = [];
  saveAndRefreshCart();
  toggleCartPanel();

  // Buka URL WhatsApp
  window.open(`https://api.whatsapp.com/send?phone=${phoneNumber}&text=${encodeURIComponent(message)}`, '_blank');
}

// Shortcut Rahasia: Tekan tombol 'A' dan 'L' secara bersamaan untuk masuk ke halaman Login Admin
let keysPressed = {};

document.addEventListener('keydown', (event) => {
   keysPressed[event.key.toLowerCase()] = true;

   if (keysPressed['a'] && keysPressed['l']) {
       window.location.href = 'login.html';
   }
});

document.addEventListener('keyup', (event) => {
   delete keysPressed[event.key.toLowerCase()];
});