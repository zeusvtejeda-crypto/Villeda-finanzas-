(function(){
var s=[].slice.call(document.querySelectorAll('.s')),i=0,x=0,t;
var $=function(q){return document.querySelector(q)};
function go(n){i=Math.max(0,Math.min(s.length-1,n));s.forEach(function(e,k){e.classList.toggle('on',k===i)});$('#c').textContent=(i+1)+' / '+s.length;$('#bar i').style.transform='scaleX('+(i+1)/s.length+')';history.replaceState(null,'','#'+(i+1))}
$('#a').onclick=function(){go(i-1)};$('#s').onclick=function(){go(i+1)};
var f=document.documentElement;if(!f.requestFullscreen)$('#f').hidden=true;
$('#f').onclick=function(){document.fullscreenElement?document.exitFullscreen():f.requestFullscreen()};
addEventListener('keydown',function(e){if(e.target.closest('button,a')&&(e.key===' '||e.key==='Enter'))return;if(['ArrowRight','PageDown',' ','Enter'].indexOf(e.key)>-1)go(i+1);if(['ArrowLeft','PageUp'].indexOf(e.key)>-1)go(i-1)});
addEventListener('touchstart',function(e){x=e.touches[0].clientX},{passive:true});
addEventListener('touchend',function(e){var d=e.changedTouches[0].clientX-x;if(Math.abs(d)>60)go(i+(d<0?1:-1))},{passive:true});
go((parseInt(location.hash.slice(1),10)||1)-1);
})();
