/* Homepage: what applies to you, from headcount and states */
(function(){
  var $=function(i){return document.getElementById(i)};
  var STEPS=[1,5,9,10,15,19,20,30,45,50,75,99,100,150,200,250,299,300,500,750,1000];
  /* Limits read from: Social Security Code 2020 (First Schedule, s.67, 139, 140), Code on Wages 2019 (s.41),
     OSH Code 2020 (s.2(1)(v), 24, 45), IR Code 2020 (s.3, 4, 28), POSH Act 2013 (s.4, 6). */
  var LAWS=[[1,'Minimum wages, payment on time, equal pay','Every employer'],[1,'Shops and Establishments or factory rules','Set by each state'],[1,'Child and adolescent labour rules','Every employer'],
    [10,'ESIC','10 or more'],[10,'Gratuity','10 or more'],[10,'Maternity benefit','10 or more'],[10,'POSH Internal Committee','10 or more'],[10,'Safety, health and working conditions','10 or more workers'],
    [20,'Provident Fund','20 or more'],[20,'Statutory bonus','20 or more'],[20,'Grievance Redressal Committee','20 or more workers'],
    [20,'Reporting vacancies to career centres','20 or more, where notified'],[50,'Creche facility','50 or more'],[100,'Canteen','100 or more workers'],[100,'Works Committee, if ordered','100 or more workers'],[300,'Standing orders','300 or more workers']];
  var TOP=['Maharashtra','Karnataka','Gujarat','Tamil Nadu','Telangana','Delhi','Haryana','West Bengal'], on={Maharashtra:1}, contract=false;
  var pt=function(s){return PT_DATA[s]&&PT_DATA[s].applicable}, lwf=function(s){return LWF_DATA[s]&&LWF_DATA[s].applicable};
  var all=Object.keys(PT_DATA).concat(Object.keys(LWF_DATA)).filter(function(s,i,a){return a.indexOf(s)===i}).sort();
  function chips(){
    var box=$('st'); box.innerHTML='';
    TOP.concat(Object.keys(on).filter(function(s){return TOP.indexOf(s)<0})).forEach(function(s){
      var b=document.createElement('button'); b.type='button'; b.textContent=s; b.setAttribute('aria-pressed',!!on[s]);
      b.onclick=function(){ if(on[s]) delete on[s]; else on[s]=1; b.setAttribute('aria-pressed',!!on[s]); draw(); }; box.appendChild(b);
    });
    var sel=document.createElement('select'); sel.setAttribute('aria-label','Add another state'); sel.add(new Option('Add a state',''));
    all.forEach(function(s){ if(TOP.indexOf(s)<0&&!on[s]) sel.add(new Option(s,s)); });
    sel.onchange=function(){ if(sel.value){ on[sel.value]=1; chips(); draw(); } }; box.appendChild(sel);
  }
  function draw(){
    var n=STEPS[$('n').value], st=Object.keys(on), rows=[], ppl=(n===1000?'1,000+':n)+(n===1?' person':' people');
    LAWS.slice(0,3).forEach(function(l){rows.push([true,l[1],l[2]])});
    st.forEach(function(s){
      if(pt(s)) rows.push([true,'Professional Tax, '+s,'Applies in this state']);
      if(lwf(s)) rows.push([true,'Labour Welfare Fund, '+s,'Limits vary by state']);
    });
    rows.push([contract,'Contract labour rules','50 or more contract workers']);
    LAWS.slice(3).forEach(function(l){rows.push([n>=l[0],l[1],l[2]])});
    rows=rows.filter(function(r){return r[0]}).concat(rows.filter(function(r){return !r[0]}));
    var c=rows.filter(function(r){return r[0]}).length;
    $('nTxt').textContent=ppl; $('n').setAttribute('aria-valuetext',ppl); $('cnt').textContent=c;
    $('cntTxt').textContent='sets of duties to track'+(st.length?' across '+(st.length===1?st[0]:st.length+' states'):'')+'. How many are you sure about?';
    $('law').innerHTML=rows.map(function(r){return '<li'+(r[0]?'':' class="off"')+'><b>'+r[1]+'</b><span>'+(r[0]?r[2]:'Not yet: '+r[2])+'</span></li>'}).join('');
    $('wa').href='https://wa.me/917977213501?text='+encodeURIComponent('Hi LEAP, we have about '+ppl+(st.length?' in '+st.join(', '):'')+(contract?', with 50 or more contract workers':'')+'. Please help us find our compliance gaps.');
  }
  $('n').oninput=draw;
  $('cl').onclick=function(){contract=!contract;this.setAttribute('aria-pressed',contract);draw()};
  $('wa').addEventListener('click',function(){ if(window.gtag) gtag('event','applicability_whatsapp',{headcount:STEPS[$('n').value],states:Object.keys(on).length}); });
  chips(); draw();
})();
