import {
  read,write,uid,init,currentUser,setSession,clearSession,prop,notify
}from'./storage.js';

init();

const $=s=>document.querySelector(s), esc=s=>String(s||'').replace(/[&<>]/g,c=>( {
  '&':'&amp;','<':'&lt;','>':'&gt;'
}[c])), rt=()=>location.hash.slice(1)||'home';

const im='https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1000&q=80';

function toast(x) {
  let t=$('#toast');
  t.textContent=x;
  t.className='show';
  setTimeout(()=>t.className='',2200)
}
function top() {
  let u=currentUser();
  return '<header class="top"><div class="wrap nav"><a class="brand" href="#home"><b class="mark">⌂</b>PG Finder</a><nav class="links"><a href="#home">Home</a><a href="#explore">Explore PGs</a><a href="#about">About</a></nav><div class="actions">'+(u?'<a class="btn secondary" href="#'+u.role+'">Dashboard</a><button class="btn ghost" data-logout>Log out</button>':'<a class="btn ghost" href="#login">Log in</a><a class="btn primary" href="#register">Get started</a>')+'</div></div></header>'
}
function card(p) {
  let u=currentUser(),f=read('favourites').some(x=>x.userId===u?.id&&x.propertyId===p.id);
  return '<article class="card"><div style="position:relative"><img src="'+p.images[0]+'" alt=""><button class="heart '+(f?'active':'')+'" data-fav="'+p.id+'">'+(f?'♥':'♡')+'</button></div><div class="cardbody"><h3>'+esc(p.name)+'</h3><div class="muted">⌖ '+esc(p.area)+' · '+p.gender+' PG</div><div class="meta"><span class="price">'+p.rent+'<small> / mo</small></span><span class="muted">'+p.sharing+'</span></div><div class="tags">'+p.amenities.map(a=>'<span class="tag">'+esc(a)+'</span>').join('')+'</div><a class="btn secondary" style="width:100%;margin-top:14px" href="#details/'+p.id+'">View details →</a></div></article>'
}
function home() {
  return top()+'<main><section class="hero"><div class="wrap hero-grid"><div><div class="eyebrow">Bengaluru’s smarter PG marketplace</div><h1>Find your perfect PG without the endless visits.</h1><p>Compare thoughtful stays, chat with operators and book a room you’ll actually love — all from one calm, simple platform.</p><form class="search" id="hero-search"><input name="q" placeholder="Search by area, landmark or PG name"><select name="sharing"><option value="">Any sharing</option><option>Single sharing</option><option>Double sharing</option><option>Triple sharing</option></select><button class="btn primary">Search PGs</button></form></div><div class="art"><img src="'+im+'" alt="Modern PG room"></div></div></section><section class="section"><div class="wrap"><div class="section-head"><div><div class="eyebrow">Curated for you</div><h2>Popular stays in Bengaluru</h2><p>Real homes, transparent pricing, zero guesswork.</p></div><a class="btn secondary" href="#explore">View all PGs →</a></div><div class="cards">'+read('properties').slice(0,3).map(card).join('')+'</div></div></section><section class="section how"><div class="wrap"><div class="section-head"><div><div class="eyebrow">Simple by design</div><h2>Your next home, in three steps.</h2></div></div><div class="steps"><div class="step"><b>01</b><h3>Discover</h3><p>Search by locality, budget, sharing and the amenities that matter to you.</p></div><div class="step"><b>02</b><h3>Shortlist & chat</h3><p>Compare favourites and ask questions directly to verified operators.</p></div><div class="step"><b>03</b><h3>Move in</h3><p>Send a booking request online and keep updates in one clear place.</p></div></div></div></section><section class="section"><div class="wrap benefits"><div class="benefit"><h2>Made for student life.</h2><p>Know the rent, rules and room before you visit.</p></div><div class="benefit"><h2>Built for better operators.</h2><p>Fill beds faster, manage enquiries clearly and build trust.</p></div></div></section></main><footer class="footer"><div class="wrap"><b>PG Finder</b><p>A better way to find where you belong in Bengaluru.<br>hello@pgfinder.test · +91 98765 43210</p></div></footer>'
}
function decorateComparisonControls() {
  if(currentUser()?.role!=='student')return;
  const selected=read('comparison');
  document.querySelectorAll('.card').forEach(card=>{
    const link=card.querySelector('a[href^="#details/"]');
    const body=card.querySelector('.cardbody');
    if(!link||!body||body.querySelector('[data-compare]'))return;
    const id=link.getAttribute('href').split('/')[1],button=document.createElement('button');
    button.className='btn '+(selected.includes(id)?'primary':'ghost');button.dataset.compare=id;
    button.textContent=selected.includes(id)?'✓ Comparing':'＋ Compare';button.style.cssText='width:100%;margin-top:8px';
    body.appendChild(button);
  });
  if(location.hash==='#explore'&&!document.querySelector('[data-comparison-bar]')){
    const bar=document.createElement('div');bar.dataset.comparisonBar='';bar.className='panel';bar.style.cssText='position:sticky;bottom:16px;margin-top:18px;z-index:2;display:flex;justify-content:space-between;align-items:center';
    bar.innerHTML='<b>'+selected.length+' PG'+(selected.length===1?'':'s')+' selected for comparison</b><a class="btn primary" href="#comparison">Open comparison</a>';
    document.querySelector('.content')?.appendChild(bar);
  }
}
function comparison() {
  let ps=read('comparison').map(prop).filter(Boolean);
  let head=ps.map(p=>'<th><img src="'+p.images[0]+'" alt=""><h3>'+esc(p.name)+'</h3><p class="muted">'+esc(p.area)+'</p><button class="btn danger" data-compare-remove="'+p.id+'">Remove</button></th>').join('');
  let row=(label,fn)=>'<tr><td><b>'+label+'</b></td>'+ps.map(p=>'<td>'+fn(p)+'</td>').join('')+'</tr>';
  return shell('student','comparison','Compare PGs','<div class="welcome"><div><h1>Compare your shortlist.</h1><p>See the details side by side before you decide.</p></div><div style="display:flex;gap:8px"><a class="btn secondary" href="#explore">Add PGs</a>'+(ps.length?'<button class="btn ghost" data-compare-clear>Clear all</button>':'')+'</div></div>'+(ps.length?'<div class="panel comparison-wrap"><table class="table comparison-table"><tr><th>Details</th>'+head+'</tr>'+row('Monthly rent',p=>'<span class="price">'+esc(p.rent)+'</span>')+row('Sharing',p=>esc(p.sharing))+row('Gender',p=>esc(p.gender)+' PG')+row('Available beds',p=>p.beds)+row('Deposit',p=>esc(p.deposit))+row('Amenities',p=>p.amenities.map(esc).join(', '))+'<tr><td></td>'+ps.map(p=>'<td><a class="btn primary" href="#details/'+p.id+'">View details</a></td>').join('')+'</tr></table></div>':'<div class="panel empty">Select PGs from <a href="#explore" style="color:var(--b)">Explore PGs</a> to compare them side by side.</div>'));
}
function auth(reg) {
  const demoFields=reg?'':'<div class="demo-login"><p class="muted">Demo accounts are ready to use:</p><button type="button" class="btn secondary" data-demo-login="student">Sign in as Student</button><button type="button" class="btn secondary" data-demo-login="operator">Sign in as PG Operator</button></div>';
  return '<div class="auth"><aside class="aside"><a class="brand" style="color:#fff" href="#home"><b class="mark">⌂</b>PG Finder</a><div><div class="eyebrow" style="color:#8eafff">A calmer way to move</div><h1>Find a place that feels like yours.</h1><p>Explore thoughtful PG homes across Bengaluru, with clear details and real conversations.</p></div><small>Frontend prototype · localStorage powered</small></aside><main class="formwrap"><form class="form" id="auth-form"><a href="#home" class="muted">← Back home</a><h2 style="margin-top:32px">'+(reg?'Create your account':'Welcome back')+'</h2><p>'+(reg?'Start your search with a free PG Finder account.':'Sign in to continue your PG search.')+'</p>'+(reg?'<div class="field"><label>YOUR NAME</label><input name="name" required></div>':'')+'<div class="field"><label>EMAIL ADDRESS</label><input name="email" type="email" required value="'+(reg?'':'student@pgfinder.test')+'"></div><div class="field"><label>PASSWORD</label><input name="password" type="password" required minlength="6" value="'+(reg?'':'student123')+'"></div>'+(reg?'<div class="field"><label>I AM A</label><div class="role"><label><input type="radio" name="role" value="student" checked> Student</label><label><input type="radio" name="role" value="operator"> PG Operator</label></div></div>':'')+demoFields+'<button class="btn primary" style="width:100%">'+(reg?'Create account':'Sign in')+'</button><p style="text-align:center">'+(reg?'Already have an account?':'New to PG Finder?')+' <a href="#'+(reg?'login':'register')+'" style="color:var(--b)">'+(reg?'Log in':'Create account')+'</a></p><div class="tag">Demo student: student@pgfinder.test / student123<br>Demo operator: operator@pgfinder.test / operator123</div></form></main></div>';
}
function side(role,a) {
  let l=role==='student'?[['student','⌂','Overview'],['explore','⌕','Explore'],['favourites','♡','Favourites'],['bookings','▣','Bookings'],['messages','◌','Messages']]:[['operator','⌂','Overview'],['properties','▦','Properties'],['add-property','＋','Add property'],['enquiries','◒','Enquiries'],['operator-bookings','▣','Bookings'],['messages','◌','Messages']];
  return '<aside class="dashside"><a class="brand" href="#home"><b class="mark">⌂</b><span>PG Finder</span></a><nav>'+l.map(x=>'<a class="'+(a===x[0]?'active':'')+'" href="#'+x[0]+'">'+x[1]+' <span>'+x[2]+'</span></a>').join('')+'</nav><a href="#home" data-logout style="position:absolute;bottom:18px;left:14px">↪ <span>Log out</span></a></aside>'
}
function shell(role,a,title,body) {
  let u=currentUser();
  return '<div>'+side(role,a)+'</div><main class="dashmain"><header class="dashhead"><h3>'+title+'</h3><b>'+esc(u?.name||'Guest')+'</b></header><div class="content">'+body+'</div></main>'
}
function stats(role) {
  let u=currentUser(),b=read('bookings').filter(x=>role==='operator'?x.operatorId===u.id:x.studentId===u.id),p=read('properties').filter(x=>role==='operator'?x.operatorId===u.id:true),v=role==='operator'?[p.length,p.reduce((n,x)=>n+x.beds,0),read('enquiries').filter(x=>x.operatorId===u.id&&x.status==='Pending').length,b.filter(x=>x.status==='Confirmed').length]:[read('favourites').filter(x=>x.userId===u.id).length,read('enquiries').filter(x=>x.studentId===u.id&&x.status==='Pending').length,b.filter(x=>x.status==='Pending').length,b.filter(x=>x.status==='Confirmed').length];
  return '<div class="stats">'+['Properties / saved','Available / active','Enquiries / requests','Confirmed bookings'].map((x,i)=>'<div class="stat"><small>'+x+'</small><div class="num">'+v[i]+'</div></div>').join('')+'</div>'
}
function dash(role) {
  let u=currentUser(),op=role==='operator',p=read('properties').filter(x=>op?x.operatorId===u.id:true);
  return shell(role,role,'Overview','<div class="welcome"><div><h1>'+(op?'Good morning, ':'Welcome back, ')+u.name.split(' ')[0]+' 👋</h1><p>'+(op?'Here is what is happening with your properties today.':'Your next comfortable stay is closer than you think.')+'</p></div><a class="btn primary" href="#'+(op?'add-property':'explore')+'">'+(op?'+ Add a property':'⌕ Explore PGs')+'</a></div>'+stats(role)+'<div class="dashgrid"><section class="panel"><div class="panel-head"><h3>'+(op?'Your properties':'Recommended for you')+'</h3><a href="#'+(op?'properties':'explore')+'" style="color:var(--b)">View all →</a></div><div class="grid">'+p.slice(0,3).map(card).join('')+'</div></section><section class="panel"><h3>'+(op?'Recent enquiries':'Recently viewed')+'</h3><div class="empty">Your activity will appear here.</div></section></div>')
}
function explore() {
  return shell('student','explore','Explore PGs','<div class="welcome"><div><h1>Find your next home.</h1><p>Browse '+read('properties').length+' stays across Bengaluru.</p></div><a class="btn secondary" href="#favourites">View favourites</a></div><div class="panel"><div class="filters"><input class="filter" id="q" placeholder="⌕ Search area or PG name"><select class="filter" id="area"><option value="">All areas</option>'+[...new Set(read('properties').map(p=>p.area))].map(x=>'<option>'+x+'</option>').join('')+'</select><select class="filter" id="sharing"><option value="">Any sharing</option><option>Single sharing</option><option>Double sharing</option><option>Triple sharing</option><option>Four sharing</option></select><select class="filter" id="gender"><option value="">Any gender</option><option>Boys</option><option>Girls</option><option>Co-ed</option></select><select class="filter" id="sort"><option value="">Most relevant</option><option value="low">Price low to high</option><option value="high">Price high to low</option></select></div><div class="checkrow">'+['AC','Wi-Fi','Food included','Laundry','Attached bathroom'].map(x=>'<label><input type="checkbox" value="'+x+'">'+x+'</label>').join('')+'<button class="btn ghost" id="clear">Clear all</button></div></div><div id="results" class="grid" style="margin-top:18px"></div>')
}
function results() {
  let q=($('#q')?.value||'').toLowerCase(),a=$('#area')?.value,s=$('#sharing')?.value,g=$('#gender')?.value,o=$('#sort')?.value,c=[...document.querySelectorAll('.checkrow input:checked')].map(x=>x.value),p=read('properties').filter(x=>x.active&&(!q||(x.name+' '+x.area).toLowerCase().includes(q))&&(!a||x.area===a)&&(!s||x.sharing===s)&&(!g||x.gender===g)&&c.every(y=>x.amenities.includes(y)));
  if(o==='low')p.sort((x,y)=>parseInt(x.rent.replace(/\\D/g,''))-parseInt(y.rent.replace(/\\D/g,'')));
  if(o==='high')p.sort((x,y)=>parseInt(y.rent.replace(/\\D/g,''))-parseInt(x.rent.replace(/\\D/g,'')));
  $('#results').innerHTML=p.length?p.map(card).join(''):'<div class="empty" style="grid-column:1/-1">No homes match those filters.</div>'
}
function details(id) {
  let p=prop(id);
  return shell('student','explore','Property details','<div class="detail"><div><div class="gallery">'+p.images.map(x=>'<img src="'+x+'" alt="">').join('')+'</div><div class="panel" style="margin-top:18px"><h3>About this home</h3><p class="muted" style="line-height:1.7;margin-top:12px">'+esc(p.description)+'</p><h3 style="margin-top:22px">What you get</h3><div class="amenities">'+p.amenities.map(x=>'<div class="amenity">✓ '+esc(x)+'</div>').join('')+'</div></div></div><div><div class="panel"><span class="status accepted">● '+p.beds+' beds available</span><h1 style="margin-top:14px">'+esc(p.name)+'</h1><p class="muted" style="margin-top:8px">⌖ '+esc(p.address)+'</p><div class="price" style="font-size:25px;margin-top:20px">'+p.rent+'<small> / month</small></div><p class="muted">Deposit '+p.deposit+' · '+p.sharing+'</p><div style="display:flex;gap:8px;margin-top:20px"><button class="btn primary" data-modal="booking" data-pg="'+p.id+'">Request booking</button><button class="btn secondary" data-modal="enquiry" data-pg="'+p.id+'">Enquire</button></div></div><div class="panel" style="margin-top:18px"><h3>Operator</h3><p style="margin-top:9px"><b>'+p.operatorName+'</b><br><span class="muted">Usually replies within an hour</span></p><a class="btn secondary" style="margin-top:15px" href="tel:'+p.operatorPhone+'">☎ Call operator</a></div></div></div>')
}
function modal(type,id) {
  let p=prop(id);
  if(type==='counter') {
    let b=read('bookings').find(x=>x.id===id);
    return '<div class="modalbg" id="modal"><form class="modal" id="counter-form" data-booking="'+id+'"><div class="modalhead"><div><h3>Make a counteroffer</h3><p class="muted">'+esc(b.propertyName)+'</p></div><button type="button" class="close" data-close>×</button></div><div class="field"><label>OFFERED MONTHLY RENT</label><input name="offeredRent" required placeholder="₹13,500"></div><div class="field"><label>MESSAGE</label><textarea name="message" required placeholder="Explain your offer..."></textarea></div><button class="btn primary" style="width:100%">Send counteroffer</button></form></div>'
  }if(type==='reply') {
    let q=read('enquiries').find(x=>x.id===id);
    return '<div class="modalbg" id="modal"><form class="modal" id="reply-form" data-enquiry="'+id+'"><div class="modalhead"><div><h3>Reply to enquiry</h3><p class="muted">'+esc(q.studentName)+' · '+esc(q.propertyName)+'</p></div><button type="button" class="close" data-close>×</button></div><div class="field"><label>REPLY</label><textarea name="message" required placeholder="Write your reply..."></textarea></div><button class="btn primary" style="width:100%">Send reply</button></form></div>'
  }return '<div class="modalbg" id="modal"><form class="modal" id="'+type+'-form" data-pg="'+id+'"><div class="modalhead"><div><h3>'+(type==='booking'?'Request a booking':'Send an enquiry')+'</h3><p class="muted">'+esc(p.name)+'</p></div><button type="button" class="close" data-close>×</button></div>'+(type==='booking'?'<div class="field"><label>PREFERRED MOVE-IN DATE</label><input name="moveIn" type="date" required></div><div class="field"><label>PREFERRED SHARING</label><select name="sharing"><option>'+p.sharing+'</option><option>Single sharing</option><option>Double sharing</option></select></div><div class="field"><label>OFFERED MONTHLY RENT</label><input name="offeredRent" value="'+esc(p.rent)+'" required></div>':'<div class="field"><label>YOUR BUDGET</label><input name="budget" placeholder="₹15,000"></div>')+'<div class="field"><label>MESSAGE</label><textarea name="message" required placeholder="Tell the operator what you are looking for..."></textarea></div><button class="btn primary" style="width:100%">Submit</button></form></div>'
}
function listing(type) {
  let u=currentUser(),d=type==='favourites'?read('favourites').filter(x=>x.userId===u.id).map(x=>prop(x.propertyId)).filter(Boolean):read('bookings').filter(x=>x.studentId===u.id);
  return shell('student',type,'My '+type,'<div class="welcome"><div><h1>'+(type==='favourites'?'Your shortlist.':'Your booking requests.')+'</h1><p>Keep every update in one place.</p></div></div>'+(type==='favourites'?(d.length?'<div class="grid">'+d.map(card).join('')+'</div>':'<div class="panel empty">No saved homes yet. <a href="#explore" style="color:var(--b)">Explore PGs</a></div>'):'<div class="panel"><table class="table"><tr><th>Property</th><th>Move-in</th><th>Sharing</th><th>Rent</th><th>Status</th><th>Actions</th></tr>'+(d.length?d.map(x=>'<tr><td>'+esc(x.propertyName)+'</td><td>'+esc(x.moveIn||'—')+'</td><td>'+esc(x.sharing||'—')+'</td><td>'+esc(x.currentOffer||x.offeredRent||'—')+'</td><td><span class="status '+String(x.status).toLowerCase()+'">'+x.status+'</span></td><td>'+(x.status==='Negotiation'?'<button class="btn secondary" data-book-action="accept-offer" data-booking="'+x.id+'">Accept</button> <button class="btn danger" data-book-action="reject" data-booking="'+x.id+'">Reject</button>':x.status==='Accepted'?'<button class="btn primary" data-book-action="confirm" data-booking="'+x.id+'">Confirm booking</button>':x.status==='Pending'?'<button class="btn danger" data-book-action="cancel" data-booking="'+x.id+'">Cancel</button>':'')+'</td></tr>').join(''):'<tr><td colspan="6" class="empty">No booking requests yet.</td></tr>')+'</table></div>'))
}
function operator(r) {
  let u=currentUser(),ps=read('properties').filter(p=>p.operatorId===u.id);
  if(r==='properties')return shell('operator','properties','Properties','<div class="welcome"><div><h1>Your properties.</h1><p>Keep availability up to date.</p></div><a class="btn primary" href="#add-property">+ Add property</a></div><div class="grid">'+ps.map(p=>card(p)+'<button class="btn danger" data-del="'+p.id+'">Delete property</button>').join('')+'</div>');
  if(r==='add-property')return shell('operator','add-property','Add a property','<form class="panel" id="property-form"><div class="filters"><div class="field"><label>PG NAME</label><input name="name" required></div><div class="field"><label>LOCALITY</label><input name="area" required></div><div class="field"><label>MONTHLY RENT</label><input name="rent" required placeholder="₹15,000"></div><div class="field"><label>DEPOSIT</label><input name="deposit" required placeholder="₹25,000"></div></div><div class="filters"><div class="field"><label>GENDER</label><select name="gender"><option>Co-ed</option><option>Girls</option><option>Boys</option></select></div><div class="field"><label>SHARING</label><select name="sharing"><option>Single sharing</option><option>Double sharing</option><option>Triple sharing</option></select></div><div class="field"><label>AVAILABLE BEDS</label><input name="beds" type="number" value="10" required></div><div class="field"><label>PHONE</label><input name="phone" required></div></div><div class="field"><label>ADDRESS</label><input name="address" required></div><div class="field"><label>DESCRIPTION</label><textarea name="description" required></textarea></div><div class="field"><label>AMENITIES, COMMA SEPARATED</label><input name="amenities" value="Wi-Fi, Food included, Laundry"></div><div class="field"><label>PROPERTY IMAGES</label><input name="images" type="file" accept="image/*" multiple><small class="muted">Select one or more images for the gallery.</small></div><button class="btn primary">Publish property</button></form>');
  let k=r==='enquiries'?'enquiries':'bookings',d=read(k).filter(x=>x.operatorId===u.id);
  return shell('operator',r,r==='enquiries'?'Enquiries':'Bookings','<div class="welcome"><div><h1>'+r+'</h1><p>Respond quickly and keep every stay moving.</p></div></div><div class="panel"><table class="table"><tr><th>Student</th><th>Property</th><th>Details</th><th>Status</th><th>Actions</th></tr>'+(d.length?d.map(x=>'<tr><td>'+esc(x.studentName)+'</td><td>'+esc(x.propertyName)+'</td><td>'+esc(x.message||x.moveIn||x.budget||'—')+'</td><td><span class="status '+String(x.status).toLowerCase()+'">'+x.status+'</span></td><td>'+ (k==='enquiries'?'<button class="btn secondary" data-modal="reply" data-enquiry="'+x.id+'">Reply</button>':'<button class="btn secondary" data-modal="counter" data-booking="'+x.id+'">Counteroffer</button> <button class="btn primary" data-book-action="accept" data-booking="'+x.id+'">Accept</button> <button class="btn danger" data-book-action="reject" data-booking="'+x.id+'">Reject</button>')+'</td></tr>').join(''):'<tr><td colspan="5" class="empty">Nothing here yet.</td></tr>')+'</table></div>')
}
function messages() {
  let u=currentUser(),other=u.role==='student'?'op-demo':'student-demo',o=read('users').find(x=>x.id===other),m=read('messages').filter(x=>(x.from===u.id&&x.to===other)||(x.to===u.id&&x.from===other));
  return shell(u.role,'messages','Messages','<div class="welcome"><div><h1>Your conversations.</h1><p>Keep questions and answers in one place.</p></div></div><div class="panel chat"><div class="convos"><div class="convo"><b>'+esc(o?.name)+'</b><p class="muted">Conversation about a PG</p></div></div><div class="chatwin"><div class="convo"><b>'+esc(o?.name)+'</b></div><div class="messages">'+(m.map(x=>'<div class="bubble '+(x.from===u.id?'mine':'theirs')+'">'+esc(x.text)+'</div>').join('')||'<div class="empty">Say hello to start.</div>')+'</div><form class="chatinput" id="message-form" data-to="'+other+'"><input name="text" required placeholder="Write a message..."><button class="btn primary">Send</button></form></div></div>')
}
function render() {
  let r=rt(),u=currentUser();
  if(r==='home')$('#app').innerHTML=home();
  else if(r==='login'||r==='register')$('#app').innerHTML=auth(r==='register');
  else if(!u) {
    location.hash='#login';
    return
  }else if(r==='student'||r==='operator') {
    if(u.role!==r) {
      location.hash='#'+u.role;
      return
    }$('#app').innerHTML=dash(r)
  }else if(r==='explore') {
    $('#app').innerHTML=explore();
    results()
  }else if(r.indexOf('details/')===0)$('#app').innerHTML=details(r.split('/')[1]);
  else if(r==='favourites'||r==='bookings')$('#app').innerHTML=listing(r);
  else if(r==='comparison')$('#app').innerHTML=comparison();
  else if(r==='messages')$('#app').innerHTML=messages();
  else if(['properties','add-property','enquiries','operator-bookings'].includes(r)) {
    if(u.role!=='operator') {
      location.hash='#'+u.role;
      return
    }$('#app').innerHTML=operator(r)
  }else location.hash='#home';
  decorateComparisonControls()
}
document.addEventListener('click',e=> {
  let cmp=e.target.closest('[data-compare]');if(cmp) {
    let a=read('comparison'),id=cmp.dataset.compare,i=a.indexOf(id);
    if(i>=0)a.splice(i,1);else if(a.length>=3)return toast('Compare up to 3 PGs at a time');else a.push(id);
    write('comparison',a);toast(i>=0?'Removed from comparison':'Added to comparison');render();return
  }
  let removeCmp=e.target.closest('[data-compare-remove]');if(removeCmp) {
    write('comparison',read('comparison').filter(id=>id!==removeCmp.dataset.compareRemove));render();toast('Removed from comparison');return
  }
  if(e.target.closest('[data-compare-clear]')) {write('comparison',[]);render();toast('Comparison cleared');return}
  let f=e.target.closest('[data-fav]');if(f) {
    let u=currentUser();if(!u) {
      location.hash='#login';return
    }let a=read('favourites'),i=a.findIndex(x=>x.userId===u.id&&x.propertyId===f.dataset.fav);i<0?a.push( {
      id:uid('fav'),userId:u.id,propertyId:f.dataset.fav
    }):a.splice(i,1);write('favourites',a);toast(i<0?'Saved to favourites':'Removed from favourites');render()
  }if(e.target.closest('[data-logout]')) {
    clearSession();location.hash='#home'
  }let demo=e.target.closest('[data-demo-login]');if(demo) {
    let demoUser=read('users').find(x=>x.role===demo.dataset.demoLogin);if(demoUser) {
      setSession(demoUser.id);location.hash='#'+demoUser.role
    }
  }let m=e.target.closest('[data-modal]');if(m)document.body.insertAdjacentHTML('beforeend',modal(m.dataset.modal,m.dataset.pg||m.dataset.enquiry||m.dataset.booking));if(e.target.closest('[data-close]'))$('#modal')?.remove();let d=e.target.closest('[data-del]');if(d&&confirm('Delete this property?')) {
    write('properties',read('properties').filter(p=>p.id!==d.dataset.del));render();toast('Property deleted')
  }let ba=e.target.closest('[data-book-action]');if(ba) {
    let a=read('bookings'),x=a.find(v=>v.id===ba.dataset.booking),action=ba.dataset.bookAction;if(x) {
      if(action==='accept') {
        x.status='Accepted';x.currentOffer=x.offeredRent;notify(x.studentId,'Booking accepted',x.propertyName+' was accepted at '+x.currentOffer)
      }if(action==='reject') {
        x.status='Rejected';notify(x.studentId,'Booking rejected',x.propertyName+' was rejected')
      }if(action==='cancel') {
        x.status='Cancelled';notify(x.operatorId,'Booking cancelled',x.propertyName+' was cancelled by '+currentUser().name)
      }if(action==='accept-offer') {
        x.status='Accepted';notify(x.operatorId,'Counteroffer accepted',x.propertyName+' was accepted at '+x.currentOffer)
      }if(action==='confirm') {
        x.status='Confirmed';let p=prop(x.propertyId);if(p&&p.beds>0) {
          p.beds-=1;write('properties',read('properties').map(v=>v.id===p.id?p:v))
        }notify(x.operatorId,'Booking confirmed',x.propertyName+' is confirmed')
      }write('bookings',a);render();toast('Booking updated')
    }
  }if(e.target.id==='clear') {
    document.querySelectorAll('.filter').forEach(x=>x.value='');document.querySelectorAll('.checkrow input').forEach(x=>x.checked=false);results()
  }
});

