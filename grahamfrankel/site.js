(function(){
  var btn=document.querySelector('.menu-btn'),nav=document.getElementById('nav');
  function set(open){nav.classList.toggle('open',open);btn.setAttribute('aria-expanded',open);}
  if(btn){
    btn.addEventListener('click',function(){set(btn.getAttribute('aria-expanded')!=='true');});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&nav.classList.contains('open')){set(false);btn.focus();}});
    document.addEventListener('click',function(e){if(nav.classList.contains('open')&&!e.target.closest('.top'))set(false);});
    nav.addEventListener('click',function(e){if(e.target.closest('a'))set(false);});
  }
  var more=document.getElementById('more');
  if(more)more.firstElementChild.addEventListener('click',function(){
    document.querySelector('.all.short').classList.remove('short');more.hidden=true;
  });
})();
