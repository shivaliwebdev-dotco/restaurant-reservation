const STORAGE_KEY = "tableThymeReservationsV1";
const WAIT_KEY = "tableThymeWaitlistV1";

const tables = [
  {id:"T1", seats:2, x:130,y:125,w:110,h:75,shape:"round"},
  {id:"T2", seats:2, x:300,y:125,w:110,h:75,shape:"round"},
  {id:"T3", seats:4, x:500,y:120,w:145,h:90,shape:"rect"},
  {id:"T4", seats:6, x:750,y:120,w:175,h:105,shape:"rect"},
  {id:"T5", seats:4, x:135,y:305,w:145,h:90,shape:"rect"},
  {id:"T6", seats:6, x:365,y:300,w:175,h:105,shape:"rect"},
  {id:"T7", seats:8, x:655,y:300,w:205,h:115,shape:"rect"},
  {id:"T8", seats:2, x:945,y:310,w:105,h:72,shape:"round"},
  {id:"T9", seats:4, x:120,y:485,w:145,h:90,shape:"rect"},
  {id:"T10",seats:6,x:390,y:485,w:175,h:105,shape:"rect"},
  {id:"T11",seats:4,x:655,y:490,w:145,h:90,shape:"rect"},
  {id:"T12",seats:8,x:875,y:490,w:185,h:105,shape:"rect"}
];

const svgNS="http://www.w3.org/2000/svg";
const $=id=>document.getElementById(id);
const isoDate=d=>d.toISOString().slice(0,10);
const today=()=>{let d=new Date(); return isoDate(new Date(d.getFullYear(),d.getMonth(),d.getDate()));};
const futureDate=(n)=>{let d=new Date(); d.setDate(d.getDate()+n); return isoDate(d);};

