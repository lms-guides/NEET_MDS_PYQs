var S={subj:"All",mode:"practice",ans:{},mark:{},extra:[],perm:{},mock:null,mockCount:{}};
function load(){try{var d=JSON.parse(localStorage.getItem("mdsPyq")||"{}");S.ans=d.ans||{};S.mark=d.mark||{};S.extra=d.extra||[];S.perm=d.perm||{};S.mock=d.mock||null;S.mockCount=d.mockCount||{}}catch(e){}}
function save(){try{localStorage.setItem("mdsPyq",JSON.stringify({ans:S.ans,mark:S.mark,extra:S.extra,perm:S.perm,mock:S.mock,mockCount:S.mockCount}))}catch(e){}}
function solvedCount(s){return S.mockCount[s]||0}
function shuffled(n){var a=[],i,j,k,t;for(i=0;i<n;i++)a.push(i);for(j=n-1;j>0;j--){k=Math.floor(Math.random()*(j+1));t=a[j];a[j]=a[k];a[k]=t}return a}
function optsOf(q){var p=S.perm[q.id];if(!p||p.length!==q.opts.length)p=q.opts.map(function(_,i){return i});return{o:p.map(function(i){return q.opts[i]}),a:p.indexOf(q.ans)}}
function byId(id){return all().filter(function(q){return q.id===id})[0]}
function googleUrl(q){return"https://www.google.com/search?q="+encodeURIComponent(q.q+" NEET MDS")}
function issueUrl(q,guess){
  var v=optsOf(q),letters="ABCDEFGH";
  var body="**Subject:** "+q.subject+"\n**Year:** "+q.year+"\n**Question ID:** "+q.id+"\n\n**Question:** "+q.q+"\n\n**Options as shown:**\n"+
    v.o.map(function(x,i){return"- "+letters.charAt(i)+") "+x+(i===v.a?"  (marked correct in the app)":"")}).join("\n")+
    "\n\n**Correct answer (please fill this in):**\n"+(guess.trim()||"_not given_")+
    "\n\n**Why / source:**\n";
  return"https://github.com/lms-guides/NEET_MDS_PYQs/issues/new?title="+encodeURIComponent("Wrong answer: "+q.q.slice(0,80).trim())+"&body="+encodeURIComponent(body);
}
function all(){return SAMPLE.concat(S.extra)}
function $(i){return document.getElementById(i)}
function esc(t){var d=document.createElement("div");d.textContent=t==null?"":String(t);return d.innerHTML}
function subjectsList(){var s=SUBJECTS.slice();all().forEach(function(q){if(s.indexOf(q.subject)<0)s.push(q.subject)});return s}
function subjStat(list){
  var a=0,c=0;list.forEach(function(q){var p=S.ans[q.id];if(p!=null){a++;if(p===optsOf(q).a)c++}});
  return a+"/"+list.length+" · "+(a?Math.round(c*100/a)+"%":"–");
}
function renderNav(){
  var qs=all(),h='<button aria-current="'+(S.subj==="All")+'" data-s="All" title="attempted / total · accuracy">All subjects <small>'+subjStat(qs)+'</small></button>';
  subjectsList().forEach(function(s){var sub=qs.filter(function(q){return q.subject===s});
    h+='<button aria-current="'+(S.subj===s)+'" data-s="'+esc(s)+'" title="attempted / total · accuracy">'+esc(s)+' <small>'+subjStat(sub)+'</small></button>'});
  $("subjects").innerHTML=h;$("subjList").innerHTML=h;
  $("subjBtnLabel").textContent=S.subj==="All"?"All subjects":S.subj;
}
function renderYears(){
  var y=[];all().forEach(function(q){if(y.indexOf(String(q.year))<0)y.push(String(q.year))});
  y.sort().reverse();var cur=$("year").value||"All";
  $("year").innerHTML='<option>All</option>'+y.map(function(v){return'<option'+(v===cur?" selected":"")+'>'+esc(v)+'</option>'}).join("");
}
function renderResetSubj(){
  var cur=$("resSubj").value;
  var list=subjectsList().filter(function(s){return all().some(function(q){return q.subject===s})});
  if(cur&&list.indexOf(cur)<0)cur="";
  $("resSubj").innerHTML=list.map(function(s){return'<option'+(s===cur?" selected":"")+'>'+esc(s)+'</option>'}).join("");
}
function renderStats(){
  var qs=all(),a=0,c=0;qs.forEach(function(q){if(S.ans[q.id]!=null){a++;if(S.ans[q.id]===optsOf(q).a)c++}});
  $("stats").innerHTML='<div><b>'+a+'/'+qs.length+'</b>attempted</div><div><b>'+(a?Math.round(c*100/a)+'%':'–')+'</b>accuracy</div>';
}
/* Timed mock test */
function fmtTime(s){if(s<0)s=0;var h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;function p(n){return(n<10?"0":"")+n}return(h?h+":":"")+p(m)+":"+p(x)}
function mockRemain(){return Math.round((S.mock.endsAt-Date.now())/1000)}
function mockQs(){return S.mock?S.mock.ids.map(byId).filter(Boolean):[]}
/* Option order for the mock test. The mock has its own shuffle, so practice order stays the same. */
function mockOpts(q){
  var v=optsOf(q),m=S.mock&&S.mock.perm?S.mock.perm[q.id]:null;
  if(!m||m.length!==v.o.length)return v;
  return{o:m.map(function(i){return v.o[i]}),a:m.indexOf(v.a)};
}
function mockScore(){
  var c=0,w=0,u=0;mockQs().forEach(function(q){var p=S.mock.ans[q.id];if(p==null)u++;else if(p===mockOpts(q).a)c++;else w++});
  return{c:c,w:w,u:u,n:c+w+u};
}
function mockCard(q){
  var sent=S.mock.submitted,v=mockOpts(q),picked=S.mock.ans[q.id],idx=S.mock.ids.indexOf(q.id)+1;
  var o=v.o.map(function(x,i){
    var cls="opt";
    if(sent){if(i===v.a)cls+=" ok";else if(i===picked)cls+=" bad"}
    else if(i===picked)cls+=" sel";
    return'<button class="'+cls+'" data-q="'+esc(q.id)+'" data-i="'+i+'"'+(sent?" disabled":"")+' aria-pressed="'+(i===picked)+'"><i>'+"ABCDEFGH".charAt(i)+'</i><span>'+esc(x)+'</span></button>'}).join("");
  var st=sent?'<span>'+(picked==null?"Not answered":picked===v.a?"Correct":"Wrong")+'</span>':'<span>Question '+idx+' of '+S.mock.ids.length+'</span>';
  var e=sent?'<div class="exp"><b>Correct answer: '+"ABCDEFGH".charAt(v.a)+'. '+esc(v.o[v.a])+'</b>'+esc(q.exp||"The source gives no explanation for this question.")+'</div>':"";
  var f=q.img?'<img class="qimg" src="'+esc(q.img)+'" alt="Figure for this question" loading="lazy">':"";
  return'<article class="q" data-id="'+esc(q.id)+'"><div class="meta"><span>'+esc(q.subject)+' · '+esc(q.year)+'</span>'+st+'</div><p class="qt">'+esc(q.q)+'</p>'+f+o+e+'</article>';
}
function refreshMockCard(id){var el=$("list").querySelector('article[data-id="'+id+'"]'),q=byId(id);if(el&&q)el.outerHTML=mockCard(q)}
function renderMock(){
  var qs=mockQs(),h="";
  if(S.mock.submitted){
    var sc=mockScore();
    h+='<div class="mockres"><b>'+esc(S.mock.subject==="All"?"All subjects":S.mock.subject)+' — '+sc.c+' / '+sc.n+' correct</b><span>'+(sc.n?Math.round(sc.c*100/sc.n):0)+'% · '+sc.w+' wrong · '+sc.u+' not answered</span></div>';
  } else {
    h+='<div class="note">Answer the questions, then press Submit. Correct answers and explanations show only after you submit. The test submits by itself when the timer reaches zero. You get '+MOCK_SEC_Q+' seconds per question (80% of NEET MDS time), and the test lasts at most '+MOCK_MAX_SEC/60+' minutes.</div>';
  }
  $("list").innerHTML=h+qs.map(mockCard).join("");
}
function renderMockBar(){
  var inMock=S.mode==="mock"&&!!S.mock;
  $("bar").hidden=inMock;$("mockBar").hidden=!inMock;
  if(!inMock)return;
  if(S.mock.submitted){
    var sc=mockScore();
    $("mockTime").textContent="Score "+sc.c+"/"+sc.n;
    $("mockProg").textContent=sc.w+" wrong · "+sc.u+" not answered";
    $("bSubmitMock").hidden=true;$("bNewMock").hidden=false;$("bQuitMock").textContent="Close";
  } else {
    $("mockTime").textContent=fmtTime(mockRemain());
    $("mockProg").textContent=Object.keys(S.mock.ans).length+"/"+S.mock.ids.length+" answered";
    $("bSubmitMock").hidden=false;$("bNewMock").hidden=true;$("bQuitMock").textContent="Quit";
  }
}
function submitMock(auto){
  if(!S.mock||S.mock.submitted)return;
  if(!auto&&!confirm("Submit the test now? You cannot change your answers after this."))return;
  S.mock.submitted=true;S.mock.auto=!!auto;
  S.mockCount[S.mock.subject]=solvedCount(S.mock.subject)+1;
  mockQs().forEach(function(q){
    var p=S.mock.ans[q.id];if(p==null)return;
    var v=optsOf(q),m=S.mock.perm&&S.mock.perm[q.id];
    S.ans[q.id]=(m&&m.length===v.o.length&&m[p]!=null)?m[p]:p;
  });
  save();render();window.scrollTo(0,0);
}
/* NEET MDS allows 240 questions in 180 minutes (45 seconds per question).
   The mock test gives 80% of that time: 36 seconds per question, and never more than 180 minutes. */
