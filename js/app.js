const products = [
  {id:1,name:"Playera Estilo MX",category:"Playeras",price:299,desc:"Algodón · Diseño urbano",kind:"tee",mark:"ESTILO MX"},
  {id:2,name:"Playera México",category:"Playeras",price:299,desc:"Edición orgullo mexicano",kind:"tee light",mark:"MÉXICO"},
  {id:3,name:"Playera Skull",category:"Playeras",price:299,desc:"Gráfico de colección",kind:"tee",mark:"SKULL"},
  {id:4,name:"Sudadera Crown",category:"Sudaderas",price:599,desc:"Comodidad y actitud",kind:"hoodie-art",mark:"ESTILO MX"},
  {id:5,name:"Sudadera Classic",category:"Sudaderas",price:599,desc:"Estilo para todos los días",kind:"hoodie-art light",mark:"MX"},
  {id:6,name:"Gorra Estilo MX",category:"Gorras",price:349,desc:"Ajustable · Bordado frontal",kind:"cap-art",mark:"ESTILO MX"}
];
const money = n => n.toLocaleString("es-MX",{style:"currency",currency:"MXN"});
let cart = JSON.parse(localStorage.getItem("estiloMxCart") || "[]");
const grid = document.getElementById("productGrid");
function renderProducts(filter="Todos"){
  grid.innerHTML = products.filter(p=>filter==="Todos"||p.category===filter).map(p=>`
    <article class="product-card">
      <div class="product-art ${p.kind}"><span class="product-mark">${p.mark.replace("MX","<b>MX</b>")}</span></div>
      <div class="product-info"><h3>${p.name}</h3><span class="price">${money(p.price)}</span></div>
      <p class="form-note">${p.desc}</p>
      <button class="add-btn" data-add="${p.id}">AGREGAR AL CARRITO +</button>
    </article>`).join("");
}
function saveCart(){localStorage.setItem("estiloMxCart",JSON.stringify(cart));renderCart();updateCount();}
function updateCount(){document.getElementById("cartCount").textContent=cart.reduce((a,b)=>a+b.qty,0);}
function renderCart(){
 const box=document.getElementById("cartItems");
 if(!cart.length){box.innerHTML='<p class="empty-cart">Tu carrito está vacío. Explora el catálogo y encuentra tu próximo estilo.</p>';}
 else {box.innerHTML=cart.map(item=>{const p=products.find(x=>x.id===item.id);return `<div class="cart-row"><strong>${p.name}<br><small>${money(p.price)} c/u</small></strong><div class="qty-controls"><button data-minus="${p.id}" aria-label="Quitar una unidad de ${p.name}">−</button><span>${item.qty}</span><button data-plus="${p.id}" aria-label="Agregar una unidad de ${p.name}">+</button></div><strong class="line-total">${money(p.price*item.qty)}</strong><button class="remove" data-remove="${p.id}" aria-label="Eliminar ${p.name}">✕</button></div>`}).join("");}
 const total=cart.reduce((s,i)=>s+products.find(p=>p.id===i.id).price*i.qty,0);
 document.getElementById("subtotal").textContent=money(total);document.getElementById("total").textContent=money(total);
}
grid.addEventListener("click",e=>{const id=Number(e.target.dataset.add);if(!id)return;const found=cart.find(x=>x.id===id);found?found.qty++:cart.push({id,qty:1});saveCart();e.target.textContent="¡AGREGADO!";setTimeout(()=>e.target.textContent="AGREGAR AL CARRITO +",900);});
document.getElementById("cartItems").addEventListener("click",e=>{
 const id=Number(e.target.dataset.plus||e.target.dataset.minus||e.target.dataset.remove);if(!id)return;
 const item=cart.find(x=>x.id===id);if(e.target.dataset.plus)item.qty++;if(e.target.dataset.minus)item.qty--;if(e.target.dataset.remove||item.qty<=0)cart=cart.filter(x=>x.id!==id);saveCart();
});
document.querySelectorAll(".filter").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll(".filter").forEach(x=>x.classList.remove("active"));b.classList.add("active");renderProducts(b.dataset.filter);}));
document.getElementById("goCart").addEventListener("click",()=>document.getElementById("carrito").scrollIntoView());
document.getElementById("continueShopping").addEventListener("click",()=>document.getElementById("catalogo").scrollIntoView());
document.getElementById("checkout").addEventListener("click",()=>{
 if(!cart.length){alert("Agrega al menos un producto antes de solicitar tu pedido.");return;}
 const lines=cart.map(i=>{const p=products.find(x=>x.id===i.id);return `${i.qty} x ${p.name} - ${money(p.price*i.qty)}`});
 const total=cart.reduce((s,i)=>s+products.find(p=>p.id===i.id).price*i.qty,0);
 const message=encodeURIComponent("Hola, quiero solicitar este pedido de ESTILO MX:\n"+lines.join("\n")+"\nTotal estimado: "+money(total));
 const number=window.ESTILO_CONFIG?.whatsappNumber;
 if(number)window.open(`https://wa.me/${number}?text=${message}`,"_blank");
 else alert("Para activar WhatsApp, agrega el número de la marca en js/config.js. Tu carrito está guardado.");
});
document.getElementById("designFile").addEventListener("change",e=>{document.getElementById("fileName").textContent=e.target.files[0]?.name||"Selecciona una imagen de referencia";});
document.getElementById("customForm").addEventListener("submit",async e=>{
 e.preventDefault();const form=e.currentTarget;const data=Object.fromEntries(new FormData(form).entries());data.fecha=new Date().toLocaleString("es-MX");
 const url=window.ESTILO_CONFIG?.googleSheetsUrl;const message=document.getElementById("customMessage");
 if(url){
   try{await fetch(url,{method:"POST",mode:"no-cors",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});message.textContent="Solicitud enviada. Revisa tu hoja de Google Sheets para confirmar el registro.";form.reset();document.getElementById("fileName").textContent="Selecciona una imagen de referencia";}
   catch(err){message.textContent="No se pudo enviar. Verifica la conexión de Google Sheets e inténtalo de nuevo.";}
 }else{message.textContent="Formulario validado. Para guardar solicitudes en Google Sheets, configura la URL en js/config.js.";alert("La solicitud está validada. Falta configurar la conexión de Google Sheets para registrar los datos.");}
});
document.getElementById("menuToggle").addEventListener("click",()=>{const nav=document.getElementById("mainNav");const open=nav.classList.toggle("open");document.getElementById("menuToggle").setAttribute("aria-expanded",String(open));});
document.querySelectorAll("#mainNav a").forEach(a=>a.addEventListener("click",()=>{document.getElementById("mainNav").classList.remove("open");document.getElementById("menuToggle").setAttribute("aria-expanded","false");}));
renderProducts();renderCart();updateCount();
