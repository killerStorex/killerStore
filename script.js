// ===== STARFIELD INTERATIVO =====
const canvas = document.getElementById('starfield');
const ctx = canvas.getContext('2d');
let mouseX = window.innerWidth / 2;
let mouseY = window.innerHeight / 2;

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resize();
window.addEventListener('resize', resize);
window.addEventListener('mousemove', (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
});

const stars = [];
for (let i = 0; i < 150; i++) {
  stars.push({
    x: Math.random() * canvas.width - canvas.width / 2,
    y: Math.random() * canvas.height - canvas.height / 2,
    z: Math.random() * canvas.width
  });
}

function animateStars() {
  ctx.fillStyle = 'rgba(3, 3, 10, 0.2)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Leve parallax seguindo o mouse
  const offsetX = (mouseX - canvas.width / 2) * 0.04;
  const offsetY = (mouseY - canvas.height / 2) * 0.04;
  const cx = canvas.width / 2 - offsetX;
  const cy = canvas.height / 2 - offsetY;

  for (let i = 0; i < stars.length; i++) {
    const star = stars[i];
    star.z -= 0.85;
    if (star.z <= 0) {
      star.x = Math.random() * canvas.width - canvas.width / 2;
      star.y = Math.random() * canvas.height - canvas.height / 2;
      star.z = canvas.width;
    }
    const k = 128 / star.z;
    const px = star.x * k + cx;
    const py = star.y * k + cy;

    if (px >= 0 && px < canvas.width && py >= 0 && py < canvas.height) {
      const size = (1 - star.z / canvas.width) * 2.1;
      const brightness = Math.min(255, Math.floor((1 - star.z / canvas.width) * 190));
      if (i % 7 === 0) ctx.fillStyle = `rgba(0, 240, 255, ${brightness / 360})`;
      else if (i % 11 === 0) ctx.fillStyle = `rgba(181, 55, 242, ${brightness / 360})`;
      else ctx.fillStyle = `rgba(${brightness}, ${brightness}, ${brightness}, 0.6)`;

      ctx.beginPath();
      ctx.arc(px, py, size, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  requestAnimationFrame(animateStars);
}
animateStars();

// ===== TEXTO ROTATIVO NO TOPO =====
const phrases = [
  'KILLER_STORE // SISTEMA ONLINE',
  'BOTS EXCLUSIVOS // DISCORD API',
  'SITES FUTURISTAS // ALTA PERFORMANCE',
  'SUPORTE 24/7 // ENTREGA RÁPIDA'
];
let phraseIdx = 0;
const typingEl = document.getElementById('typingText');
if (typingEl) {
  setInterval(() => {
    phraseIdx = (phraseIdx + 1) % phrases.length;
    typingEl.style.opacity = '0';
    setTimeout(() => {
      typingEl.textContent = phrases[phraseIdx];
      typingEl.style.opacity = '1';
    }, 250);
  }, 3500);
}

// ===== BRILHO DO MOUSE NOS CARDS =====
document.querySelectorAll('.product-card').forEach(card => {
  const glow = card.querySelector('.mouse-glow');
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    if (glow) {
      glow.style.left = (e.clientX - rect.left) + 'px';
      glow.style.top = (e.clientY - rect.top) + 'px';
    }
  });
});

// ===== MENU MOBILE =====
function toggleMobileMenu() {
  document.getElementById('navLinks').classList.toggle('active');
}
function closeMobileMenu() {
  document.getElementById('navLinks').classList.remove('active');
}

// ===== FILTRO DE PRODUTOS =====
function filterProducts(category, btn) {
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');

  document.querySelectorAll('#productsGrid .product-card').forEach(card => {
    if (category === 'all' || card.dataset.category === category) {
      card.classList.remove('hidden');
    } else {
      card.classList.add('hidden');
    }
  });
}

// ===== CARRINHO =====
let cart = JSON.parse(localStorage.getItem('killerStoreCart')) || [];

function saveCart() {
  localStorage.setItem('killerStoreCart', JSON.stringify(cart));
  updateCartCount();
}

function updateCartCount() {
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  document.getElementById('cartCount').textContent = totalItems;
}

function addToCart(name, price, btnEl) {
  const existing = cart.find(item => item.name === name);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ name, price, qty: 1 });
  }
  saveCart();
  showNotification(`✓ ${name} adicionado ao carrinho!`);

  if (btnEl) {
    const original = btnEl.innerText;
    btnEl.innerText = '✓ Adicionado';
    btnEl.style.background = '#00ff88';
    setTimeout(() => {
      btnEl.innerText = original;
      btnEl.style.background = '';
    }, 900);
  }
}

