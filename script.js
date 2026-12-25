const day=864e5,now=Date.now(),$=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const R=(id,title,rent,area,type,lat,lng,x)=>({id,title,rent,area,type,lat,lng,dep:rent,info:'Electricity as per meter, water included, bed and table',ok:true,checked:now-3*day,phone:'',...x});
let D={rooms:[R(1,'Single room',3000,'Gole ka Mandir','Boys',26.235,78.205,{feat:true}),R(2,'Sharing room',2200,'Thatipur','Boys',26.215,78.207),R(3,'1 room set',4500,'City Center','Family',26.205,78.19),R(4,'Girls PG room',3500,'Govindpuri','Girls',26.21,78.215)],saved:[],req:[],rep:[],rev:[],mates:[{t:'Roommate wanted in Thatipur, share ₹1,500 (example)'}],serv:[{k:'Mess',n:'Example mess, ₹2,500/month'},{k:'Tiffin',n:'Example tiffin, ₹70/meal'},{k:'Laundry',n:'Example laundry, ₹15 per item'}]};
try{D=JSON.parse(localStorage.rd)||D}catch(e){}
let user=null,view='home',cur=0,f={q:'',type:'',sort:'new'},msg='',tab='dash';
const save=()=>{try{localStorage.rd=JSON.stringify(D)}catch(e){msg='Data could not be saved in this browser.'}};
const km=r=>Math.hypot((r.lat-26.23)*111,(r.lng-78.21)*100).toFixed(1);
const live=r=>r.ok&&!r.rented&&now-r.checked<10*day;
function go(v,id){view=v;cur=id??cur;draw();scrollTo(0,0)}
const B=(t,a,c='')=>`<button class="${c}" onclick="${a}">${t}</button>`;
const inp=(id,ph,t='text')=>`<input id="${id}" type="${t}" placeholder="${ph}" aria-label="${ph}">`;
const val=id=>$(id).value.trim();
function login(role){
 if(role=='admin'){if(val('pw')!='admin123')return say('Incorrect password')}else if(!/^\d{10}$/.test(val('ph')))return say('Enter a 10-digit number');
 user={role,id:role=='admin'?'team':val('ph')};go(role=='customer'?'home':role)}
function say(t){msg=t;const e=$('msg');if(e)e.textContent=t}
function need(){if(user)return true;msg='Please log in first';go('login');return false}
function fav(id){const i=D.saved.indexOf(id);i<0?D.saved.push(id):D.saved.splice(i,1);save();draw()}
function card(r){return `<div class="card">${r.img?`<img class="ph" src="${esc(r.img)}" alt="Room photo">`:'<svg class="ph" viewBox="0 0 260 140" aria-hidden="true" style="border:0;background:var(--line)"><path d="M70 70 130 28l60 42v55H70z" fill="var(--card)"/><path d="M60 74 130 24l70 50" fill="none" stroke="var(--acc)" stroke-width="8"/><path d="M115 125V90h30v35z" fill="var(--brand)"/><path d="M82 82h20v18H82zM158 82h20v18h-20z" fill="var(--brand)" opacity=".5"/></svg>'}
<b>${esc(r.title)}</b>${r.feat?' <span class="warn">Featured</span>':''}<div class="price">₹${esc(r.rent)}/month</div>
<div class="m">${esc(r.area)}, ${esc(r.type)}, about ${km(r)} km from MITS<br>${r.ok?'Verified':'Verification pending'}, checked ${Math.floor((now-r.checked)/day)} days ago</div>
<div class="row">${B('Details',`go('detail',${r.id})`,'p')}<button class="p plus" aria-label="Save room" onclick="fav(${r.id})">${D.saved.includes(r.id)?'✓':'+'}</button></div></div>`}
function list(){let q=f.q.toLowerCase(),max=+(q.replace(/,/g,'').match(/\d{3,}/)||[0])[0],type=f.type||(/girl/.test(q)?'Girls':/boy/.test(q)?'Boys':/family/.test(q)?'Family':'');
 q=q.replace(/[\d,]+|girls?|boys?|family|tak|room|ke|paas|mits|under/g,' ').split(/\s+/).filter(Boolean);
 let a=D.rooms.filter(r=>live(r)&&(!type||r.type==type)&&(!max||r.rent<=max)&&q.every(w=>(r.title+' '+r.area).toLowerCase().includes(w)));
 return a.sort((x,y)=>(!!y.feat-!!x.feat)||(f.sort=='rent'?x.rent-y.rent:f.sort=='km'?km(x)-km(y):y.id-x.id))}
