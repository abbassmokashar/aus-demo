const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const catalogPath = path.join(root, 'data', 'brochures.json');
const pageNames = ['brochures.html'];

function humanizeFileName(url) {
  let value = decodeURIComponent(new URL(url).pathname.split('/').pop() || 'AUS brochure');
  value = value.replace(/^[a-f0-9]{16,}_/i, '').replace(/\.pdf$/i, '');
  value = value.replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
  return value.replace(/\b(aus|bba|mba|dba|ai)\b/gi, (word) => word.toUpperCase());
}

function safeFileName(title) {
  return `${title.replace(/[<>:"/\\|?*]+/g, '').replace(/\s+/g, ' ').trim() || 'AUS Brochure'}.pdf`;
}

function normalizeEntry(entry, index) {
  const raw = typeof entry === 'string' ? { url: entry } : entry;
  if (!raw || typeof raw.url !== 'string') throw new Error(`Brochure ${index + 1} needs an HTTPS URL.`);
  const parsed = new URL(raw.url);
  if (parsed.protocol !== 'https:') throw new Error(`Brochure ${index + 1} must use HTTPS.`);
  const inferredTitle = humanizeFileName(raw.url);
  const kind = raw.kind || (/flyer/i.test(inferredTitle) ? 'Flyer' : 'Brochure');
  const title = raw.title || inferredTitle;
  return {
    id: `brochure-${index + 1}`,
    resource: Buffer.from(raw.url, 'utf8').toString('base64'),
    title,
    description: raw.description || `Download the latest ${title}.`,
    kind,
    badge: raw.badge === false ? '' : (raw.badge || 'New'),
    fileName: raw.fileName || safeFileName(title)
  };
}

const source = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
const catalog = (source.brochures || []).map(normalizeEntry);
const dataScript = `<script id="aus-brochure-catalog-data">\nwindow.AUS_BROCHURE_CATALOG=${JSON.stringify(catalog)};\n</script>`;
const rendererScript = `<script id="aus-brochure-catalog-renderer">
(function(){
  var grid=document.getElementById('brochureGrid');
  if(!grid)return;
  var items=Array.isArray(window.AUS_BROCHURE_CATALOG)?window.AUS_BROCHURE_CATALOG:[];
  var icon='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 2h9l4 4v16H6z"/><path d="M14 2v5h5M9 12h6M9 16h6"/></svg>';
  var downloadIcon='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 3v12m0 0 5-5m-5 5-5-5M5 21h14"/></svg>';
  function escapeHtml(value){return String(value||'').replace(/[&<>"']/g,function(char){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char];});}
  function hasGateAccess(){
    if(!document.getElementById('brochureGate'))return true;
    try{return sessionStorage.getItem('ausBrochureLibraryAccess')==='granted';}catch(error){return false;}
  }
  function renderEmpty(){
    grid.innerHTML='<article class="brochure-card"><div class="brochure-card-top"><div class="brochure-icon">'+icon+'</div><span class="brochure-kind">In Review</span></div><h3>Updated academic brochures are coming soon</h3><p>AUS is revising its academic portfolio. New brochures will be published after the approved program content is complete.</p><a class="download-button" href="contact-us.html"><span>Contact Admissions</span></a></article>';
  }
  function renderCatalog(){
    if(!items.length){renderEmpty();return;}
    grid.innerHTML=items.map(function(item){
      var badge=item.badge?'<span class="download-new-badge">'+escapeHtml(item.badge)+'</span>':'';
      return '<article class="brochure-card"><div class="brochure-card-top"><div class="brochure-icon">'+icon+'</div><span class="brochure-kind">'+escapeHtml(item.kind)+'</span></div><h3>'+escapeHtml(item.title)+'</h3><p>'+escapeHtml(item.description)+'</p><button class="download-button" type="button" data-brochure-id="'+escapeHtml(item.id)+'"><span>Download PDF</span>'+badge+downloadIcon+'</button><span class="brochure-download-status" role="status" aria-live="polite"></span></article>';
    }).join('');
  }
  function decodeResource(value){try{return decodeURIComponent(Array.prototype.map.call(atob(value),function(char){return '%'+('00'+char.charCodeAt(0).toString(16)).slice(-2);}).join(''));}catch(error){return '';}}
  function setButtonState(button,message,busy){
    button.disabled=!!busy;
    button.setAttribute('aria-busy',busy?'true':'false');
    var status=button.parentElement.querySelector('.brochure-download-status');
    if(status)status.textContent=message||'';
  }
  grid.addEventListener('click',function(event){
    var button=event.target.closest&&event.target.closest('button[data-brochure-id]');
    if(!button)return;
    if(!hasGateAccess()){
      var gate=document.getElementById('brochureGate');
      if(gate)gate.classList.remove('is-hidden');
      document.body.classList.add('is-locked');
      return;
    }
    var item=items.find(function(candidate){return candidate.id===button.getAttribute('data-brochure-id');});
    var url=item&&decodeResource(item.resource);
    if(!url||!/^https:\\/\\//i.test(url)){setButtonState(button,'This brochure is temporarily unavailable.',false);return;}
    setButtonState(button,'Preparing your secure download…',true);
    fetch(url,{mode:'cors',credentials:'omit',referrerPolicy:'no-referrer'}).then(function(response){
      if(!response.ok)throw new Error('Download failed');
      return response.blob();
    }).then(function(blob){
      var objectUrl=URL.createObjectURL(blob);
      var link=document.createElement('a');
      link.href=objectUrl;
      link.download=item.fileName;
      link.hidden=true;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(function(){URL.revokeObjectURL(objectUrl);},1500);
      setButtonState(button,'Download ready.',false);
      if(typeof window.gtag==='function')window.gtag('event','brochure_download',{brochure_title:item.title,file_name:item.fileName});
    }).catch(function(){
      setButtonState(button,'The download could not start. Please try again or contact Admissions.',false);
    });
  });
  renderCatalog();
})();
</script>`;

function replaceCatalogMarkup(html) {
  html = html.replace(
    /<div class="brochure-grid"[^>]*>[\s\S]*?<\/article><\/div><div class="library-help">/,
    '<div class="brochure-grid" id="brochureGrid" aria-live="polite"></div><div class="library-help">'
  );
  html = html.replace(/\n?<script id="aus-brochure-catalog-data">[\s\S]*?<\/script>/g, '');
  html = html.replace(/\n?<script id="aus-brochure-catalog-renderer">[\s\S]*?<\/script>/g, '');
  html = html.replace('</body>', `${dataScript}\n${rendererScript}\n</body>`);
  if (!html.includes('id="brochure-catalog-styles"')) {
    html = html.replace('</head>', '<style id="brochure-catalog-styles">.brochure-download-status{display:block;min-height:18px;margin-top:10px;color:var(--ink-soft);font-size:11px;line-height:1.45}</style>\n</head>');
  }
  return html;
}

for (const pageName of pageNames) {
  const pagePath = path.join(root, pageName);
  const output = replaceCatalogMarkup(fs.readFileSync(pagePath, 'utf8'));
  fs.writeFileSync(pagePath, output, 'utf8');
  const distPath = path.join(root, 'dist', pageName);
  fs.mkdirSync(path.dirname(distPath), { recursive: true });
  fs.writeFileSync(distPath, output, 'utf8');
}

console.log(`Prepared the protected brochures page with ${catalog.length} catalog item(s).`);