function changeQty(index, delta) {
  cart[index].qty += delta;
  if (cart[index].qty <= 0) cart.splice(index, 1);
  saveCart();
  renderCart();
}

function removeFromCart(index) {
  cart.splice(index, 1);
  saveCart();
  renderCart();
}

function openCart() {
  renderCart();
  document.getElementById('cartModal').classList.add('active');
}

function closeCart() {
  document.getElementById('cartModal').classList.remove('active');
}

function renderCart() {
  const body = document.getElementById('cartBody');
  if (cart.length === 0) {
    body.innerHTML = '<div class="cart-empty">Seu carrinho está vazio.<br><small>Escolha um plano na loja para começar.</small></div>';
    return;
  }

  let html = '';
  let total = 0;

  cart.forEach((item, index) => {
    const subtotal = item.price * item.qty;
    total += subtotal;
    html += `
      <div class="cart-item">
        <div class="cart-item-info">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-price">R$ ${subtotal.toFixed(2).replace('.', ',')}</div>
        </div>
        <div class="qty-controls">
          <button class="qty-btn" onclick="changeQty(${index}, -1)">-</button>
          <span>${item.qty}</span>
          <button class="qty-btn" onclick="changeQty(${index}, 1)">+</button>
          <button class="cart-remove" onclick="removeFromCart(${index})" title="Remover">✕</button>
        </div>
      </div>`;
  });

  html += `
    <div class="cart-total">
      <span>TOTAL:</span>
      <span class="cart-total-value">R$ ${total.toFixed(2).replace('.', ',')}</span>
    </div>
    <div class="checkout-hint">
      💡 Ao finalizar, seu código de pedido será gerado e copiado automaticamente para você colar no ticket do Discord.
    </div>
    <button class="checkout-btn" onclick="checkout()">💬 Finalizar Pedido no Discord</button>
  `;
  body.innerHTML = html;
}

function checkout() {
  if (cart.length === 0) return;

  const id = 'KLL-' + Math.random().toString(36).substring(2, 8).toUpperCase();
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const list = cart
    .map(item => `▪️ ${item.qty}x ${item.name} — R$ ${(item.price * item.qty).toFixed(2).replace('.', ',')}`)
    .join('\n');

  const msg = `🛒 **NOVO PEDIDO - KILLER STORE**\n🆔 **ID:** \`${id}\`\n\n📦 **Itens:**\n${list}\n\n💰 **Total:** R$ ${total.toFixed(2).replace('.', ',')}\n\n*Aguardo instruções de pagamento!*`;

  navigator.clipboard.writeText(msg)
    .then(() => {
      showNotification(`✅ Pedido ${id} copiado! Cole no Discord.`);
      setTimeout(() => window.open('https://discord.gg/JJFfvUVMg', '_blank'), 800);
    })
    .catch(() => {
      alert(`Pedido ${id} gerado! Copie a mensagem abaixo e cole no Discord:\n\n${msg}`);
      window.open('https://discord.gg/JJFfvUVMg', '_blank');
    });
}

function showNotification(text) {
  const existing = document.querySelector('.ks-toast');
  if (existing) existing.remove();

  const notif = document.createElement('div');
  notif.className = 'ks-toast';
  notif.textContent = text;
  notif.style.cssText = 'position:fixed;bottom:26px;right:26px;background:linear-gradient(135deg,#00f0ff,#0080ff);color:#000;padding:14px 22px;border-radius:8px;font-family:Rajdhani,sans-serif;font-weight:800;font-size:14px;text-transform:uppercase;letter-spacing:1px;box-shadow:0 0 25px rgba(0,240,255,0.6);z-index:3000;transition:opacity 0.3s ease;';
  document.body.appendChild(notif);

  setTimeout(() => {
    notif.style.opacity = '0';
    setTimeout(() => notif.remove(), 300);
  }, 2400);
}

// ===== ANIMAÇÃO AO ROLAR =====
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) entry.target.classList.add('visible');
  });
}, { threshold: 0.1 });

document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));
document.getElementById('cartModal').addEventListener('click', e => {
  if (e.target.id === 'cartModal') closeCart();
});

updateCartCount();