function seedData(){
  if(localStorage.getItem(STORAGE_KEY)) return;
  const names=["Ava Fernandes","Noah Silva","Mia D'Souza","Lucas Pereira","Sara Naik","Leo Martins","Nina Costa","Riya Rao","Ethan Gomes","Ivy Dias","Arjun Shah","Maya Kamat","Zoe Rodrigues","Ryan Pinto","Anya Mehta"];
  const phones=["9876500011","9876500012","9876500013","9876500014","9876500015","9876500016","9876500017","9876500018","9876500019","9876500020","9876500021","9876500022","9876500023","9876500024","9876500025"];
  const slot=(h,m)=>`${String(h).padStart(2,"0")}:${String(m).padStart(2,"0")}`;
  const seeds=[
    [0,"19:00","T1",2],[0,"19:30","T3",4],[0,"20:00","T4",6],[0,"20:30","T7",8],
    [1,"18:00","T2",2],[1,"19:00","T5",4],[1,"19:30","T6",6],[1,"20:00","T12",8],
    [2,"18:30","T1",2],[2,"19:00","T9",4],[2,"20:00","T10",6],
    [3,"19:00","T3",4],[3,"19:30","T8",2],
    [4,"20:00","T11",4],[5,"19:00","T4",6]
  ];
  const data=seeds.map((s,i)=>({id:`SEED-${i+1}`,ref:`TT${String(1000+i).slice(-4)}`,name:names[i],phone:phones[i],date:futureDate(s[0]),time:s[1],table:s[2],party:s[3],createdAt:Date.now()-i}));
  localStorage.setItem(STORAGE_KEY,JSON.stringify(data));
  localStorage.setItem(WAIT_KEY,JSON.stringify([]));
}
function reservations(){return JSON.parse(localStorage.getItem(STORAGE_KEY)||"[]")}
function waitlist(){return JSON.parse(localStorage.getItem(WAIT_KEY)||"[]")}
function saveReservations(x){localStorage.setItem(STORAGE_KEY,JSON.stringify(x))}
function saveWaitlist(x){localStorage.setItem(WAIT_KEY,JSON.stringify(x))}
function times(){
  const out=[]; for(let h=12;h<=22;h++) for(let m of [0,30]) if(!(h===22&&m===30)) out.push(`${String(h).padStart(2,"0")}:${String(m).padStart(2,"0")}`);
  return out;
}
function setup(){
  seedData();
  $("dateInput").min=today(); $("dateInput").value=today();
  $("staffDate").min=today(); $("staffDate").value=today();
  $("timeInput").innerHTML=times().map(t=>`<option>${t}</option>`).join("");
  $("timeInput").value="19:00";
  renderMap(); renderStaff();
  ["dateInput","timeInput","partyInput"].forEach(id=>$(id).addEventListener("change",()=>{renderMap(); updateSteps();}));
  $("staffDate").addEventListener("change",renderStaff);
  $("searchInput").addEventListener("input",renderStaff);
  document.querySelectorAll(".nav-btn").forEach(b=>b.onclick=()=>switchView(b.dataset.view));
  $("guestForm").addEventListener("submit",confirmBooking);
  $("waitForm").addEventListener("submit",confirmWait);
}
function switchView(view){
  document.querySelectorAll(".nav-btn").forEach(b=>b.classList.toggle("active",b.dataset.view===view));
  $("bookingView").classList.toggle("active",view==="booking"); $("staffView").classList.toggle("active",view==="staff");
  if(view==="staff") renderStaff();
}
function bookedTableIds(){
  const d=$("dateInput").value,t=$("timeInput").value;
  return new Set(reservations().filter(r=>r.date===d&&r.time===t).map(r=>r.table));
}
function fits(t){return t.seats>=Number($("partyInput").value)}
function renderMap(){
  const svg=$("floorMap"); svg.innerHTML="";
  const bg=document.createElementNS(svgNS,"g");
  bg.innerHTML=`<rect class="zone" x="45" y="65" width="1010" height="500" rx="30"/>
    <rect class="bar" x="470" y="72" width="170" height="45" rx="20"/>
    <text class="bar-text" x="555" y="101" text-anchor="middle">BAR</text>
    <circle class="decor" cx="75" cy="100" r="14"/><circle class="decor" cx="1020" cy="90" r="10"/>
    <path d="M80 420 Q100 390 120 420 T160 420" fill="none" stroke="#c4a77a" stroke-width="4"/>
    <path d="M900 165 Q930 135 960 165" fill="none" stroke="#c4a77a" stroke-width="4"/>`;
  svg.appendChild(bg);
  const booked=bookedTableIds();
  tables.forEach(t=>{
    const g=document.createElementNS(svgNS,"g"); g.classList.add("svg-table"); g.tabIndex=0; g.setAttribute("role","button");
    const isBooked=booked.has(t.id), canFit=fits(t);
    g.setAttribute("aria-label",`${t.id}, ${t.seats} seats, ${isBooked?"booked":canFit?"available":"too small for party"}`);
    if(isBooked)g.classList.add("booked"); else if(!canFit)g.style.opacity=".22";
    const shape=document.createElementNS(svgNS,t.shape==="round"?"circle":"rect");
    if(t.shape==="round"){shape.setAttribute("cx",t.x+t.w/2);shape.setAttribute("cy",t.y+t.h/2);shape.setAttribute("r",Math.min(t.w,t.h)/2-4)}
    else {shape.setAttribute("x",t.x);shape.setAttribute("y",t.y);shape.setAttribute("width",t.w);shape.setAttribute("height",t.h);shape.setAttribute("rx",22)}
    shape.classList.add("table-top"); g.appendChild(shape);
    const text=document.createElementNS(svgNS,"text"); text.setAttribute("x",t.x+t.w/2); text.setAttribute("y",t.y+t.h/2+5); text.setAttribute("font-size","18"); text.textContent=t.id; g.appendChild(text);
    const cap=document.createElementNS(svgNS,"text"); cap.setAttribute("x",t.x+t.w/2); cap.setAttribute("y",t.y+t.h/2+27); cap.setAttribute("font-size","11"); cap.setAttribute("opacity",".65"); cap.textContent=`${t.seats} SEATS`; g.appendChild(cap);
    if(!isBooked&&canFit){g.addEventListener("click",()=>selectTable(t.id));g.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();selectTable(t.id)}})}
    svg.appendChild(g);
  });
  renderTableList(booked);
}
function renderTableList(booked){
  const party=Number($("partyInput").value);
  $("tableList").innerHTML=tables.map(t=>{
    const b=booked.has(t.id), small=t.seats<party;
    return `<button class="table-option ${b||small?"booked":""}" ${b||small?"disabled":""} onclick="selectTable('${t.id}')">
      <span>${t.id}</span><small>${t.seats} seats ${b?"· booked":small?"· too small":"· available"}</small></button>`;
  }).join("");
}
function selectTable(id){
  const t=tables.find(x=>x.id===id); if(!t||bookedTableIds().has(id)||!fits(t))return;
  document.querySelectorAll(".svg-table").forEach(g=>g.classList.remove("selected"));
  [...$("floorMap").children].forEach(g=>{if(g.getAttribute("aria-label")?.startsWith(id+","))g.classList.add("selected")});
  window.selectedTable=id;
  $("selectionSummary").textContent=`${$("dateInput").value} · ${$("timeInput").value} · ${$("partyInput").value} guests · Table ${id} (${t.seats} seats)`;
  $("guestDialog").showModal();
}
function updateSteps(){
  document.querySelectorAll(".step").forEach((s,i)=>s.classList.toggle("active",i<=1));
}
function confirmBooking(e){
  e.preventDefault();
  const id=window.selectedTable;if(!id)return;
  const current=reservations();
  if(current.some(r=>r.date===$("dateInput").value&&r.time===$("timeInput").value&&r.table===id)){ $("guestDialog").close(); showNotice("That table was just taken. Please choose another.");renderMap();return;}
  const ref=`TT-${Math.random().toString(36).slice(2,7).toUpperCase()}`;
  const r={id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),ref,name:$("guestName").value.trim(),phone:$("guestPhone").value.trim(),date:$("dateInput").value,time:$("timeInput").value,party:Number($("partyInput").value),table:id,createdAt:Date.now()};
  current.push(r);saveReservations(current);$("guestDialog").close();$("guestForm").reset();renderMap();
  $("confirmationBody").innerHTML=`<div class="confirmation-box"><strong>${r.name}</strong><span>${r.date} at ${r.time} · ${r.party} guests</span><br><span>Table ${r.table}</span><p class="ref">${r.ref}</p></div>`;
  $("confirmDialog").showModal();
}
function showNotice(msg){$("notice").textContent=msg;$("notice").classList.remove("hidden");setTimeout(()=>$("notice").classList.add("hidden"),5000)}
function renderStaff(){
  const date=$("staffDate").value, q=($("searchInput").value||"").toLowerCase();
  let rows=reservations().filter(r=>r.date===date);
  if(q)rows=rows.filter(r=>`${r.name} ${r.phone} ${r.ref} ${r.table}`.toLowerCase().includes(q));
  rows.sort((a,b)=>a.time.localeCompare(b.time));
  $("staffStats").textContent=`${rows.length} booking${rows.length!==1?"s":""}`;
  $("staffReservations").innerHTML=rows.length?rows.map(r=>`<article class="reservation-card">
    <div><strong>${r.name}</strong><small>${r.phone}</small></div>
    <div><strong>${r.time}</strong><small>${r.party} guests</small></div>
    <div><strong>${r.table}</strong><small>${r.ref}</small></div>
    <button class="cancel" onclick="cancelReservation('${r.id}')">Cancel</button>
  </article>`).join(""):`<div class="reservation-card"><strong>No reservations found.</strong><small>Try another date or search.</small></div>`;
}
function cancelReservation(id){
  const all=reservations(), r=all.find(x=>x.id===id);if(!r)return;
  if(!confirm(`Cancel ${r.name}'s reservation at ${r.time}, Table ${r.table}?`))return;
  saveReservations(all.filter(x=>x.id!==id));
  const waits=waitlist();
  const idx=waits.findIndex(w=>w.date===r.date&&w.time===r.time&&w.party<=tables.find(t=>t.id===r.table).seats);
  if(idx>=0){
    const w=waits.splice(idx,1)[0];
    const promoted={id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),ref:`TT-${Math.random().toString(36).slice(2,7).toUpperCase()}`,name:w.name,phone:w.phone,date:r.date,time:r.time,party:w.party,table:r.table,createdAt:Date.now()};
    saveReservations([...reservations(),promoted]);saveWaitlist(waits);
    alert(`Waitlist promotion: ${w.name} has been offered Table ${r.table} for ${r.date} at ${r.time}.`);
  }else showNotice(`Table ${r.table} is now free. No matching waitlist entry.`);
  renderStaff(); if($("bookingView").classList.contains("active"))renderMap();
}
function confirmWait(e){
  e.preventDefault();
  const w={id:String(Date.now()),name:$("waitName").value.trim(),phone:$("waitPhone").value.trim(),date:$("dateInput").value,time:$("timeInput").value,party:Number($("partyInput").value),createdAt:Date.now()};
  const a=waitlist();a.push(w);saveWaitlist(a);$("waitDialog").close();$("waitForm").reset();
  showNotice(`You're on the waitlist for ${w.date} at ${w.time}. We'll offer the first suitable table that frees up.`);
}
function joinWaitlist(){
  $("waitSummary").textContent=`${$("dateInput").value} · ${$("timeInput").value} · ${$("partyInput").value} guests`;
  $("waitDialog").showModal();
}
window.selectTable=selectTable;window.cancelReservation=cancelReservation;window.joinWaitlist=joinWaitlist;
const originalRenderMap=renderMap;
renderMap=function(){originalRenderMap();const available=tables.some(t=>fits(t)&&!bookedTableIds().has(t.id));if(!available){$("notice").innerHTML=`No table fits ${$("partyInput").value} guests at ${$("timeInput").value}. <button class="primary" style="padding:8px 12px;margin-left:8px" onclick="joinWaitlist()">Join waitlist</button>`;$("notice").classList.remove("hidden")}};
document.addEventListener("DOMContentLoaded",setup);
