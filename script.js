// ===== STARFIELD =====
const canvas = document.getElementById('starfield');
const ctx = canvas.getContext('2d');
function resize() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
resize();
window.addEventListener('resize', resize);
const stars = [];
for (let i = 0; i < 150; i++) {
  stars.push({ x: Math.random() * canvas.width - canvas.width / 2, y: Math.random() * canvas.height - canvas.height / 2, z: Math.random() * canvas.width, o: Math.random() });
}
function animateStars() {
  ctx.fillStyle = 'rgba(3, 3, 10, 0.15)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const cx = canvas.width / 2, cy = canvas.height / 2;
  for (let i = 0; i < stars.length; i++) {
    const star = stars[i];
    star.z -= 0.8;
    if (star.z <= 0) { star.x = Math.random() * canvas.width - cx; star.y = Math.random() * canvas.height - cy; star.z = canvas.width; star.o = Math.random(); }
    const k = 128 / star.z;
    const px = star.x * k + cx, py = star.y * k + cy;
    if (px >= 0 && px < canvas.width && py >= 0 && py < canvas.height) {
      const size = (1 - star.z / canvas.width) * 2;
      const brightness = Math.min(255, Math.floor((1 - star.z / canvas.width) * 180));
      if (i % 8 === 0) ctx.fillStyle = `rgba(0, 240, 255, ${brightness / 400})`;
      else if (i % 11 === 0) ctx.fillStyle = `rgba(181, 55, 242, ${brightness / 400})`;
      else ctx.fillStyle = `rgba(${brightness}, ${brightness}, ${brightness}, 0.6)`;
      ctx.beginPath(); ctx.arc(px, py, size, 0, Math.PI * 2); ctx.fill();
      if (size > 0.8) {
        ctx.strokeStyle = `rgba(0, 240, 255, ${(brightness / 400) * 0.2})`;
        ctx.lineWidth = size / 3;
        ctx.beginPath(); ctx.moveTo(px, py);
        const angle = Math.atan2(py - cy, px - cx);
        ctx.lineTo(px - Math.cos(angle) * 15 * (1 - star.z / canvas.width), py - Math.sin(angle) * 15 * (1 - star.z / canvas.width));
        ctx.stroke();
      }
    }
  }
  requestAnimationFrame(animateStars);
}
animateStars();

// ===== EFEITO 3D NOS CARDS =====
document.querySelectorAll('.product-card').forEach(card => {
  const glow = card.querySelector('.mouse-glow');
  
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    // Rotação 3D suave
    const rotateX = ((y - centerY) / centerY) * -6;
    const rotateY = ((x - centerX) / centerX) * 6;
    
    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;
    
    // Brilho segue o mouse
    if (glow) {
      glow.style.left = x + 'px';
      glow.style.top = y + 'px';
    }
  });
  
  card.addEventListener('mouseleave', () => {
    card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale(1)';
  });
});

// ===== CARRINHO =====
let cart = [];
function addToCart(name, price) { cart.push({ name, price }); updateCartCount(); showNotification(`✓ ${name} adicionado!`); }
function removeFromCart(index) { cart.splice(index, 1); updateCartCount(); renderCart(); }
function updateCartCount() { document.getElementById('cartCount').textContent = cart.length; }
function openCart() { renderCart(); document.getElementById('cartModal').classList.add('active'); }
function closeCart() { document.getElementById('cartModal').classList.remove('active'); }
function renderCart() {
  const body = document.getElementById('cartBody');
  if (cart.length === 0) { body.innerHTML = '<div class="cart-empty">Seu carrinho está vazio.</div>'; return; }
  let html = '', total = 0;
  cart.forEach((item, index) => {
    total += item.price;
    html += `<div class="cart-item"><div><div class="cart-item-name">${item.name}</div><div class="cart-item-price">R$ ${item.price.toFixed(2)}/mês</div></div><button class="cart-remove" onclick="removeFromCart(${index})">✕</button></div>`;
  });
  html += `<div class="cart-total"><span>TOTAL:</span><span class="cart-total-value">R$ ${total.toFixed(2)}/mês</span></div><button class="checkout-btn" onclick="checkout()">💬 FINALIZAR NO DISCORD</button>`;
  body.innerHTML = html;
}
function checkout() {
  if (cart.length === 0) return;
  let message = '🛒 *NOVO PEDIDO - KILLER STORE*\n\n', total = 0;
  cart.forEach(item => { message += `• ${item.name} - R$ ${item.price.toFixed(2)}/mês\n`; total += item.price; });
  message += `\n💰 *TOTAL: R$ ${total.toFixed(2)}/mês*`;
  window.open('https://discord.gg/JJFfvUVMg', '_blank');
  navigator.clipboard.writeText(message).then(() => showNotification('✓ Pedido copiado!')).catch(() => alert(message));
}
function showNotification(text) {
  const notif = document.createElement('div');
  notif.textContent = text;
  notif.style.cssText = 'position:fixed;bottom:30px;right:30px;background:linear-gradient(135deg,#00f0ff,#0080ff);color:#000;padding:15px 25px;border-radius:8px;font-family:Rajdhani;font-weight:700;font-size:14px;text-transform:uppercase;letter-spacing:1px;box-shadow:0 0 30px rgba(0,240,255,0.6);z-index:3000;';
  document.body.appendChild(notif);
  setTimeout(() => { notif.style.opacity = '0'; notif.style.transition = 'opacity 0.3s'; setTimeout(() => notif.remove(), 300); }, 2000);
}

const observer = new IntersectionObserver((entries) => { entries.forEach(entry => { if (entry.isIntersecting) entry.target.classList.add('visible'); }); }, { threshold: 0.1 });
document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));

document.getElementById('cartModal').addEventListener('click', e => { if (e.target.id === 'cartModal') closeCart(); });