const grid=a=>`<div class="grid">${a.map(card).join('')||'<p>No rooms found. Try changing the filters.</p>'}</div>`;
const opt=(a,s)=>a.map(([v,t])=>`<option value="${v}"${v==s?' selected':''}>${t}</option>`).join('');
const dest=r=>{const n=user&&D.req.some(q=>q.room==r.id&&q.by==user.id&&q.conf)?6:3;return (+r.lat).toFixed(n)+','+(+r.lng).toFixed(n)};
function detail(){const r=D.rooms.find(r=>r.id==cur),revs=D.rev.filter(v=>v.room==cur),visited=user&&D.req.some(q=>q.room==cur&&q.by==user.id&&q.done);
 const text=encodeURIComponent('I would like to visit this room: '+r.title+', '+r.area);
 return `${B('← Back',"go('home')")}<div class="grid">${card(r)}<div class="card"><p>Deposit: ₹${esc(r.dep)}<br>${esc(r.info)}</p>
<p class="warn">Never pay an advance before seeing the room.</p>
<div class="row">${B('Visit request',`visit()`,'p')}${user?`<a class="btn" target="_blank" rel="noopener" href="https://wa.me/${r.phone?'91'+esc(r.phone):''}?text=${text}">WhatsApp</a>`:B('Log in for WhatsApp',"go('login')")}
<a class="btn" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${dest(r)}">Get directions</a>${B('Report','report()')}</div><p class="m">Directions show the approximate area. The exact location is shared after your visit is confirmed.</p><p id="msg" class="warn">${esc(msg)}</p>
<h3>Reviews</h3>${revs.map(v=>`<p>${esc(v.t)}</p>`).join('')||'<p class="m">No reviews yet.</p>'}${visited?inp('rv','Your review')+B('Submit review','review()'):'<p class="m">Only visitors can write a review.</p>'}</div></div>`}
function visit(){if(!need())return;if(!D.req.some(q=>q.room==cur&&q.by==user.id))D.req.push({room:cur,by:user.id});save();say('Visit request received (demo).')}
function report(){if(!need())return;D.rep.push({room:cur,by:user.id});save();say('Report submitted.')}
function review(){if(!val('rv'))return;D.rev.push({room:cur,t:val('rv')});save();draw()}
function add(){const [t,rent,area,lat,lng,ph]=['t','rent','area','lat','lng','op'].map(val);
 if(!t||!(rent>0)||!area||!(lat>26.1&&lat<26.3)||!(lng>78.1&&lng<78.3)||!/^\d{10}$/.test(ph))return say('Fill all fields: a Gwalior latitude, longitude and 10-digit number.');
 if(!$('perm').checked)return say('The owner’s permission is required.');
 const put=img=>{D.rooms.push(R(Date.now(),t,+rent,area,val('ty'),+lat,+lng,{ok:false,phone:ph,owner:user.id,img}));save();msg='Room added. It will appear after admin verification.';draw()};
 const file=$('pic').files[0];if(!file)return put();
 const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=500;c.height=im.height*500/im.width;c.getContext('2d').drawImage(im,0,0,c.width,c.height);put(c.toDataURL('image/jpeg',.6))};im.onerror=()=>say('This photo could not be opened.');im.src=URL.createObjectURL(file)}
