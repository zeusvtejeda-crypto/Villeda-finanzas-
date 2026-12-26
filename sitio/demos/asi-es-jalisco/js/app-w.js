(function(){
var EMBED="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3303.848260746963!2d-117.44086702428152!3d34.09902747313945!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x80c34c8985caba5d%3A0x5491d855d5fa1a81!2sAsi%20es%20Jalisco%20Birrieria!5e0!3m2!1sen!2sus!4v1797756490354!5m2!1sen!2sus";
document.addEventListener('click',function(e){
  var b=e.target&&e.target.closest?e.target.closest('#mapLoad'):null;
  if(!b)return;
  e.stopImmediatePropagation();
  e.preventDefault();
  var m=document.getElementById('mapbox');
  if(m)m.innerHTML='<iframe title="Google Maps" loading="lazy" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" src="'+EMBED+'"></iframe>';
},true);
var st=document.createElement('style');
st.textContent='.ribbon{display:none!important}';
document.head.appendChild(st);
var HIDE=['menu.note','pk.note','vi.hnote','foot.hours'];
var TXT={
'faq.a3':{es:'Toast muestra las opciones de recoger y de entrega a domicilio.',en:'Toast shows pickup and delivery options.'},
'faq.a4':{es:'Lunes a viernes de 8:00 a. m. a 4:00 p. m. S\u00e1bado y domingo de 8:00 a. m. a 6:00 p. m.',en:'Monday to Friday, 8:00 a.m. to 4:00 p.m. Saturday and Sunday, 8:00 a.m. to 6:00 p.m.'},
'foot.legal':{es:'\u00a9 2026 As\u00ed Es Jalisco Birrier\u00eda. Los pedidos se completan y se pagan en Toast. Sitio web por VILLEDA',en:'\u00a9 2026 As\u00ed Es Jalisco Birrier\u00eda. Orders are completed and paid on Toast. Website by VILLEDA'}
};
function q(k){return document.querySelectorAll('[data-i="'+k+'"],[data-ih="'+k+'"]')}
var sched=false;
function fix(){
  sched=false;
  var lg=(document.documentElement.lang||'es').slice(0,2)==='en'?'en':'es';
  HIDE.forEach(function(k){q(k).forEach(function(e){if(e.style.display!=='none')e.style.display='none'})});
  for(var k in TXT)q(k).forEach(function(e){var v=TXT[k][lg];if(e.textContent!==v)e.textContent=v});
  q('hours.text').forEach(function(e){var h=e.innerHTML,n=h.replace(/\s*\([^)]*(?:Google|confirm)[^)]*\)/gi,'');if(h!==n)e.innerHTML=n});
  q('p.birria.b3p').forEach(function(e){var h=e.textContent,n=h.replace(/^Seg\u00fan el men\u00fa de Toast, l/,'L');if(h!==n)e.textContent=n});
}
function sch(){if(!sched){sched=true;requestAnimationFrame(fix)}}
fix();
new MutationObserver(sch).observe(document.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['lang']});
var s=document.createElement('script');
s.src='/demos/asi-es-jalisco/js/app-orig.js';
document.head.appendChild(s);
})();
