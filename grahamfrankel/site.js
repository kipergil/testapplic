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

  // Count clicks on the Amazon buttons (Vercel Web Analytics, no cookies).
  document.addEventListener('click',function(e){
    var a=e.target.closest('a[href*="amazon."]');
    if(!a||!window.va)return;
    var sec=a.closest('section');
    window.va('event',{name:'Buy click',data:{
      book:a.href.indexOf('B08C7DV88B')>-1?'Ping!':"Kate's Progress",
      page:location.pathname,
      place:sec?(sec.className.split(' ').pop()||'page'):'page'
    }});
  });

  // A ball that wanders the table and bounces off its edges at a slightly random angle.
  var court=document.querySelector('.court'),ball=court&&court.querySelector('.ball');
  if(ball){
    var size=16,speed=window.matchMedia('(prefers-reduced-motion: reduce)').matches?60:130,x,y,vx,vy,last=0,raf=0,seen=true;
    function aim(a){vx=Math.cos(a)*speed;vy=Math.sin(a)*speed;}
    function draw(){ball.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px)';}
    function jitter(){ // keep the bounce direction, vary the angle
      var a=Math.atan2(vy,vx)+(Math.random()-.5)*.9,sx=vx<0?-1:1,sy=vy<0?-1:1;
      aim(a);
      if(Math.abs(vx)<speed*.3)vx=speed*.3*sx; if(Math.abs(vy)<speed*.3)vy=speed*.3*sy;
      vx=Math.abs(vx)*sx;vy=Math.abs(vy)*sy;
    }
    function step(t){
      raf=0;
      var dt=Math.min((t-last)/1000,.05);last=t;
      var w=court.clientWidth-size,h=court.clientHeight-size,hit=false;
      x+=vx*dt;y+=vy*dt;
      if(x<=0){x=0;vx=Math.abs(vx);hit=true}else if(x>=w){x=w;vx=-Math.abs(vx);hit=true}
      if(y<=0){y=0;vy=Math.abs(vy);hit=true}else if(y>=h){y=h;vy=-Math.abs(vy);hit=true}
      if(hit)jitter();
      draw();run();
    }
    function run(){if(!raf&&seen&&!document.hidden){raf=requestAnimationFrame(step);}}
    function wake(){last=performance.now();run();}
    x=Math.random()*(court.clientWidth-size);y=Math.random()*(court.clientHeight-size);
    aim(Math.random()*Math.PI*2);jitter();draw();
    if('IntersectionObserver' in window)new IntersectionObserver(function(e){seen=e[0].isIntersecting;wake();}).observe(court);
    document.addEventListener('visibilitychange',wake);
    wake();
  }
})();
