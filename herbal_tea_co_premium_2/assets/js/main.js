// main.js - client-side cart using localStorage
const STORE_KEY = "htc_cart_v1";
function getCart(){ return JSON.parse(localStorage.getItem(STORE_KEY) || "[]"); }
function saveCart(cart){ localStorage.setItem(STORE_KEY, JSON.stringify(cart)); updateCartCount(); }
function addToCart(product){ let cart = getCart(); const existing = cart.find(i=>i.id===product.id); if(existing){ existing.qty += 1; } else { cart.push({...product, qty:1}); } saveCart(cart); alert(`${product.name} added to cart`); }
function removeFromCart(id){ let cart = getCart().filter(i=>i.id !== id); saveCart(cart); renderCartPage(); }
function updateQty(id, qty){ let cart = getCart(); const it = cart.find(i=>i.id===id); if(it){ it.qty = qty; if(it.qty<1) it.qty=1; } saveCart(cart); renderCartPage(); }
function clearCart(){ localStorage.removeItem(STORE_KEY); updateCartCount(); renderCartPage(); }
function updateCartCount(){ let count = getCart().reduce((s,i)=>s+i.qty,0); const el = document.querySelectorAll(".cart-count"); el.forEach(x=>x.textContent = count); }

// Render cart page if present
function renderCartPage(){
  const tableBody = document.getElementById("cart-body");
  const subtotalEl = document.getElementById("cart-subtotal");
  if(!tableBody) return;
  const cart = getCart();
  tableBody.innerHTML = "";
  let subtotal = 0;
  cart.forEach(item=>{
    const tr = document.createElement("tr");
    const total = item.price * item.qty;
    subtotal += total;
    tr.innerHTML = `
      <td>${item.name}</td>
      <td>₹${item.price}</td>
      <td><input class="qty" type="number" value="${item.qty}" min="1" data-id="${item.id}"></td>
      <td>₹${total}</td>
      <td><button data-remove="${item.id}">Remove</button></td>
    `;
    tableBody.appendChild(tr);
  });
  subtotalEl.textContent = "₹" + subtotal;
  // bind qty inputs and remove buttons
  tableBody.querySelectorAll("input.qty").forEach(inp=>{
    inp.addEventListener("change", e=>{ updateQty(parseInt(e.target.dataset.id), parseInt(e.target.value)); });
  });
  tableBody.querySelectorAll("button[data-remove]").forEach(b=>{
    b.addEventListener("click", e=>{ removeFromCart(parseInt(b.dataset.remove)); });
  });
}

// attach add-to-cart buttons
function bindAddButtons(){
  document.querySelectorAll("[data-add-to-cart]").forEach(btn=>{
    btn.addEventListener("click", e=>{
      const p = JSON.parse(btn.dataset.product);
      addToCart(p);
    });
  });
}

// On checkout simulation: gather cart and show "order placed"
function mockCheckout(form){
  const cart = getCart();
  if(cart.length===0){ alert("Your cart is empty."); return false; }
  // simple validation
  const name = form.querySelector("[name=name]").value.trim();
  const address = form.querySelector("[name=address]").value.trim();
  if(!name || !address){ alert("Please enter name and address."); return false; }
  // simulate order success
  const order = { id: "HTC"+Date.now(), name, address, items: cart, total: cart.reduce((s,i)=>s+i.qty*i.price,0) };
  // store order in session (not persistent)
  sessionStorage.setItem("last_order", JSON.stringify(order));
  clearCart();
  window.location.href = "order-confirmation.html";
  return false;
}

document.addEventListener("DOMContentLoaded", ()=>{
  updateCartCount();
  bindAddButtons();
  renderCartPage();
  // bind checkout form
  const checkoutForm = document.getElementById("checkout-form");
  if(checkoutForm){
    checkoutForm.addEventListener("submit", function(e){ e.preventDefault(); mockCheckout(this); });
  }
});