const form=()=>`<div class="card box"><h3>Add a room</h3>${inp('t','Room title')}${inp('rent','Rent per month','number')}${inp('area','Area')}<select id="ty" aria-label="Kiske liye">${opt([['Boys','Boys'],['Girls','Girls'],['Family','Family']])}</select>${inp('lat','Latitude, e.g. 26.22','number')}${inp('lng','Longitude, e.g. 78.20','number')}${inp('op','Owner mobile','tel')}<label>Photo<input id="pic" type="file" accept="image/*"></label><label><input id="perm" type="checkbox" style="width:auto;min-height:0"> I have the owner’s permission</label><br>${B('Save room','add()','p')}<p id="msg" class="warn">${esc(msg)}</p></div>`;
function act(id,k){const r=D.rooms.find(r=>r.id==id);if(k=='ok'){r.ok=true;r.checked=Date.now()}else if(k=='fresh'){r.checked=Date.now();r.rented=false}else r[k]=!r[k];save();draw()}
const manage=(r,admin)=>`<div class="card"><b>${esc(r.title)}</b>, ${esc(r.area)}<div class="m">${r.rented?'Rented':r.ok?'Verified':'Pending'}, reports: ${D.rep.filter(x=>x.room==r.id).length}</div><div class="row">${B('Still available',`act(${r.id},'fresh')`)}${B(r.rented?'Rented ✓':'Mark as rented',`act(${r.id},'rented')`)}${admin?B('Verify',`act(${r.id},'ok')`,'p')+B(r.feat?'Remove featured':'Make featured',`act(${r.id},'feat')`)+B('Hide',`hide(${r.id})`):''}</div></div>`;
function hide(id){const r=D.rooms.find(r=>r.id==id);r.ok=false;save();draw()}
function conf(i){D.req[i].conf=true;save();draw()}
function done(i){D.req[i].done=true;save();draw()}
function post(){if(!need()||!val('mt'))return;D.mates.unshift({t:val('mt')});save();draw()}
function draw(){
 $('h').innerHTML='<b>RoomDhoondo</b>'+[['home','Rooms'],['saved','Saved'],['mates','Roommate'],['serv','Services']].map(([v,t])=>B(t,`go('${v}')`,view==v?'p':'')).join('')+(user&&user.role!='customer'?B('Panel',`go('${user.role}')`):'')+B(user?'Logout':'Login',"user=null;go('login')");
 let h='';
 if(view=='login')h=`<div class="box card"><h1>Find your room</h1><p class="m">Customer login (demo: any 10 digits)</p>${inp('ph','Mobile number','tel')}<div class="row">${B('Login',"login('customer')",'p')}${B('Continue without login',"go('home')")}</div><p id="msg" class="warn">${esc(msg)}</p><div class="row">${B('Owner login',"go('olog')")}${B('Admin login',"go('alog')")}</div></div>`;
 if(view=='olog')h=`<div class="box card"><h1>Owner login</h1>${inp('ph','Mobile number','tel')}${B('Login',"login('owner')",'p')}<p id="msg" class="warn"></p></div>`;
 if(view=='alog')h=`<div class="box card"><h1>Admin login</h1><p class="m">Demo password: admin123</p>${inp('pw','Password','password')}${B('Login',"login('admin')",'p')}<p id="msg" class="warn"></p></div>`;
 if(view=='home')h=`<section class="hero"><p>${user?'Welcome back':'Welcome'}</p><h1>Find a room you can rely on</h1><p>Browse rental rooms in Gwalior, request a visit and find nearby mess services.</p><div class="row">${B('Browse rooms',"$('list').scrollIntoView()",'p')}${B('List your room',"go('olog')")}</div><div class="row"><span class="pill">Team verified listings</span><span class="pill">Free visit request</span><span class="pill">Visit before paying</span></div></section>
<h2 id="list">Rooms</h2><div class="row"><input id="q" aria-label="Search" placeholder="e.g. boys under 3000 Thatipur" value="${esc(f.q)}" onchange="f.q=this.value;draw()"><select aria-label="Type" onchange="f.type=this.value;draw()">${opt([['','All'],['Boys','Boys'],['Girls','Girls'],['Family','Family']],f.type)}</select><select aria-label="Sort" onchange="f.sort=this.value;draw()">${opt([['new','Newest first'],['rent','Lowest rent'],['km','Nearest first']],f.sort)}</select>${B('Search','draw()','p')}</div><div class="row" style="margin-top:12px">${['','Boys','Girls','Family'].map(t=>B(t||'All',`f.type='${t}';draw()`,f.type==t?'p':'')).join('')}</div>${grid(list())}
<h2>How it works</h2><div class="grid">${[['1. Choose a room','Filter by area, rent and tenant type.'],['2. Request a visit','Agree on a time with our team or the owner.'],['3. Visit, then decide','Pay only after you have seen the room.']].map(([t,d])=>`<div class="card step"><h3>${t}</h3><p>${d}</p></div>`).join('')}</div>
<h2>More than rooms</h2><div class="grid"><div class="card step"><h3>Mess and tiffin</h3><p>Food options near you.</p>${B('View',"go('serv')",'p')}</div><div class="card step"><h3>Roommate</h3><p>Find someone to share the rent.</p>${B('Search',"go('mates')",'p')}</div><div class="card step"><h3>Have a vacant room?</h3><p>List it with us.</p>${B('Owner login',"go('olog')",'p')}</div></div>`;
 if(view=='saved')h='<h1>Saved rooms</h1>'+grid(D.rooms.filter(r=>D.saved.includes(r.id)));
 if(view=='detail')h=detail();
 if(view=='mates')h=`<h1>Roommate finder</h1>${inp('mt','Area, budget, boys or girls (no phone numbers)')}${B('Post','post()','p')}<div class="grid">${D.mates.map(x=>`<div class="card">${esc(x.t)}</div>`).join('')}</div>`;
 if(view=='serv')h=`<h1>Mess, tiffin and laundry</h1><div class="grid">${D.serv.map(s=>`<div class="card"><b>${s.k}</b><p>${esc(s.n)}</p></div>`).join('')}</div><p class="m">Shops and local offers are coming soon.</p>`;
 if((view=='owner'||view=='admin')&&user?.role==view){const ad=view=='admin',mine=ad?D.rooms:D.rooms.filter(r=>r.owner==user.id),ids=mine.map(r=>r.id),rq=D.req.map((q,i)=>({...q,i})).filter(q=>ids.includes(q.room));
 const tabs=[['dash','Dashboard'],['rooms','Rooms'],['add','Add room'],['req','Visit requests']];
 const body={dash:`<div class="grid">${[['Total rooms',mine.length],['Verified',mine.filter(r=>r.ok).length],['Visit requests',rq.length],['Reports',D.rep.filter(x=>ids.includes(x.room)).length]].map(([t,n])=>`<div class="card">${t}<div class="num">${n}</div></div>`).join('')}</div>`,
 rooms:`<div class="grid">${mine.map(r=>manage(r,ad)).join('')||'<p>No rooms yet.</p>'}</div>`,add:form(),
 req:rq.map(q=>`<p class="card">${ad?esc(q.by)+': ':''}${esc(mine.find(r=>r.id==q.room).title)} ${q.done?'(visited)':ad?(q.conf?'':B('Confirm visit',`conf(${q.i})`))+B('Mark visited',`done(${q.i})`):''}</p>`).join('')||'<p>No requests yet.</p>'};
 h=`<div class="dash"><nav class="side">${tabs.map(([k,t])=>B(t,`tab='${k}';draw()`,tab==k?'p':'')).join('')}</nav><div><h1>${tabs.find(t=>t[0]==tab)[1]}</h1>${body[tab]}</div></div>`}
 if(view=='help')h='<div class="box card"><h1>Help</h1><p>Open Details on any room to request a visit.</p><p>Use Report to flag a wrong listing.</p><p class="warn">Never pay before seeing the room.</p></div>';
 $('m').innerHTML=h;msg=''}
draw();
