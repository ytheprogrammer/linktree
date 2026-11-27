const app=document.querySelector("#admin-app");
const API="/api/catalog";
let token="";
let products=[];
let editingId=null;
const esc=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const safeUrl=value=>{try{const u=new URL(value);return ["http:","https:"].includes(u.protocol)?u.href:""}catch{return ""}};
async function api(body){const response=await fetch(API,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(body)});const data=await response.json().catch(()=>({error:"Resposta inválida do servidor"}));if(!response.ok)throw new Error(data.error||"Não foi possível concluir a ação.");return data;}
function showLogin(message=""){
 app.innerHTML=`<section class="login-card"><div class="admin-logo">L</div><span class="kicker">LINKA • ADMIN</span><h1>Acesso restrito</h1><p>Entre com a senha administrativa para gerenciar os achadinhos do Para Casa.</p><form id="login-form"><label for="admin-password">Senha secreta</label><input id="admin-password" type="password" autocomplete="current-password" required placeholder="Digite sua senha"><button class="btn primary" type="submit">Entrar no painel <span>→</span></button><p id="login-message" class="message" role="status">${esc(message)}</p></form><a class="back-link" href="/?p=paracasa">← Ver página pública</a></section>`;
 document.querySelector("#login-form").addEventListener("submit",async event=>{event.preventDefault();const password=document.querySelector("#admin-password").value;const msg=document.querySelector("#login-message");msg.textContent="Validando…";try{const result=await api({action:"login",password});token=result.token;document.querySelector("#admin-password").value="";await loadCatalog();renderDashboard();}catch(error){msg.textContent=error.message;}});
}
async function loadCatalog(){const response=await fetch(API,{cache:"no-store"});if(!response.ok)throw new Error("Não foi possível carregar os produtos.");const data=await response.json();products=Array.isArray(data.products)?data.products:[];}
function renderDashboard(){
 app.innerHTML=`<section class="dashboard"><header class="dash-header"><div class="dash-brand"><div class="admin-logo">L</div><div><h1>Para Casa • Produtos</h1><p>Administre os achadinhos da página @paracasa.ach</p></div></div><div class="dash-actions"><a class="btn secondary" href="/?p=paracasa" target="_blank">Ver vitrine ↗</a><button id="logout" class="btn secondary" type="button">Sair</button></div></header><div class="admin-notice">Cadastre os produtos individualmente. O link de afiliado será usado no botão “Ver produto” da página pública. A senha é validada no servidor do Netlify.</div><div class="dash-grid"><section class="panel"><h2 id="form-title">Adicionar produto</h2><p class="sub">Preencha os dados do achadinho.</p><form id="product-form"><div class="form-grid"><div class="field-full"><label for="product-name">Nome do produto *</label><input id="product-name" name="name" required maxlength="120" placeholder="Ex.: Organizador de cozinha"></div><div><label for="product-price">Preço</label><input id="product-price" name="price" maxlength="40" placeholder="R$ 39,90"></div><div><label for="product-category">Categoria</label><input id="product-category" name="category" maxlength="50" placeholder="Organização"></div><div class="field-full"><label for="product-description">Descrição curta</label><textarea id="product-description" name="description" maxlength="240" placeholder="Por que vale a pena?"></textarea></div><div class="field-full"><label for="product-image">URL da imagem</label><input id="product-image" name="image" type="url" placeholder="https://..."></div><div class="field-full"><label for="product-link">Link de afiliado *</label><input id="product-link" name="affiliateUrl" type="url" required placeholder="https://..."></div></div><div class="form-actions"><button id="cancel-edit" class="btn secondary" type="button" hidden>Cancelar</button><button class="btn primary" type="submit">Salvar produto</button></div><p id="save-status" class="status" role="status"></p></form></section><section class="panel"><h2>Produtos cadastrados <span id="product-count"></span></h2><p class="sub">Edite, remova ou confira os itens da sua vitrine.</p><div id="product-list" class="product-list"></div></section></div></section>`;
 document.querySelector("#logout").addEventListener("click",()=>{token="";products=[];showLogin();});
 document.querySelector("#product-form").addEventListener("submit",saveProduct);
 document.querySelector("#cancel-edit").addEventListener("click",resetForm);
 renderProducts();
}
function renderProducts(){
 document.querySelector("#product-count").textContent=`(${products.length})`;
 const list=document.querySelector("#product-list");
 if(!products.length){list.innerHTML='<div class="empty-list">Ainda não há produtos. Cadastre o primeiro no formulário.</div>';return;}
 list.innerHTML=products.map(p=>`<article class="product-row">${safeUrl(p.image)?`<img class="product-thumb" src="${esc(safeUrl(p.image))}" alt="">`:'<div class="product-thumb placeholder">✧</div>'}<div class="product-row-info"><strong>${esc(p.name)}</strong><small>${esc(p.price||p.category||"Sem preço informado")}</small></div><div class="row-actions"><button class="btn secondary" data-edit="${esc(p.id)}" type="button">Editar</button><button class="btn danger" data-delete="${esc(p.id)}" type="button">Excluir</button></div></article>`).join("");
 list.querySelectorAll("[data-edit]").forEach(button=>button.addEventListener("click",()=>editProduct(button.dataset.edit)));
 list.querySelectorAll("[data-delete]").forEach(button=>button.addEventListener("click",()=>deleteProduct(button.dataset.delete)));
}
function saveProduct(event){
 event.preventDefault();const form=event.currentTarget;const values=Object.fromEntries(new FormData(form).entries());const name=values.name.trim();const affiliateUrl=safeUrl(values.affiliateUrl);const image=values.image.trim()?safeUrl(values.image):"";
 if(!name||!affiliateUrl){document.querySelector("#save-status").textContent="Informe nome e link de afiliado válido (http/https).";return;}
 if(values.image.trim()&&!image){document.querySelector("#save-status").textContent="A imagem precisa ser uma URL http ou https válida.";return;}
 const id=editingId||name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,60)+"-"+Date.now().toString(36);
 const product={id,name,price:values.price.trim(),category:values.category.trim(),description:values.description.trim(),image,affiliateUrl};
 if(editingId)products=products.map(p=>p.id===editingId?product:p);else products.push(product);
 persistProducts();
}
async function persistProducts(){
 const status=document.querySelector("#save-status");status.textContent="Salvando com segurança…";
 try{await api({action:"save",token,products});status.textContent="Produto salvo! A vitrine pública já pode mostrar a atualização.";renderProducts();resetForm(false);}
 catch(error){status.textContent=error.message;}
}
function editProduct(id){
 const product=products.find(p=>p.id===id);if(!product)return;editingId=id;
 const form=document.querySelector("#product-form");for(const key of ["name","price","category","description","image","affiliateUrl"])form.elements[key].value=product[key]||"";
 document.querySelector("#form-title").textContent="Editar produto";document.querySelector("#cancel-edit").hidden=false;document.querySelector("#save-status").textContent="Editando produto.";
 document.querySelector("#product-name").focus();
}
function resetForm(clearStatus=true){editingId=null;document.querySelector("#product-form").reset();document.querySelector("#form-title").textContent="Adicionar produto";document.querySelector("#cancel-edit").hidden=true;if(clearStatus)document.querySelector("#save-status").textContent="";}
async function deleteProduct(id){const product=products.find(p=>p.id===id);if(!product||!confirm(`Excluir “${product.name}” da vitrine?`))return;products=products.filter(p=>p.id!==id);await persistProducts();}
showLogin();
