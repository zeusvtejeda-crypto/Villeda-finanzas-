document.documentElement.classList.add('js');
const h=document.querySelector('header'),s=()=>h.classList.toggle('on',scrollY>30);addEventListener('scroll',s,{passive:true});s();
const o=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');o.unobserve(e.target)}}),{threshold:.15});
document.querySelectorAll('h2,.card,.num,.ph,iframe').forEach(el=>{el.classList.add('rv');el.style.transitionDelay=([...el.parentNode.children].indexOf(el)%6)*90+'ms';el.addEventListener('transitionend',()=>el.style.transitionDelay='',{once:true});o.observe(el)});