var MOCK_SEC_Q=36,MOCK_MAX_SEC=10800,MOCK_MAX_Q=Math.floor(MOCK_MAX_SEC/MOCK_SEC_Q);
function mockPool(){var s=$("mkSubj").value;return all().filter(function(q){return s==="All"||q.subject===s})}
function mockInfo(){
  var pool=mockPool(),n=Math.min(pool.length,MOCK_MAX_Q),mins=Math.ceil(n*MOCK_SEC_Q/60);
  var t=n===pool.length?n+" question"+(n===1?"":"s")+" · "+mins+" minute"+(mins===1?"":"s"):"Random "+n+" of "+pool.length+" questions · "+mins+" minutes (maximum)";
  t+=" · "+MOCK_SEC_Q+" seconds per question · random question and option order each time";
  $("mkInfo").textContent=t;
  var c=solvedCount($("mkSubj").value);
  $("mkSolved").textContent=c+" mock test"+(c===1?"":"s")+" solved for "+($("mkSubj").value==="All"?"all subjects":$("mkSubj").value)+".";
  $("bStartMock").disabled=!n;
}
function openMockSetup(){
  var ss=subjectsList().filter(function(s){return all().some(function(q){return q.subject===s})});
  $("mkSubj").innerHTML='<option value="All"'+(S.subj==="All"?' selected':'')+'>All subjects ('+solvedCount("All")+')</option>'+ss.map(function(s){return'<option value="'+esc(s)+'"'+(s===S.subj?' selected':'')+'>'+esc(s)+' ('+solvedCount(s)+')</option>'}).join("");
  mockInfo();setMockSetup(true);
}
function setMockSetup(open){
  var m=$("mockSetup"),sc=$("scrimM");
  m.classList.toggle("on",open);sc.classList.toggle("on",open);
  m.setAttribute("aria-hidden",open?"false":"true");m.inert=!open;
  lockScroll();
  if(open)$("mkSubj").focus();else if(!$("bar").hidden)$("bMock").focus();
}
$("bMock").onclick=openMockSetup;
$("bCloseM").onclick=function(){setMockSetup(false)};
$("scrimM").onclick=function(){setMockSetup(false)};
$("mkSubj").onchange=mockInfo;
$("bStartMock").onclick=function(){
  var s=$("mkSubj").value;
  var pool=mockPool().map(function(q){return q.id});
  var ids=shuffled(pool.length).slice(0,MOCK_MAX_Q).map(function(i){return pool[i]});
  if(!ids.length)return;
  var perm={};
  ids.forEach(function(id){var q=byId(id);if(q)perm[id]=shuffled(q.opts.length)});
  S.mock={subject:s,ids:ids,ans:{},perm:perm,start:Date.now(),endsAt:Date.now()+ids.length*MOCK_SEC_Q*1000,submitted:false};
  setMockSetup(false);S.mode="mock";
  $("mPractice").setAttribute("aria-pressed","false");$("mReview").setAttribute("aria-pressed","false");
  save();render();window.scrollTo(0,0);
};
$("bSubmitMock").onclick=function(){submitMock(false)};
$("bNewMock").onclick=openMockSetup;
$("bQuitMock").onclick=function(){
  if(!S.mock)return;
  if(!S.mock.submitted&&!confirm("Quit the mock test? Your answers in it will not be saved."))return;
  S.mock=null;S.mode="practice";save();
  $("mPractice").setAttribute("aria-pressed","true");$("mReview").setAttribute("aria-pressed","false");
  render();window.scrollTo(0,0);
};
function card(q){
    var picked=S.ans[q.id],show=picked!=null,v=optsOf(q);
    var o=v.o.map(function(x,i){
      var cls="opt";if(show){if(i===v.a)cls+=" ok";else if(i===picked)cls+=" bad"}
      return'<button class="'+cls+'" data-q="'+esc(q.id)+'" data-i="'+i+'"'+(show?" disabled":"")+'><i>'+"ABCDEFGH".charAt(i)+'</i><span>'+esc(x)+'</span></button>'}).join("");
    var w=show&&q.warn?'<div class="exp" style="border-color:var(--bad);background:var(--badbg)"><b>Check the key</b>'+esc(q.warn.replace(/^Check the key: /,''))+'</div>':'';var e=show?'<div class="exp"><b>Correct answer: '+"ABCDEFGH".charAt(v.a)+'. '+esc(v.o[v.a])+'</b>'+esc(q.exp||"The source gives no explanation for this question.")+'</div>'+w:"";
    var f=q.img?'<img class="qimg" src="'+esc(q.img)+'" alt="Figure for this question" loading="lazy">':'';
    return'<article class="q" data-id="'+esc(q.id)+'"><div class="meta"><span>'+esc(q.subject)+' · '+esc(q.year)+'</span><span class="acts"><a class="flag" href="'+googleUrl(q)+'" target="_blank" rel="noopener">Refer online</a><button class="flag" data-r="'+esc(q.id)+'">Report</button><button class="flag" data-m="'+esc(q.id)+'" aria-pressed="'+(!!S.mark[q.id])+'">'+(S.mark[q.id]?"Bookmarked":"Bookmark")+'</button></span></div><p class="qt">'+esc(q.q)+'</p>'+f+o+e+'</article>';
}
function refreshCard(id){
  var el=$("list").querySelector('article[data-id="'+id+'"]'),q=byId(id);
  if(el&&q)el.outerHTML=card(q);
}
function afterChange(id){
  if(S.mode==="review"||$("fNew").checked||$("fMark").checked)renderList();else refreshCard(id);
  renderStats();renderNav();
}
function renderList(){
  if(S.mode==="mock"&&S.mock){renderMock();return}
  var t=$("search").value.toLowerCase(),y=$("year").value||"All",m=$("fMark").checked,n=$("fNew").checked;
  var qs=all().filter(function(q){
    return (S.subj==="All"||q.subject===S.subj)&&(y==="All"||String(q.year)===y)&&(!t||q.q.toLowerCase().indexOf(t)>=0||q.opts.some(function(o){return String(o).toLowerCase().indexOf(t)>=0}))&&(!m||S.mark[q.id])&&(!n||S.ans[q.id]==null)&&(S.mode!=="review"||S.ans[q.id]!=null)});
  if(!qs.length){$("list").innerHTML='<div class="empty">'+(S.mode==="review"?"No attempted questions match these filters. Answer some questions in Practice mode, then come back to review them.":"No questions match these filters. Clear a filter or import more questions below.")+'</div>';return}
  $("list").innerHTML=qs.map(card).join("");
}
function render(){renderNav();renderYears();renderResetSubj();renderStats();renderList();renderMockBar()}
document.addEventListener("click",function(ev){
  var b=ev.target.closest("button");if(!b)return;
  if(b.dataset.s){S.subj=b.dataset.s;render();if($("subjDrawer").classList.contains("on"))setSubjMenu(false)}
  else if(b.dataset.q){
    if(S.mode==="mock"&&S.mock&&!S.mock.submitted){S.mock.ans[b.dataset.q]=+b.dataset.i;save();refreshMockCard(b.dataset.q);renderMockBar()}
    else if(S.mode!=="mock"){S.ans[b.dataset.q]=+b.dataset.i;save();afterChange(b.dataset.q)}
  }
  else if(b.dataset.m){S.mark[b.dataset.m]=!S.mark[b.dataset.m];save();afterChange(b.dataset.m)}
  else if(b.dataset.r)openReport(b.dataset.r,b);
});
function setMode(m){S.mode=m;$("mPractice").setAttribute("aria-pressed",m==="practice");$("mReview").setAttribute("aria-pressed",m==="review");renderList()}
$("mPractice").onclick=function(){setMode("practice")};$("mReview").onclick=function(){setMode("review")};
["search","year","fMark","fNew"].forEach(function(i){$(i).addEventListener("input",renderList)});
$("bImp").onclick=function(){
  try{
    var a=JSON.parse($("imp").value);if(!Array.isArray(a))throw 0;var n=0;
    a.forEach(function(q){
      if(q&&q.subject&&q.q&&Array.isArray(q.opts)&&q.opts.length>1&&Number.isInteger(q.ans)&&q.ans>=0&&q.ans<q.opts.length){
        q.id="u"+Date.now().toString(36)+(n++);q.year=q.year||"Unknown";S.extra.push(q)}});
    save();render();$("imp").value="";$("msg").textContent=n+" question(s) imported."+(n<a.length?" "+(a.length-n)+" skipped because a field was missing or ans was out of range.":"");
  }catch(e){$("msg").textContent="That is not a valid JSON list. Check the format shown above."}
};
$("bExp").onclick=function(){
  $("exp").value=JSON.stringify(S.extra,null,1);
  $("gExp").open=true;$("exp").focus();$("exp").select();
  $("msg").textContent=S.extra.length?"Your imported questions are in the box above. Copy them to keep a backup.":"You have no imported questions to export.";
};
$("bRes").onclick=function(){if(confirm("Clear all attempts and bookmarks?")){S.ans={};S.mark={};S.mockCount={};save();render()}};
$("bResSubj").onclick=function(){
  var s=$("resSubj").value;if(!s)return;
  if(S.mode==="mock"&&S.mock&&!S.mock.submitted){$("msg").textContent="Quit or submit the mock test before you reset a subject.";return}
  if(!confirm("Clear your attempts and bookmarks for "+s+" and shuffle its options?"))return;
  var n=0;all().forEach(function(q){if(q.subject!==s)return;delete S.ans[q.id];delete S.mark[q.id];S.perm[q.id]=shuffled(q.opts.length);n++});
  delete S.mockCount[s];
  save();render();$("msg").textContent=n+" question(s) in "+s+" reset; their options are in a new random order.";
};
function lockScroll(){document.body.classList.toggle("no-scroll",$("drawer").classList.contains("on")||$("subjDrawer").classList.contains("on")||$("report").classList.contains("on")||$("mockSetup").classList.contains("on"))}
function panel(drawerId,scrimId,btnId,closeId,open){
  var d=$(drawerId),sc=$(scrimId),b=$(btnId);
  d.classList.toggle("on",open);sc.classList.toggle("on",open);
  d.setAttribute("aria-hidden",open?"false":"true");b.setAttribute("aria-expanded",open?"true":"false");d.inert=!open;
  lockScroll();
  if(open)$(closeId).focus();else b.focus();
}
function setMenu(open){panel("drawer","scrim","bMenu","bClose",open)}
function setSubjMenu(open){panel("subjDrawer","scrimS","bSubj","bCloseS",open)}
$("bMenu").onclick=function(){setMenu(true)};
$("bClose").onclick=function(){setMenu(false)};
$("scrim").onclick=function(){setMenu(false)};
var repId=null,repBtn=null;
function openReport(id,btn){
  var q=byId(id);if(!q)return;
  repId=id;repBtn=btn||null;
  $("repQ").textContent=q.q;
  $("repAns").value="";
  $("repGo").href=issueUrl(q,"");
  setReport(true);
  $("repAns").focus();
}
function setReport(open){
  var m=$("report"),sc=$("scrimR");
  m.classList.toggle("on",open);sc.classList.toggle("on",open);
  m.setAttribute("aria-hidden",open?"false":"true");m.inert=!open;
  lockScroll();
  if(!open){if(repBtn)repBtn.focus();repBtn=null}
}
$("repAns").addEventListener("input",function(){
  var q=byId(repId);if(q)$("repGo").href=issueUrl(q,$("repAns").value);
});
$("bCloseR").onclick=function(){setReport(false)};
$("scrimR").onclick=function(){setReport(false)};
$("bSubj").onclick=function(){setSubjMenu(true)};
$("bCloseS").onclick=function(){setSubjMenu(false)};
$("scrimS").onclick=function(){setSubjMenu(false)};
document.addEventListener("keydown",function(e){
  if(e.key!=="Escape")return;
  if($("mockSetup").classList.contains("on"))setMockSetup(false);
  else if($("report").classList.contains("on"))setReport(false);
  else if($("drawer").classList.contains("on"))setMenu(false);
  else if($("subjDrawer").classList.contains("on"))setSubjMenu(false);
});
load();
if(S.mock&&!S.mock.submitted){S.mode="mock";$("mPractice").setAttribute("aria-pressed","false");$("mReview").setAttribute("aria-pressed","false")}
render();
if(S.mode==="mock"&&S.mock&&!S.mock.submitted&&mockRemain()<=0)submitMock(true);
setInterval(function(){
  if(S.mode!=="mock"||!S.mock||S.mock.submitted)return;
  var r=mockRemain();
  $("mockTime").textContent=fmtTime(r);
  if(r<=0)submitMock(true);
},1000);