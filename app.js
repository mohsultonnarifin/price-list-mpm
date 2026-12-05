const $=id=>document.getElementById(id);
let allProducts=[], filtered=[], cart=new Map(), page=1;
const PAGE_SIZE=12;
const money=n=>new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0}).format(Number(n)||0);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function normalize(p){return {nama:String(p.nama??p['NAMA BARANG']??'').trim(),type:String(p.type??p.TYPE??'').trim(),merk:String(p.merk??p.MERK??'').trim(),harga:Number(String(p.harga??p.HARGA??0).replace(/[^\d.-]/g,''))||0};}
function parseCSV(text){const rows=[];let row=[],v='',q=false;for(let i=0;i<text.length;i++){const c=text[i],n=text[i+1];if(c==='"'&&q&&n==='"'){v+='"';i++;}else if(c==='"')q=!q;else if(c===','&&!q){row.push(v);v='';}else if((c==='\n'||c==='\r')&&!q){if(c==='\r'&&n==='\n')i++;row.push(v);if(row.some(x=>x.trim()))rows.push(row);row=[];v='';}else v+=c;}row.push(v);if(row.some(x=>x.trim()))rows.push(row);const headers=(rows.shift()||[]).map(x=>x.trim().toUpperCase());return rows.map(r=>{const o={};headers.forEach((h,i)=>o[h]=r[i]??'');return normalize(o);}).filter(p=>p.nama||p.type||p.merk);}
async function loadData(){try{const url=window.MPM_CONFIG?.SHEET_CSV_URL;if(url){const res=await fetch(url,{cache:'no-store'});if(!res.ok)throw Error('Spreadsheet tidak dapat dibaca');allProducts=parseCSV(await res.text());$('dataStatus').textContent='Terhubung ke spreadsheet';}else{const res=await fetch('products.json');if(!res.ok)throw Error();allProducts=(await res.json()).map(normalize);$('dataStatus').textContent='Data awal Excel';}}catch(e){$('dataStatus').textContent='Gagal memuat data';$('productList').innerHTML='<div class="empty-results"><b>Data belum dapat dimuat</b>Periksa koneksi atau URL Google Sheets di config.js.</div>';return;}$('heroTotal').textContent=allProducts.length.toLocaleString('id-ID');filterProducts();}
function filterProducts(){const n=$('qName').value.trim().toLowerCase(),t=$('qType').value.trim().toLowerCase(),m=$('qBrand').value.trim().toLowerCase();filtered=allProducts.filter(p=>(!n||p.nama.toLowerCase().includes(n))&&(!t||p.type.toLowerCase().includes(t))&&(!m||p.merk.toLowerCase().includes(m)));const sort=$('sortBy').value;filtered.sort((a,b)=>sort==='price-asc'?a.harga-b.harga:sort==='price-desc'?b.harga-a.harga:a.nama.localeCompare(b.nama,'id'));page=1;renderProducts();}
function renderProducts(){const total=filtered.length,pages=Math.max(1,Math.ceil(total/PAGE_SIZE));page=Math.min(page,pages);$('resultCount').textContent=`Menampilkan ${total?((page-1)*PAGE_SIZE+1).toLocaleString('id-ID'):0}–${Math.min(page*PAGE_SIZE,total).toLocaleString('id-ID')} dari ${total.toLocaleString('id-ID')} produk`;const slice=filtered.slice((page-1)*PAGE_SIZE,page*PAGE_SIZE);$('productList').innerHTML=slice.length?slice.map((p,i)=>{const key=productKey(p);return `<article class="product-card"><div><div class="product-name">${esc(p.nama||'Barang tanpa nama')}</div><div class="product-meta"><span class="meta-tag">TYPE <b>${esc(p.type||'-')}</b></span><span class="meta-tag">MERK <b>${esc(p.merk||'-')}</b></span></div></div><div class="product-action"><div class="price">${money(p.harga)}</div><button class="add-btn" data-add="${encodeURIComponent(key)}">＋ Keranjang</button></div></article>`;}).join(''):'<div class="empty-results"><b>Produk tidak ditemukan</b>Coba ubah kata kunci pencarian Anda.</div>';$('pageInfo').textContent=`Halaman ${page} dari ${pages}`;$('prevPage').disabled=page<=1;$('nextPage').disabled=page>=pages;}
function productKey(p){return [p.nama,p.type,p.merk,p.harga].join('|');}
function addProduct(key){const p=allProducts.find(x=>productKey(x)===key);if(!p)return;const k=productKey(p);if(cart.has(k))cart.get(k).qty++;else cart.set(k,{...p,qty:1});renderCart();toast('Barang ditambahkan ke keranjang');}
function renderCart(){const items=[...cart.values()],count=items.reduce((s,x)=>s+x.qty,0),total=items.reduce((s,x)=>s+x.qty*x.harga,0);$('cartCount').textContent=count;$('mobileCount').textContent=count;$('cartTotal').textContent=money(total);$('makePdf').disabled=!items.length;$('clearCart').disabled=!items.length;$('cartItems').innerHTML=items.length?items.map(p=>{const k=encodeURIComponent(productKey(p));return `<div class="cart-item"><div class="cart-item-top"><div class="cart-item-name">${esc(p.nama)}</div><button class="remove-item" data-remove="${k}" title="Hapus">×</button></div><div class="cart-item-sub">${esc(p.type)} · ${esc(p.merk)} · ${money(p.harga)} <span style="color:#b45309;font-weight:700"> (belum termasuk Diskon Toko)</span></div><div class="cart-item-bottom"><div class="qty-control"><button data-qty="${k}" data-delta="-1">−</button><span>${p.qty}</span><button data-qty="${k}" data-delta="1">+</button></div><span class="line-total">${money(p.qty*p.harga)}</span></div></div>`;}).join(''):'<div class="empty-cart"><div class="empty-icon">🛒</div><b>Keranjang masih kosong</b><p>Tekan tombol “+ Keranjang” pada produk untuk mulai membuat pesanan.</p></div>';}
function toast(s){$('toast').textContent=s;$('toast').classList.add('show');clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>$('toast').classList.remove('show'),1800);}
async function makePDF(){
  const items=[...cart.values()];
  if(!items.length)return;
  const toko=$('orderFrom').value.trim();
  const memo=$('orderMemo').value.trim();
  if(!toko){$('orderFrom').focus();toast('Isi nama toko terlebih dahulu');return;}
  if(!window.jspdf?.jsPDF){toast('Library PDF belum termuat. Periksa koneksi internet.');return;}

  const now=new Date();
  const date=now.toLocaleDateString('id-ID',{day:'2-digit',month:'long',year:'numeric'});
  const total=items.reduce((s,x)=>s+x.qty*x.harga,0);
  const doc=new window.jspdf.jsPDF({orientation:'landscape',unit:'mm',format:'a4'});
  doc.setFont('helvetica','bold');doc.setFontSize(20);doc.setTextColor(220,29,43);
  doc.text('MPM PARTS',14,16);
  doc.setTextColor(32,36,58);doc.setFontSize(14);
  doc.text('FORMULIR PESANAN BARANG',14,25);
  doc.setFont('helvetica','normal');doc.setFontSize(9);doc.setTextColor(90);
  doc.text(`Tanggal: ${date}`,280,15,{align:'right'});
  doc.text(`Order dari : ${toko}`,14,33);
  doc.text(`Memo : ${memo||'-'}`,14,39,{maxWidth:260});
  doc.setFont('helvetica','bold');doc.setTextColor(180,83,9);
  doc.text('Catatan: Harga belum termasuk Diskon Toko.',14,47);
  const body=items.map((p,i)=>[
    String(i+1),p.nama,p.type||'-',p.merk||'-',money(p.harga),String(p.qty),money(p.qty*p.harga)
  ]);
  doc.autoTable({
    startY:54,
    head:[['No','Nama Barang','Type','Merk','Harga Satuan','Qty','Jumlah']],
    body,
    theme:'grid',
    styles:{font:'helvetica',fontSize:8,cellPadding:2.5},
    headStyles:{fillColor:[23,26,46],textColor:255},
    columnStyles:{0:{cellWidth:10},4:{halign:'right'},5:{halign:'right'},6:{halign:'right'}}
  });
  const y=(doc.lastAutoTable?.finalY||60)+10;
  doc.setFont('helvetica','bold');doc.setFontSize(12);doc.setTextColor(32,36,58);
  doc.text(`TOTAL PESANAN: ${money(total)}`,280,y,{align:'right'});
  doc.setFont('helvetica','normal');doc.setFontSize(8);doc.setTextColor(110);
  doc.text('MPM Parts · Price List',14,200);
  const filename=`Pesanan-MPM-${toko.replace(/[^a-z0-9]+/gi,'-')}-${now.toISOString().slice(0,10)}.pdf`;
  const blob=doc.output('blob');
  const file=new File([blob],filename,{type:'application/pdf'});
  const message=[
    'PESANAN BARU MPM PARTS',
    `Order dari : ${toko}`,
    `Memo : ${memo||'-'}`,
    `Total pesanan : ${money(total)}`,
    'Harga belum termasuk Diskon Toko.',
    '',
    'PDF pesanan sudah dibuat. Mohon lampirkan file PDF yang terunduh ini.'
  ].join('\n');

  // Save the PDF locally first. WhatsApp does not permit websites to send an attachment silently.
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');a.href=url;a.download=filename;
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),60000);

  const waUrl=`https://wa.me/6282234588450?text=${encodeURIComponent(message)}`;
  window.open(waUrl,'_blank','noopener');
  toast('PDF diunduh. Lampirkan PDF pada chat WhatsApp yang terbuka.');

  // On compatible mobile browsers, also offer the native file share sheet.
  if(navigator.canShare?.({files:[file]}) && navigator.share){
    setTimeout(async()=>{
      try{await navigator.share({files:[file],title:'Pesanan MPM Parts',text:message});}
      catch(e){/* User may dismiss the share sheet; the downloaded PDF remains available. */}
    },700);
  }
}
$('productList').addEventListener('click',e=>{const b=e.target.closest('[data-add]');if(b)addProduct(decodeURIComponent(b.dataset.add));});
$('cartItems').addEventListener('click',e=>{const r=e.target.closest('[data-remove]'),q=e.target.closest('[data-qty]');if(r){cart.delete(decodeURIComponent(r.dataset.remove));renderCart();}if(q){const k=decodeURIComponent(q.dataset.qty),item=cart.get(k);if(item){item.qty+=Number(q.dataset.delta);if(item.qty<=0)cart.delete(k);renderCart();}}});
['qName','qType','qBrand'].forEach(id=>$(id).addEventListener('input',filterProducts));$('sortBy').addEventListener('change',filterProducts);$('resetFilters').addEventListener('click',()=>{['qName','qType','qBrand'].forEach(id=>$(id).value='');$('sortBy').value='name';filterProducts();});$('prevPage').addEventListener('click',()=>{page--;renderProducts();});$('nextPage').addEventListener('click',()=>{page++;renderProducts();});$('makePdf').addEventListener('click',makePDF);$('clearCart').addEventListener('click',()=>{cart.clear();renderCart();});$('cartMobile').addEventListener('click',()=>{$('cartPanel').classList.toggle('open');$('cartPanel').scrollIntoView({behavior:'smooth',block:'start'});});$('year').textContent=new Date().getFullYear();renderCart();loadData();