document.addEventListener('input',e=> {
  if(['q','area','sharing','gender','sort'].includes(e.target.id))results()
});
document.addEventListener('change',e=> {
  if(e.target.closest('.checkrow'))results()
});

const fileData=files=>Promise.all([...files].map(file=>new Promise(resolve=> {
  let r=new FileReader();r.onload=()=>resolve(r.result);r.readAsDataURL(file)
})));

document.addEventListener('submit',async e=> {
  e.preventDefault();let f=e.target,d=Object.fromEntries(new FormData(f)),u=currentUser();if(f.id==='hero-search') {
    location.hash='#explore';setTimeout(()=> {
      $('#q').value=d.q;$('#sharing').value=d.sharing;results()
    },30);return
  }if(f.id==='auth-form') {
    let a=read('users');if(rt()==='login') {
      let x=a.find(v=>v.email===d.email&&v.password===d.password);if(!x)return toast('Email or password is incorrect');setSession(x.id);location.hash='#'+x.role
    }else {
      if(a.some(v=>v.email===d.email))return toast('Email already registered');let x= {
        id:uid('user'),...d
      };a.push(x);write('users',a);setSession(x.id);location.hash='#'+x.role
    }return
  }if(f.id==='counter-form') {
    let a=read('bookings'),x=a.find(v=>v.id===f.dataset.booking);x.currentOffer=d.offeredRent;x.status='Negotiation';x.counterMessage=d.message;x.offerHistory=x.offerHistory||[];x.offerHistory.push( {
      by:u.role,amount:d.offeredRent,message:d.message,createdAt:Date.now()
    });write('bookings',a);notify(x.studentId,'Counteroffer received',x.propertyName+' counteroffer: '+d.offeredRent);$('#modal')?.remove();toast('Counteroffer sent');render();return
  }if(f.id==='reply-form') {
    let a=read('enquiries'),x=a.find(v=>v.id===f.dataset.enquiry);x.reply=d.message;x.status='Replied';write('enquiries',a);let msgs=read('messages');msgs.push( {
      id:uid('msg'),from:u.id,to:x.studentId,text:d.message,createdAt:Date.now(),enquiryId:x.id
    });write('messages',msgs);notify(x.studentId,'Operator replied',d.message);$('#modal')?.remove();toast('Reply sent');render();return
  }if(f.id==='booking-form'||f.id==='enquiry-form') {
    let p=prop(f.dataset.pg),k=f.id==='booking-form'?'bookings':'enquiries',a=read(k),entry= {
      id:uid(k),studentId:u.id,studentName:u.name,operatorId:p.operatorId,propertyId:p.id,propertyName:p.name,status:'Pending',createdAt:Date.now(),...d
    };if(k==='bookings')entry.offerHistory=[ {
      by:'student',amount:d.offeredRent,message:d.message,createdAt:Date.now()
    }];a.unshift(entry);write(k,a);if(f.id==='enquiry-form') {
      let msgs=read('messages');msgs.push( {
        id:uid('msg'),from:u.id,to:p.operatorId,text:d.message,createdAt:Date.now(),enquiryId:a[0].id
      });write('messages',msgs)
    }notify(p.operatorId,'New request',u.name+' contacted you about '+p.name);$('#modal')?.remove();toast('Request sent');render();return
  }if(f.id==='property-form') {
    let images=f.elements.images.files.length?await fileData(f.elements.images.files):[im,im,im];let p= {
      id:uid('pg'),...d,beds:+d.beds,amenities:d.amenities.split(',').map(x=>x.trim()),images,operatorId:u.id,operatorName:u.name,operatorPhone:d.phone,active:true,createdAt:Date.now()
    };delete p.images.files;write('properties',[p,...read('properties')]);location.hash='#properties';toast('Property published');return
  }if(f.id==='message-form') {
    let a=read('messages');a.push( {
      id:uid('msg'),from:u.id,to:f.dataset.to,text:d.text,createdAt:Date.now()
    });write('messages',a);notify(f.dataset.to,'New message',u.name+' sent you a message');render();toast('Message sent')
  }
});
window.addEventListener('hashchange',render);
render();
