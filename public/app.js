import { demoRouteStageIds, demoOpdInstitutionLabel } from './demo-flow.js';
const $=s=>document.querySelector(s), app=$('#app');
const roles={citizen:['Masyarakat','Mencari informasi publik dan melihat detail sesuai domisili serta pengajuan sendiri.','♙'],village:['Pemerintah Desa','Memverifikasi dan meneruskan pengajuan tingkat desa.','⌂'],district:['Pemerintah Kecamatan','Mengkoordinasikan pengajuan tingkat kecamatan.','⌘'],opd:['Operator OPD','Melakukan penanganan teknis dan memperbarui realisasi.','▣'],official:['Pejabat Berwenang','Menetapkan keputusan demo dengan alasan dan pertimbangan.','⚖'],central:['Pemerintah Pusat','Meninjau dokumen daerah dan memberi persetujuan pusat dalam demo.','⌂'],auditor:['Auditor/Pengawas','Memeriksa audit trail secara read-only.','◌'],admin:['Administrator Demo','Memulihkan data dan mengelola skenario simulasi.','⚙']};
const profiles=[
  {id:'citizen-ahmad',name:'Ahmad Pratama',role:'citizen',area:{province:'Jawa Tengah',regency:'Kota Semarang',district:'Kecamatan Tembalang',village:'Kelurahan Tembalang'}},
  {id:'citizen-andi',name:'Andi Pratama',role:'citizen',area:{province:'Jawa Tengah',regency:'Kabupaten Arunika',district:'Kecamatan Cendana',village:'Desa Sukamaju'}},
  {id:'village-nadia',name:'Nadia Permata',role:'village',area:{province:'Jawa Tengah',regency:'Kabupaten Arunika',district:'Kecamatan Cendana',village:'Desa Sukamaju'},institution:'Kantor Desa Sukamaju'},
  {id:'district-arief',name:'Arief Mahendra',role:'district',area:{province:'Jawa Tengah',regency:'Kabupaten Arunika',district:'Kecamatan Cendana'},institution:'Kecamatan Cendana'},
  {id:'opd-dian',name:'Dian Anggraini',role:'opd',area:{province:'Jawa Tengah',regency:'Kabupaten Arunika'},institution:'Dinas Pekerjaan Umum Kabupaten Arunika'},
  {id:'opd-dishub-arunika',name:'Rizky Maulana — OPD Perhubungan',role:'opd',area:{province:'Jawa Tengah',regency:'Kabupaten Arunika'},institution:'Dinas Perhubungan Kabupaten Arunika'},
  {id:'opd-dinkes-arunika',name:'Maya Salsabila — OPD Kesehatan',role:'opd',area:{province:'Jawa Tengah',regency:'Kabupaten Arunika'},institution:'Dinas Kesehatan Kabupaten Arunika'},
  {id:'opd-dinkes-puspa',name:'Budi Santoso — OPD Kesehatan Kota Puspa',role:'opd',area:{province:'Jawa Barat',regency:'Kota Puspa'},institution:'Dinas Kesehatan Kota Puspa'},
  {id:'opd-pendidikan-sembada',name:'Rina Kurnia — OPD Pendidikan',role:'opd',area:{province:'DI Yogyakarta',regency:'Kabupaten Sembada'},institution:'Dinas Pendidikan Kabupaten Sembada'},
  {id:'opd-pu-kencana',name:'Fajar Nugroho — OPD Pekerjaan Umum',role:'opd',area:{province:'Jawa Timur',regency:'Kabupaten Kencana'},institution:'Dinas Pekerjaan Umum Kabupaten Kencana'},
  {id:'opd-pu-semarang',name:'Ahmad Pratama — OPD Pekerjaan Umum Kota Semarang',role:'opd',area:{province:'Jawa Tengah',regency:'Kota Semarang'},institution:'Dinas Pekerjaan Umum Kota Semarang'},
  {id:'official-lestari',name:'Ir. Lestari Wibowo',role:'official',area:{province:'Jawa Tengah',regency:'Kabupaten Arunika'},institution:'Pemerintah Kabupaten Arunika'},
  {id:'central-demo',name:'Pusat SITAP Demo',role:'central',area:{},institution:'Pemerintah Pusat - Kementerian SITAP Demo'},
  {id:'auditor-bima',name:'Bima Wirawan',role:'auditor',area:{},institution:'Inspektorat Demo'},
  {id:'admin-demo',name:'Admin Demo',role:'admin',area:{},institution:'SITAP Demo'},
  {id:'opd-prov-pu-jateng',name:'Dian Anggraini — OPD PU Provinsi',role:'opd',area:{province:'Jawa Tengah'},institution:'Dinas Pekerjaan Umum Provinsi Jawa Tengah'},
  {id:'opd-prov-dishub-jateng',name:'Rizky Maulana — OPD Perhubungan Provinsi',role:'opd',area:{province:'Jawa Tengah'},institution:'Dinas Perhubungan Provinsi Jawa Tengah'},
  {id:'opd-prov-dinkes-jateng',name:'Maya Salsabila — OPD Kesehatan Provinsi',role:'opd',area:{province:'Jawa Tengah'},institution:'Dinas Kesehatan Provinsi Jawa Tengah'},
  {id:'opd-prov-pendidikan-jateng',name:'Rina Kurnia — OPD Pendidikan Provinsi',role:'opd',area:{province:'Jawa Tengah'},institution:'Dinas Pendidikan Provinsi Jawa Tengah'},
  {id:'official-prov-jateng',name:'Dr. Ratna Wibowo — Pejabat Provinsi',role:'official',area:{province:'Jawa Tengah'},institution:'Pemerintah Provinsi Jawa Tengah'},
  {id:'village-tembalang',name:'Nadia Permata — Kelurahan Tembalang',role:'village',area:{province:'Jawa Tengah',regency:'Kota Semarang',district:'Kecamatan Tembalang',village:'Kelurahan Tembalang'},institution:'Kelurahan Tembalang'},
  {id:'district-tembalang',name:'Arief Mahendra — Kecamatan Tembalang',role:'district',area:{province:'Jawa Tengah',regency:'Kota Semarang',district:'Kecamatan Tembalang'},institution:'Kecamatan Tembalang'},
  {id:'opd-dishub-semarang',name:'Rizky Maulana — OPD Perhubungan Kota Semarang',role:'opd',area:{province:'Jawa Tengah',regency:'Kota Semarang'},institution:'Dinas Perhubungan Kota Semarang'},
  {id:'opd-dinkes-semarang',name:'Maya Salsabila — OPD Kesehatan Kota Semarang',role:'opd',area:{province:'Jawa Tengah',regency:'Kota Semarang'},institution:'Dinas Kesehatan Kota Semarang'},
  {id:'opd-pendidikan-semarang',name:'Rina Kurnia — OPD Pendidikan Kota Semarang',role:'opd',area:{province:'Jawa Tengah',regency:'Kota Semarang'},institution:'Dinas Pendidikan Kota Semarang'},
  {id:'opd-pendidikan-arunika',name:'Rina Kurnia — OPD Pendidikan Kabupaten Arunika',role:'opd',area:{province:'Jawa Tengah',regency:'Kabupaten Arunika'},institution:'Dinas Pendidikan Kabupaten Arunika'},
  {id:'official-semarang',name:'Dr. Ratna Wibowo — Pejabat Kota Semarang',role:'official',area:{province:'Jawa Tengah',regency:'Kota Semarang'},institution:'Pemerintah Kota Semarang'}
];
const storedProfileId=localStorage.getItem('sitap-profile');
const legacyRole=localStorage.getItem('sitap-role');
const legacyProfile=legacyRole==='citizen'?'citizen-andi':profiles.find(profile=>profile.role===legacyRole)?.id;
let activeProfile=profiles.find(profile=>profile.id===storedProfileId)||profiles.find(profile=>profile.id===legacyProfile)||profiles[0];
const DEMO_GUIDE_VERSION='5';
if(localStorage.getItem('sitap-demo-guide-version')!==DEMO_GUIDE_VERSION){
  localStorage.removeItem('sitap-demo-step');
  localStorage.removeItem('sitap-guided-case-id');
  localStorage.removeItem('sitap-guided-context');
  localStorage.removeItem('sitap-guided-completed');
  localStorage.removeItem('sitap-guided-form-stage');
  localStorage.setItem('sitap-demo-guide-version',DEMO_GUIDE_VERSION);
}
function readStoredJson(key,fallback){try{return JSON.parse(localStorage.getItem(key)||'null')??fallback}catch{return fallback}}
let activeRole=activeProfile.role,demoStep=Number(localStorage.getItem('sitap-demo-step')||0),provinceMap=null;
let guidedContext=readStoredJson('sitap-guided-context',null);
let guidedCompleted=readStoredJson('sitap-guided-completed',[]);
let demoMode=localStorage.getItem('sitap-demo-mode')==='true';
let guidedDemoActive=localStorage.getItem('sitap-guided-demo')==='true';
const api=(url,opt)=>fetch(url,opt).then(async r=>{const x=await r.json().catch(()=>({}));if(!r.ok)throw Error(x.error||'Permintaan gagal');return x});
function esc(v=''){return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'})[c])}
function profileAreaLabel(area){return Object.values(area||{}).filter(Boolean).join(', ')||'Nasional'}
function toast(m){const e=$('#toast');e.textContent=m;e.classList.add('show');setTimeout(()=>e.classList.remove('show'),3200)}
function syncDemoMode(){
  const toggle=$('#demo-mode-toggle');
  toggle.setAttribute('aria-pressed',String(demoMode));
  toggle.setAttribute('aria-label',`${demoMode?'Matikan':'Nyalakan'} Mode Demo`);
  toggle.title=`${demoMode?'Matikan':'Nyalakan'} Mode Demo`;
  document.querySelectorAll('[data-demo-status]').forEach(status=>status.textContent=demoMode?'Mode Demo Aktif':'Mode Demo Nonaktif');
}
function setDemoMode(enabled){demoMode=enabled;localStorage.setItem('sitap-demo-mode',String(enabled));syncDemoMode()}
const demoModeToggle=$('#demo-mode-toggle');
demoModeToggle.addEventListener('click',()=>setDemoMode(!demoMode));
syncDemoMode();
function apiForRole(url,role=activeRole){const separator=url.includes('?')?'&':'?';return api(`${url}${separator}role=${encodeURIComponent(role)}&profile=${encodeURIComponent(activeProfile.id)}`)}
function profileQuery(){return `?role=${encodeURIComponent(activeRole)}&profile=${encodeURIComponent(activeProfile.id)}`}
function headerRoleLabel(){return activeProfile.name}
function syncProfileDropdown(){
  const name=$('#active-role-name'),avatar=$('#active-role-avatar'),menu=$('#profile-menu');
  const label=headerRoleLabel();
  if(name)name.textContent=label;
  if(avatar)avatar.textContent=label.charAt(0).toUpperCase();
  if(menu)menu.querySelectorAll('[data-profile]').forEach(item=>item.setAttribute('aria-checked',String(item.dataset.profile===activeProfile.id)));
}
function setProfileDropdownOpen(open,restoreFocus){
  const toggle=$('#profile-menu-toggle'),menu=$('#profile-menu');
  menu.hidden=!open;
  toggle.setAttribute('aria-expanded',String(open));
  if(restoreFocus)toggle.focus();
}
function initProfileDropdown(){
  const container=$('.profile-dropdown'),toggle=$('#profile-menu-toggle'),menu=$('#profile-menu');
  menu.innerHTML=profiles.map(profile=>`<button type="button" role="menuitemradio" data-profile="${profile.id}" aria-checked="false"><span>${esc(profile.name)}</span><small>${esc(roles[profile.role][0])} &middot; ${esc(profileAreaLabel(profile.area))}</small></button>`).join('');
  syncProfileDropdown();
  toggle.addEventListener('click',()=>{
    const open=menu.hidden;
    setProfileDropdownOpen(open,false);
    if(open){
      const selected=menu.querySelector('[aria-checked="true"]');
      (selected||menu.querySelector('button')).focus();
    }
  });
  menu.addEventListener('click',event=>{
    const item=event.target.closest('[data-profile]');
    if(!item)return;
    setProfileDropdownOpen(false,true);
    setProfile(item.dataset.profile);
  });
  menu.addEventListener('keydown',event=>{
    const items=Array.from(menu.querySelectorAll('button'));
    const current=items.indexOf(document.activeElement);
    let next;
    if(event.key==='ArrowDown')next=(current+1)%items.length;
    else if(event.key==='ArrowUp')next=(current-1+items.length)%items.length;
    else if(event.key==='Home')next=0;
    else if(event.key==='End')next=items.length-1;
    else return;
    event.preventDefault();
    items[next].focus();
  });
  document.addEventListener('click',event=>{
    if(!container.contains(event.target))setProfileDropdownOpen(false,false);
  });
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&!menu.hidden)setProfileDropdownOpen(false,true);
  });
}
function initNotificationDropdown(){
  const container=$('.notifications-dropdown'),toggle=$('#notifications-toggle');
  const panel=$('#notifications-panel'),list=$('#notifications-list'),count=$('#notification-count');
  function setOpen(open){
    panel.hidden=!open;
    toggle.setAttribute('aria-expanded',String(open));
    if(open)toggle.setAttribute('aria-label','Tutup notifikasi');
    else toggle.setAttribute('aria-label','Buka notifikasi');
  }
  async function loadNotifications(){
    const cases=await apiForRole('/api/cases');
    const visible=activeRole==='citizen'?cases.filter(c=>c.owner_profile_id===activeProfile.id||c.owner_name===activeProfile.name):cases;
    const recent=visible.slice(0,5);
    count.hidden=recent.length===0;
    count.textContent=String(recent.length);
    list.innerHTML=recent.length?recent.map(c=>`<a class="notification-item" href="#/case/${encodeURIComponent(c.case_id)}"><strong>${esc(c.title)}</strong><span>Informasi pengajuan &middot; ${new Date(c.created_at).toLocaleDateString('id-ID')}</span></a>`).join(''):'<p class="notification-empty">Belum ada notifikasi.</p>';
  }
  toggle.addEventListener('click',async()=>{
    const open=panel.hidden;
    setOpen(open);
    if(!open)return;
    list.innerHTML='<p class="notification-empty">Memuat notifikasi...</p>';
    try{await loadNotifications()}
    catch(error){list.innerHTML=`<p class="notification-empty" role="alert">Notifikasi gagal dimuat: ${esc(error.message)}</p>`}
  });
  list.addEventListener('click',event=>{
    if(event.target.closest('a.notification-item'))setOpen(false);
  });
  document.addEventListener('click',event=>{
    if(!container.contains(event.target))setOpen(false);
  });
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&!panel.hidden){setOpen(false);toggle.focus()}
  });
}
function setProfile(profileId,targetHash='#/dashboard',forceGuided=false){
  const profile=profiles.find(item=>item.id===profileId);
  if(!profile){toast('Profil demo tidak ditemukan.');return}
  const currentStep=getCurrentDemoStep();
  if(guidedDemoActive&&!forceGuided&&currentStep?.profileId&&profileId!==currentStep.profileId){
    toast(`Tahap ini menggunakan profil ${currentStep.profileName||currentStep.profileId}. Ikuti tombol Buka Tahap pada panduan.`);
    return;
  }
  activeProfile=profile;activeRole=profile.role;
  localStorage.setItem('sitap-profile',profile.id);
  localStorage.setItem('sitap-role',profile.role);
  syncProfileDropdown();
  renderDemoGuide();
  if(location.hash===targetHash)route();
  else location.hash=targetHash;
}
initProfileDropdown();
initNotificationDropdown();
function icon(d){return `<svg width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24">${d}</svg>`}
const ICONS={dash:'<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>',submit:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>',stats:'<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>',map:'<path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/><circle cx="12" cy="9" r="2.5"/>',audit:'<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',report:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>',settings:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>'};

const allRoles=Object.keys(roles);
const operatorRoles=['village','district','opd','official'];
const sidebarFeatures=[
  {id:'dashboard',label:'Dashboard',href:'#/dashboard',icon:ICONS.dash,roles:allRoles,activeOn:['dashboard']},
  {id:'public',label:'Informasi Publik',href:'#/public',icon:ICONS.report,roles:allRoles,activeOn:['public','public-case']},
  {id:'cases',label:'Pengajuan',href:()=>operatorRoles.includes(activeRole)?'#/inbox':'#/cases',icon:ICONS.submit,roles:allRoles,activeOn:['cases','case','inbox']},
  {id:'statistics',label:'Statistik',href:'#/statistics',icon:ICONS.stats,roles:allRoles,activeOn:['statistics']},
  {id:'map',label:'Peta Pengajuan',href:'#/map',icon:ICONS.map,roles:allRoles,activeOn:['map']},
  {id:'report',label:'Laporan',href:'#/report',icon:ICONS.report,roles:allRoles,activeOn:['report']},
  {id:'audit',label:'Audit Trail',href:'#/audit',icon:ICONS.audit,roles:['auditor','admin'],activeOn:['audit']},
  {id:'new',label:'Buat Pengajuan',href:'#/new',icon:ICONS.submit,roles:['citizen'],activeOn:['new']},
  {id:'mine',label:'Pengajuan Saya',href:'#/mine',icon:ICONS.submit,roles:['citizen'],activeOn:['mine']},
  {id:'inbox',label:'Inbox Pengajuan',href:'#/inbox',icon:ICONS.submit,roles:operatorRoles,activeOn:['inbox'],hidden:true},
  {id:'documents',label:'Dokumen & QR',href:'#/documents',icon:ICONS.report,roles:['village','district','opd','official','central','admin'],activeOn:['documents']},
  {id:'demo',label:'Demo Terpandu',href:'#/demo',icon:ICONS.dash,roles:allRoles,activeOn:['demo'],hidden:true},
  {id:'admin-data',label:'Data Simulasi',href:'#/role/admin',icon:ICONS.report,roles:['admin'],activeOn:['role/admin'],hidden:true}
];

function featureAllowed(featureId){
  const feature=sidebarFeatures.find(item=>item.id===featureId);
  return Boolean(feature&&feature.roles.includes(activeRole));
}

function featureWarning(featureId){
  const feature=sidebarFeatures.find(item=>item.id===featureId);
  if(!feature||featureAllowed(featureId))return '';
  const allowed=feature.roles.map(role=>roles[role][0]).join(', ');
  return `<div class="role-warning" role="status"><b>Akses tidak tersedia.</b> Fitur ${esc(feature.label)} hanya dapat dibuka oleh: ${esc(allowed)}.</div>`;
}

function isActiveFeature(feature,path){
  return feature.activeOn.includes(path)||feature.activeOn.includes(path.split('/')[0])
    ||(feature.id==='dashboard'&&path.startsWith('role/')&&path!=='role/admin');
}

function currentFeatureId(){
  const path=location.hash.slice(2).split(/[?#]/)[0];
  if(path==='inbox')return 'inbox';
  if(path==='role/admin')return 'admin-data';
  return sidebarFeatures.find(feature=>isActiveFeature(feature,path))?.id||null;
}

function badge(x){let cls=/Ditolak|Tidak dapat/.test(x)?'no':/Selesai|Diterima|Terverifikasi/.test(x)?'ok':/Diajukan|Menunggu|Perlu/.test(x)?'warn':/Dalam Pelaksanaan/.test(x)?'purple':/Dalam Proses|Dalam Penanganan|Diteruskan/.test(x)?'inprogress':'info';return `<span class="badge ${cls}">${esc(x)}</span>`}

function sidebarHtml(){
  const path=location.hash.slice(2).split(/[?#]/)[0];
  const links=sidebarFeatures.filter(feature=>!feature.hidden).map(feature=>{
    const active=isActiveFeature(feature,path);
    const allowed=feature.roles.includes(activeRole);
    const title=allowed?feature.label:`${feature.label} — akses terbatas untuk role ini`;
    const href=typeof feature.href==='function'?feature.href():feature.href;
    return `<a href="${href}" data-feature="${feature.id}" class="${active?'active':''}${allowed?'':' role-limited'}"${active?' aria-current="page"':''} title="${esc(title)}">${icon(feature.icon)}<span>${feature.label}</span>${allowed?'':'<span class="sidebar-access-hint" aria-hidden="true">!</span>'}</a>`;
  }).join('');
  return `<aside class="sidebar"><nav class="sidebar-nav" aria-label="Navigasi utama">${links}</nav><div class="sidebar-demo-box"><div class="sidebar-demo-box-header"><div class="demo-lamp"><svg width="12" height="12" fill="none" stroke="#0d2a50" stroke-width="2.5" viewBox="0 0 24 24"><path d="M9 21h6M12 3a6 6 0 0 1 6 6c0 3-2 5-3 6H9c-1-1-3-3-3-6a6 6 0 0 1 6-6z"/></svg></div><b data-demo-status>${demoMode?'Mode Demo Aktif':'Mode Demo Nonaktif'}</b></div><p>Seluruh data pada purwarupa ini bersifat fiktif untuk keperluan demonstrasi.</p><button class="btn-reset" onclick="window.resetDemo()">Reset ke Data Awal</button></div><div class="sitap-footer">&copy; 2025 SITAP &mdash; Purwarupa<br>Bukan layanan resmi pemerintah.</div></aside>`
}

function shell(title,content,featureId){
  const r=roles[activeRole]||roles.citizen;
  const currentFeature=featureId||currentFeatureId();
  const pageContent=currentFeature&&!featureAllowed(currentFeature)?featureWarning(currentFeature):content;
  return `<div class="app-body" style="min-height:0">${sidebarHtml()}<section class="main-content"><div class="page-head"><div><div class="eyebrow">${esc(activeProfile.name)} &middot; ${r[0]} &middot; ${esc(profileAreaLabel(activeProfile.area))}</div><h1>${title}</h1></div><button class="secondary" onclick="window.pickRole()">Ganti Profil</button></div>${pageContent}</section></div>`
}

async function stats(){return api('/api/stats')}

function statCards(s){
  const items=s.pending===undefined?[['Total pengajuan',s.total],['Dalam proses',s.inProgress],['Selesai direalisasikan',s.accepted],['Ditolak',s.rejected]]:[['Total pengajuan',s.total],['Dalam proses',s.inProgress],['Diterima',s.accepted],['Ditolak',s.rejected],['Selesai realisasi',s.completed],['Belum ditindaklanjuti',s.pending]];
  return `<div class="grid stats">${items.map(x=>`<div class="stat"><strong>${x[1]}</strong><span>${x[0]}</span></div>`).join('')}</div>`
}

function table(cases){
  return `<div class="table-wrap"><table><thead><tr><th>ID & Judul</th><th>Wilayah</th><th>Instansi</th><th>Proses</th><th>Keputusan</th></tr></thead><tbody>${cases.map(c=>`<tr><td><a class="case-link" href="#/case/${c.case_id}">${c.case_id}</a><br><b>${esc(c.title)}</b></td><td>${esc(c.village)}, ${esc(c.regency)}</td><td>${esc(c.responsible_institution||'—')}</td><td>${badge(c.process_status)}</td><td>${badge(c.decision_outcome)}</td></tr>`).join('')||'<tr><td colspan="5" style="text-align:center;padding:16px;color:#8098b4">Belum ada data yang sesuai.</td></tr>'}</tbody></table></div>`
}

function publicCaseTable(cases){
  return `<div class="table-wrap"><table><thead><tr><th>Program / pengajuan</th><th>Kategori</th><th>Wilayah umum</th><th>Informasi publik</th></tr></thead><tbody>${cases.map(c=>{
    const result=c.decision_outcome==='Diterima'?badge('Disetujui'):c.decision_outcome==='Ditolak'?badge('Tidak dilanjutkan'):badge('Ringkasan tersedia');
    return `<tr><td><a class="case-link" href="#/public-case/${encodeURIComponent(c.case_id)}">${esc(c.title)}</a><br><small>${esc(c.public_summary||c.title)}</small></td><td>${esc(c.category)}</td><td>${esc(c.regency)}, ${esc(c.province)}</td><td>${result}</td></tr>`
  }).join('')||'<tr><td colspan="4" style="text-align:center;padding:16px;color:#8098b4">Belum ada data yang sesuai.</td></tr>'}</tbody></table></div>`
}

function provinceCounts(cases){
  const counts=new Map();
  cases.forEach(c=>{const province=c.province||'Lainnya';counts.set(province,(counts.get(province)||0)+1)});
  return [...counts.entries()].sort((a,b)=>b[1]-a[1]);
}

async function casesPage(){
  const cases=await apiForRole('/api/cases','public');
  const provinces=[...new Set(cases.map(c=>c.province).filter(Boolean))].sort();
  const regencies=[...new Set(cases.map(c=>c.regency).filter(Boolean))].sort();
  app.innerHTML=shell('Telusuri Program di Seluruh Indonesia',`<p class="notice">Cari program berdasarkan nama, kategori, provinsi, atau kabupaten/kota. Daftar ini menampilkan ringkasan informasi publik, bukan tahapan administratif.</p><div class="filters"><input id="public-search" aria-label="Cari program atau wilayah" placeholder="Cari nama program atau wilayah..."><select id="public-province"><option value="">Semua provinsi</option>${provinces.map(v=>`<option>${esc(v)}</option>`).join('')}</select><select id="public-regency"><option value="">Semua kabupaten/kota</option>${regencies.map(v=>`<option>${esc(v)}</option>`).join('')}</select></div><div id="public-case-table">${publicCaseTable(cases)}</div>`,'cases');
  function filter(){
    const query=$('#public-search').value.trim().toLowerCase(),province=$('#public-province').value,regency=$('#public-regency').value;
    const matches=cases.filter(c=>(!query||`${c.case_id} ${c.title} ${c.category} ${c.province} ${c.regency}`.toLowerCase().includes(query))&&(!province||c.province===province)&&(!regency||c.regency===regency));
    $('#public-case-table').innerHTML=publicCaseTable(matches);
  }
  $('#public-search').oninput=filter;
  $('#public-province').onchange=filter;
  $('#public-regency').onchange=filter;
}

async function statisticsPage(){
  const [s,cases]=await Promise.all([stats(),apiForRole('/api/cases')]);
  if(activeRole==='citizen'){
    const outcomes=[
      ['Program disetujui',cases.filter(c=>c.decision_outcome==='Diterima').length],
      ['Tidak dilanjutkan',cases.filter(c=>c.decision_outcome==='Ditolak').length],
      ['Informasi hasil belum diumumkan',cases.filter(c=>!c.decision_outcome).length]
    ];
    app.innerHTML=shell('Statistik Wilayah',`${statCards(s)}<div class="panel section"><h3>Hasil yang dapat dipublikasikan</h3><div class="status-bars">${outcomes.map(([label,count])=>`<div class="sbar-row"><div class="sbar-meta"><span class="sbar-name">${label}</span><span class="sbar-pct">${count} program</span></div><div class="sbar-track"><div class="sbar-fill" style="width:${cases.length?Math.round(count/cases.length*100):0}%;background:#1a5fcc"></div></div></div>`).join('')}</div><p class="muted section">Tahapan administratif tidak ditampilkan dalam statistik publik.</p></div>`,'statistics');
    return;
  }
  const statuses=[...new Set(cases.map(c=>c.process_status))].map(status=>[
    status,cases.filter(c=>c.process_status===status).length
  ]);
  app.innerHTML=shell('Statistik',`${statCards(s)}<div class="panel section"><h3>Pengajuan menurut status</h3><div class="status-bars">${statuses.map(([status,count])=>`<div class="sbar-row"><div class="sbar-meta"><span class="sbar-name">${esc(status)}</span><span class="sbar-pct">${count} kasus</span></div><div class="sbar-track"><div class="sbar-fill" style="width:${s.total?Math.round(count/s.total*100):0}%;background:#1a5fcc"></div></div></div>`).join('')}</div></div>`,'statistics');
}

async function mapPage(){
  const cases=await apiForRole('/api/cases'),provRows=provinceCounts(cases);
  app.innerHTML=shell('Peta Pengajuan',`<div class="panel"><div class="panel-head"><div><h3>Sebaran per Provinsi</h3><p class="panel-sub">Peta interaktif OpenStreetMap</p></div></div><div id="province-map" class="map-container" role="application" aria-label="Peta interaktif sebaran pengajuan per provinsi"></div><p class="map-note" id="province-map-note" aria-live="polite"></p><div class="section">${provRows.map(([province,count])=>`<div class="sbar-row"><div class="sbar-meta"><span class="sbar-name">${esc(province)}</span><span class="sbar-pct">${count} kasus</span></div><div class="sbar-track"><div class="sbar-fill" style="width:${cases.length?Math.round(count/cases.length*100):0}%;background:#1a5fcc"></div></div></div>`).join('')}</div></div>`,'map');
  initializeProvinceMap(provRows);
}

async function reportPage(){
  const [s,cases]=await Promise.all([stats(),apiForRole('/api/cases')]);
  const listing=activeRole==='citizen'?publicCaseTable(cases):table(cases);
  app.innerHTML=shell('Laporan',`<p class="notice">Ringkasan data dan program publik pada dataset simulasi saat ini. Tahapan proses tidak ditampilkan untuk akses umum.</p>${statCards(s)}<div class="panel section"><div class="panel-head"><h3>Program dan hasil publik</h3><span class="muted">${cases.length} kasus</span></div>${listing}</div>`,'report');
}

/* ── PETA INDONESIA GEOGRAFIS ── */
function indonesiaMap(){
  /* Jalur SVG disederhanakan tapi geografis (viewBox 0 0 900 400) */
  const land='#8bbf8b', sea='#c2dff0', border='#fff', bw='1';
  /* Lokasi titik data dari seed: Jawa Tengah, Jawa Barat, DI Yogyakarta, Jawa Timur */
  const pts=[
    {x:490,y:255,r:8,c:'#c0392b',label:'Jawa Tengah',n:'3 kasus'},
    {x:420,y:252,r:6,c:'#c0392b',label:'Jawa Barat',n:'1 kasus'},
    {x:505,y:263,r:5,c:'#2168db',label:'DI Yogyakarta',n:'1 kasus'},
    {x:570,y:248,r:5,c:'#2168db',label:'Jawa Timur',n:'1 kasus'},
  ];
  const markers=pts.map(p=>`
    <circle cx="${p.x}" cy="${p.y}" r="${p.r}" fill="${p.c}" stroke="#fff" stroke-width="1.5" opacity=".9"/>
    <text x="${p.x}" y="${p.y-p.r-3}" text-anchor="middle" font-size="8.5" fill="${p.c}" font-family="Inter,sans-serif" font-weight="700">${p.label}</text>
  `).join('');
  return `<svg viewBox="0 0 900 400" xmlns="http://www.w3.org/2000/svg">
  <rect width="900" height="400" fill="${sea}"/>
  <!-- Sumatera: NW-SE elongated -->
  <path d="M 48,55 Q 72,32 108,34 Q 148,36 178,56 Q 205,72 220,100 Q 232,126 228,156 Q 220,184 200,202 Q 178,218 154,214 Q 128,210 106,198 Q 82,184 64,162 Q 46,138 38,110 Q 30,82 48,55 Z" fill="${land}" stroke="${border}" stroke-width="${bw}"/>
  <!-- Kepulauan Riau & Bangka Belitung -->
  <ellipse cx="230" cy="152" rx="10" ry="7" fill="${land}"/>
  <ellipse cx="244" cy="168" rx="13" ry="8" fill="${land}"/>
  <ellipse cx="228" cy="182" rx="11" ry="6" fill="${land}"/>
  <!-- Jawa: narrow E-W island -->
  <path d="M 188,238 Q 230,224 282,218 Q 340,213 400,217 Q 445,221 468,232 Q 474,245 466,257 Q 436,267 376,270 Q 310,274 252,266 Q 212,260 192,248 Z" fill="${land}" stroke="${border}" stroke-width="${bw}"/>
  <!-- Bali -->
  <ellipse cx="480" cy="258" rx="11" ry="8" fill="${land}" stroke="${border}" stroke-width=".8"/>
  <!-- Lombok -->
  <ellipse cx="498" cy="261" rx="8" ry="8" fill="${land}" stroke="${border}" stroke-width=".8"/>
  <!-- Sumbawa -->
  <ellipse cx="522" cy="265" rx="14" ry="7" fill="${land}" stroke="${border}" stroke-width=".8"/>
  <!-- Flores -->
  <path d="M 540,268 Q 562,264 580,268 Q 590,274 582,282 Q 568,286 548,284 Q 536,280 536,274 Z" fill="${land}" stroke="${border}" stroke-width=".8"/>
  <!-- Sumba -->
  <ellipse cx="550" cy="292" rx="16" ry="9" fill="${land}"/>
  <!-- Timor Barat -->
  <path d="M 594,274 Q 616,268 636,272 Q 646,278 642,288 Q 630,294 610,292 Q 596,288 590,282 Z" fill="${land}" stroke="${border}" stroke-width=".8"/>
  <!-- Kalimantan: large central island -->
  <path d="M 272,86 Q 312,58 364,46 Q 420,36 468,52 Q 505,66 525,96 Q 538,124 534,162 Q 528,194 508,218 Q 486,240 452,250 Q 416,258 376,254 Q 336,250 306,236 Q 278,220 268,196 Q 258,170 262,140 Q 264,112 272,86 Z" fill="${land}" stroke="${border}" stroke-width="${bw}"/>
  <!-- Sulawesi: K-shape, 4 peninsulas -->
  <!-- Lengan Utara -->
  <path d="M 574,80 Q 604,66 630,74 Q 648,84 646,108 Q 640,128 624,140 Q 606,150 588,148 Q 572,142 564,128 Q 556,112 562,96 Z" fill="${land}" stroke="${border}" stroke-width=".9"/>
  <!-- Badan Tengah -->
  <path d="M 564,128 Q 562,150 556,170 Q 550,190 544,206 Q 540,218 548,228 Q 558,236 570,232 Q 582,226 584,210 Q 586,194 580,176 Q 574,158 578,144 Q 580,136 588,148 Z" fill="${land}" stroke="${border}" stroke-width=".9"/>
  <!-- Lengan Tenggara -->
  <path d="M 578,144 Q 596,148 616,162 Q 632,176 636,196 Q 638,214 626,226 Q 614,234 598,228 Q 584,220 578,206 Q 572,190 578,174 Z" fill="${land}" stroke="${border}" stroke-width=".9"/>
  <!-- Lengan Timur -->
  <path d="M 624,140 Q 646,134 666,146 Q 682,158 684,176 Q 684,194 672,206 Q 658,214 644,208 Q 628,200 622,184 Q 616,168 622,152 Z" fill="${land}" stroke="${border}" stroke-width=".9"/>
  <!-- Lengan Barat-Selatan -->
  <path d="M 564,128 Q 554,142 544,160 Q 534,178 536,196 Q 540,210 552,216 Q 564,220 574,212 Q 584,202 584,188 Q 584,172 578,156 Q 572,142 564,128 Z" fill="${land}" stroke="${border}" stroke-width=".9"/>
  <!-- Maluku -->
  <circle cx="715" cy="134" r="7" fill="${land}"/>
  <circle cx="732" cy="150" r="5" fill="${land}"/>
  <circle cx="702" cy="158" r="5" fill="${land}"/>
  <circle cx="722" cy="174" r="5" fill="${land}"/>
  <circle cx="708" cy="196" r="6" fill="${land}"/>
  <circle cx="726" cy="214" r="5" fill="${land}"/>
  <circle cx="740" cy="180" r="4" fill="${land}"/>
  <!-- Papua Barat (Kepala Burung) -->
  <path d="M 756,108 Q 742,88 726,82 Q 712,78 704,90 Q 698,102 706,116 Q 716,128 734,132 Q 750,134 758,120 Z" fill="${land}" stroke="${border}" stroke-width=".9"/>
  <!-- Papua Tubuh Utama -->
  <path d="M 758,120 Q 764,102 778,92 Q 798,80 826,84 Q 856,90 874,108 Q 888,128 886,154 Q 882,180 866,200 Q 848,218 822,228 Q 796,236 772,230 Q 750,224 740,208 Q 730,190 732,166 Q 734,142 748,128 Z" fill="${land}" stroke="${border}" stroke-width=".9"/>
  <!-- Label pulau utama -->
  <text x="134" y="140" text-anchor="middle" font-size="9" fill="#3a6a3a" font-family="Inter,sans-serif" font-weight="600" opacity=".8">Sumatera</text>
  <text x="380" y="244" text-anchor="middle" font-size="9" fill="#3a6a3a" font-family="Inter,sans-serif" font-weight="600" opacity=".8">Jawa</text>
  <text x="395" y="148" text-anchor="middle" font-size="9" fill="#3a6a3a" font-family="Inter,sans-serif" font-weight="600" opacity=".8">Kalimantan</text>
  <text x="596" y="192" text-anchor="middle" font-size="9" fill="#3a6a3a" font-family="Inter,sans-serif" font-weight="600" opacity=".8">Sulawesi</text>
  <text x="810" y="162" text-anchor="middle" font-size="9" fill="#3a6a3a" font-family="Inter,sans-serif" font-weight="600" opacity=".8">Papua</text>
  <!-- Titik data simulasi (dari seed.js) -->
  ${markers}
  <!-- Legenda -->
  <rect x="12" y="368" width="8" height="8" rx="4" fill="#c0392b"/>
  <text x="24" y="376" font-size="9" fill="#444" font-family="Inter,sans-serif">Lokasi data simulasi (Jawa Tengah, Jawa Barat)</text>
  <rect x="12" y="382" width="8" height="8" rx="4" fill="#2168db"/>
  <text x="24" y="390" font-size="9" fill="#444" font-family="Inter,sans-serif">Lokasi data simulasi (DI Yogyakarta, Jawa Timur)</text>
</svg>`
}

const provinceCenters={
  aceh:[4.7,96.7],'sumatera utara':[2.0,99.5],'sumatera barat':[-0.5,100.5],riau:[0.6,101.8],
  jambi:[-1.6,103.6],'sumatera selatan':[-3.2,104.0],bengkulu:[-3.7,102.3],lampung:[-4.8,105.0],
  'kepulauan bangka belitung':[-2.7,106.5],'kepulauan riau':[3.9,108.2],banten:[-6.4,106.1],
  'dki jakarta':[-6.2,106.8],jakarta:[-6.2,106.8],'jawa barat':[-6.9,107.6],'jawa tengah':[-7.2,110.0],
  'di yogyakarta':[-7.8,110.4],'d.i. yogyakarta':[-7.8,110.4],'daerah istimewa yogyakarta':[-7.8,110.4],
  'jawa timur':[-7.5,112.5],bali:[-8.4,115.2],'nusa tenggara barat':[-8.6,117.4],
  'nusa tenggara timur':[-8.7,121.5],'kalimantan barat':[0.0,110.2],'kalimantan tengah':[-1.7,113.5],
  'kalimantan selatan':[-3.1,115.4],'kalimantan timur':[0.5,116.5],'kalimantan utara':[3.0,117.2],
  'sulawesi utara':[1.4,124.8],gorontalo:[0.7,122.4],'sulawesi tengah':[-1.4,120.0],
  'sulawesi barat':[-2.5,119.4],'sulawesi selatan':[-3.8,119.9],'sulawesi tenggara':[-4.1,122.2],
  maluku:[-3.2,130.3],'maluku utara':[1.5,127.5],'papua barat':[-1.0,132.0],
  'papua barat daya':[-0.8,132.5],papua:[-4.3,138.0],'papua tengah':[-3.0,136.0],
  'papua pegunungan':[-4.0,139.5],'papua selatan':[-7.5,139.0]
};

function initializeProvinceMap(provRows){
  const container=$('#province-map'),note=$('#province-map-note');
  if(provinceMap){provinceMap.remove();provinceMap=null}
  if(!window.L){
    container.innerHTML='<p class="map-load-error">Peta tidak dapat dimuat. Periksa koneksi internet, lalu muat ulang halaman.</p>';
    return;
  }
  const L=window.L,missing=[];
  provinceMap=L.map(container,{scrollWheelZoom:false});
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{
    maxZoom:19,
    // Send an allowed origin-only Referer to the OSM tile service.
    referrerPolicy:'strict-origin-when-cross-origin',
    attribution:'&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors'
  }).addTo(provinceMap);
  provinceMap.fitBounds([[-11,94],[6,141]],{padding:[8,8]});
  provRows.forEach(([province,count])=>{
    const coordinates=provinceCenters[province.trim().toLowerCase()];
    if(!coordinates){missing.push(province);return}
    L.circleMarker(coordinates,{
      radius:Math.min(13,6+Math.sqrt(count)),
      color:'#fff',
      weight:2,
      fillColor:'#1a5fcc',
      fillOpacity:.9
    }).addTo(provinceMap)
      .bindTooltip(`${esc(province)}: ${count} kasus`)
      .bindPopup(`<strong>${esc(province)}</strong><br>${count} kasus`);
  });
  note.textContent=missing.length
    ?`Lokasi belum tersedia pada peta untuk: ${missing.map(esc).join(', ')}.`
    :'Klik penanda untuk melihat jumlah kasus per provinsi.';
}

/* ── TREN PENGAJUAN — data ilustrasi, dilabel jelas ── */
function trendChart(total,selesai,ditolak){
  /* Gunakan angka nyata sebagai titik akhir, lainnya proporsional */
  const scale=n=>Math.round(n);
  const t6=scale(total*0.47),t5=scale(total*0.56),t4=scale(total*0.65),t3=scale(total*0.73),t2=scale(total*0.84),t1=total;
  const s6=scale(selesai*0.30),s5=scale(selesai*0.42),s4=scale(selesai*0.55),s3=scale(selesai*0.65),s2=scale(selesai*0.80),s1=selesai;
  const d6=scale(ditolak*0.50),d5=scale(ditolak*0.60),d4=scale(ditolak*0.68),d3=scale(ditolak*0.76),d2=scale(ditolak*0.88),d1=ditolak;
  const totalPts=[t6,t5,t4,t3,t2,t1];
  const selesaiPts=[s6,s5,s4,s3,s2,s1];
  const ditolakPts=[d6,d5,d4,d3,d2,d1];
  const months=['Jun','Jul','Agu','Sep','Okt','Nov'];
  const W=420,H=155,padL=32,padB=22,padT=8,padR=8;
  const gW=W-padL-padR, gH=H-padB-padT;
  const all=[...totalPts,...selesaiPts,...ditolakPts];
  const minV=0, maxV=Math.max(...all)||1;
  function px(v){return H-padB-(v-minV)/(maxV-minV)*gH}
  function gx(i){return padL+i/(months.length-1)*gW}
  const ySteps=4;
  const yTicks=Array.from({length:ySteps+1},(_,i)=>Math.round(maxV/ySteps*i));
  function polyline(pts,color){
    const points=pts.map((v,i)=>`${gx(i)},${px(v)}`).join(' ');
    const dots=pts.map((v,i)=>`<circle cx="${gx(i)}" cy="${px(v)}" r="3" fill="${color}" stroke="#fff" stroke-width="1.5"/>`).join('');
    return `<polyline points="${points}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>${dots}`
  }
  return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:${H}px">
    ${yTicks.map(v=>`<line x1="${padL}" y1="${px(v)}" x2="${W-padR}" y2="${px(v)}" stroke="#e8eef5" stroke-width="1"/>
    <text x="${padL-4}" y="${px(v)+4}" text-anchor="end" class="chart-axis-label">${v}</text>`).join('')}
    ${months.map((m,i)=>`<text x="${gx(i)}" y="${H-5}" text-anchor="middle" class="chart-axis-label">${m}</text>`).join('')}
    ${polyline(totalPts,'#1a5fcc')}
    ${polyline(selesaiPts,'#0e8a6a')}
    ${polyline(ditolakPts,'#c0640a')}
  </svg>`
}

async function landing(){
  const s=await stats();
  app.innerHTML=`
<div class="home-showcase">
<section class="hero-banner">
  <div class="hero-inner">
    <div class="hero-left">
      <div class="eyebrow">Purwarupa civic-tech &middot; data simulasi</div>
      <h1>Dari aspirasi<br>ke aksi yang<br>dapat ditelusuri.</h1>
      <p>SITAP menghubungkan aspirasi dengan tindak lanjut pemerintah. Informasi publik dapat ditelusuri lintas wilayah, sementara rincian proses mengikuti wilayah dan kewenangan.</p>
      <div class="hero-actions">
        <a class="button demo-cta" href="#/demo">Ikuti Demo Terpandu <span class="demo-cta-arrow" aria-hidden="true">&nearr;</span></a>
        <a class="button secondary" href="#/explore">Jelajahi Manual</a>
      </div>
    </div>
    <aside class="hero-panel">
      <div class="eyebrow" style="color:#1a5fcc">Transparansi wilayah</div>
      <h3>Pengajuan terbuka untuk dipantau</h3>
      <div class="hero-stats">
        <div class="hero-stat"><strong>${s.total}</strong><span>Total pengajuan</span></div>
        <div class="hero-stat"><strong>${s.inProgress}</strong><span>Dalam proses</span></div>
        <div class="hero-stat"><strong>${s.completed}</strong><span>Selesai realisasi</span></div>
        <div class="hero-stat"><strong>${s.rejected}</strong><span>Ditolak</span></div>
        <div class="hero-stat"><strong>${s.completed}</strong><span>Selesai realisasi</span></div>
        <div class="hero-stat"><strong>${s.pending||0}</strong><span>Belum ditindaklanjuti</span></div>
      </div>
      <div class="hero-notice"><b>Catatan:</b> SITAP bukan kanal resmi pemerintah. Seluruh nama, data, dan keputusan dalam purwarupa ini adalah simulasi.</div>
    </aside>
  </div>
</section>
<section class="section home-features">
  <h2>Cara kerja SITAP</h2>
  <div class="cards">
    <div class="card"><div class="role-icon"><svg width="22" height="22" fill="none" stroke="#1a5fcc" stroke-width="2" viewBox="0 0 24 24"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg></div><h3>Terhubung antarperan</h3><p>Setiap tindakan tercatat. Rincian tahapan hanya tampil bagi warga wilayah terkait atau role berwenang; publik melihat ringkasan dan hasil yang diumumkan.</p></div>
    <div class="card"><div class="role-icon"><svg width="22" height="22" fill="none" stroke="#1a5fcc" stroke-width="2" viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg></div><h3>Transparan sesuai porsi</h3><p>Portal publik hanya memperlihatkan data yang layak dibuka &mdash; tanpa identitas warga atau dokumen sensitif.</p></div>
    <div class="card"><div class="role-icon"><svg width="22" height="22" fill="none" stroke="#1a5fcc" stroke-width="2" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg></div><h3>Setiap tindakan tercatat</h3><p>Setiap langkah penting menyimpan aktor, waktu, alasan, dan perubahan status secara kronologis di audit trail.</p></div>
  </div>
</section>
</div>
<section class="app-about">
  <div class="app-about-inner">
    <div class="eyebrow">Tentang aplikasi</div>
    <h2>Mengenal SITAP</h2>
    <p>SITAP (Sistem Integrasi, Transparansi, dan Akuntabilitas Pemerintahan) adalah purwarupa aplikasi untuk memperlihatkan alur aspirasi masyarakat, mulai dari pengajuan dan verifikasi hingga tindak lanjut, keputusan, serta pemantauan realisasi.</p>
    <p>Setiap peran melihat informasi dan tindakan sesuai kewenangannya. Informasi yang ditampilkan kepada publik dirancang agar proses dapat dipantau tanpa membuka identitas atau dokumen sensitif.</p>
    <div class="app-about-note">Seluruh data dan aktivitas pada aplikasi ini hanya simulasi untuk demonstrasi, bukan layanan resmi pemerintah.</div>
  </div>
</section>
<footer class="site-footer">
  <div class="site-footer-inner">
    <div class="site-footer-brand">
      <strong>SITAP</strong>
      <span>Sistem Integrasi, Transparansi, dan Akuntabilitas Pemerintahan</span>
    </div>
    <span class="site-footer-copy">&copy; 2026 SITAP &middot; Purwarupa demonstrasi</span>
  </div>
</footer>`
}


async function publicPage(){
  const [s,cases]=await Promise.all([stats(),apiForRole('/api/cases','public')]);
  const featured=cases.slice(0,5);
  const total=s.total||0, selesai=s.completed||0, proses=s.inProgress||0, ditolak=s.rejected||0;
  const pct=n=>total?Math.round(n/total*100):0;

  const provRows=provinceCounts(cases);

  app.innerHTML=`
<div class="app-body">
${sidebarHtml()}
<div class="main-content">

<!-- HEADER BERANDA: langsung ke poin, tanpa hero banner dekoratif -->
<div class="dash-header">
  <div class="dash-header-left">
    <h1>Informasi Publik <span class="tag-simulasi">Data Simulasi</span></h1>
    <p>Ringkasan pengajuan masyarakat yang dapat dipantau secara terbuka &mdash; data diambil langsung dari server.</p>
  </div>
  <a href="#/explore" class="button secondary">Ganti Profil &rarr;</a>
</div>

<!-- STAT CARDS: angka nyata dari API, tanpa grafik dekoratif -->
<div class="stat-grid">
  <div class="stat-card">
    <div class="stat-card-top">
      <span class="stat-label">Total Pengajuan</span>
    </div>
    <div class="stat-value">${total}</div>
    <div class="stat-desc">Tercatat dalam sistem simulasi</div>
  </div>
  <div class="stat-card">
    <div class="stat-card-top">
      <span class="stat-label">Belum Selesai</span>
    </div>
    <div class="stat-value">${proses}</div>
    <div class="stat-desc">Angka agregat, tanpa rincian tahapan</div>
  </div>
  <div class="stat-card">
    <div class="stat-card-top">
      <span class="stat-label">Selesai Direalisasikan</span>
    </div>
    <div class="stat-value">${selesai}</div>
    <div class="stat-desc">Sudah ada bukti pelaksanaan</div>
  </div>
  <div class="stat-card">
    <div class="stat-card-top">
      <span class="stat-label">Tidak Dilanjutkan</span>
    </div>
    <div class="stat-value">${ditolak}</div>
    <div class="stat-desc">Keputusan yang telah diumumkan</div>
  </div>
</div>

<!-- GRID UTAMA: 2 kolom -->
<div class="dash-main-grid">

  <!-- KOLOM KIRI: Grafik tren + Tabel pengajuan -->
  <div class="dash-col">
    <div class="panel">
      <div class="panel-head">
        <div>
          <h3>Tren Pengajuan 6 Bulan Terakhir</h3>
          <p class="panel-sub">Angka proyeksi proporsional dari data saat ini &mdash; bukan data historis nyata</p>
        </div>
      </div>
      <div class="chart-wrap">${trendChart(total,selesai,ditolak)}</div>
      <div class="chart-legend">
        <span class="legend-item"><span class="legend-dot" style="background:#1a5fcc"></span>Total</span>
        <span class="legend-item"><span class="legend-dot" style="background:#0e8a6a"></span>Selesai</span>
        <span class="legend-item"><span class="legend-dot" style="background:#c0640a"></span>Ditolak</span>
      </div>
    </div>

    <!-- DAFTAR PROGRAM PUBLIK -->
    <div class="panel">
      <div class="panel-head">
        <h3>Program dan Aspirasi Terbaru</h3>
        <a href="#/cases">Lihat Semua &rarr;</a>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Program / pengajuan</th>
              <th>Kategori</th>
              <th>Wilayah umum</th>
              <th>Informasi publik</th>
            </tr>
          </thead>
          <tbody>
            ${featured.map(c=>{
              const result=c.decision_outcome==='Diterima'?badge('Disetujui'):c.decision_outcome==='Ditolak'?badge('Tidak dilanjutkan'):badge('Ringkasan tersedia');
              return `<tr>
                <td><a class="case-link" href="#/public-case/${encodeURIComponent(c.case_id)}">${esc(c.title)}</a><div class="td-meta">${esc(c.public_summary||c.title)}</div></td>
                <td>${esc(c.category)}</td>
                <td><div class="td-title">${esc(c.regency||'—')}</div><div class="td-meta">${esc(c.province||'')}</div></td>
                <td>${result}</td>
              </tr>`
            }).join('')||'<tr><td colspan="4" style="text-align:center;padding:18px;color:#8098b4">Belum ada data.</td></tr>'}
          </tbody>
        </table>
      </div>
    </div>
  </div>

  <!-- KOLOM KANAN: Peta + Status + Sebaran provinsi + Info QR -->
  <div class="dash-col">

    <!-- PETA INDONESIA GEOGRAFIS -->
    <div class="panel">
      <div class="panel-head">
        <div>
          <h3>Sebaran per Provinsi</h3>
          <p class="panel-sub">Peta interaktif OpenStreetMap</p>
        </div>
      </div>
      <div id="province-map" class="map-container" role="application" aria-label="Peta interaktif sebaran pengajuan per provinsi"></div>
      <p class="map-note" id="province-map-note" aria-live="polite"></p>
      <div style="margin-top:10px;display:flex;flex-direction:column;gap:6px">
        ${provRows.map(([prov,n])=>`
          <div class="sbar-row">
            <div class="sbar-meta"><span class="sbar-name">${esc(prov)}</span><span class="sbar-pct">${n} kasus</span></div>
            <div class="sbar-track"><div class="sbar-fill" style="width:${Math.round(n/total*100)}%;background:#1a5fcc"></div></div>
          </div>`).join('')}
      </div>
    </div>

    <!-- BATAS INFORMASI PUBLIK -->
    <div class="panel">
      <div class="panel-head">
        <h3>Informasi Sesuai Kebutuhan</h3>
      </div>
      <p class="muted">Publik dapat mencari program, kategori, wilayah umum, dan hasil yang sudah diumumkan di seluruh Indonesia. Tahapan administratif ditampilkan setelah program disetujui atau kepada warga di wilayah terkait.</p>
      <p class="muted section">Identitas pelapor, lokasi rinci, dokumen pribadi, dan catatan internal tidak ditampilkan.</p>
    </div>

    <!-- INFO QR: fungsional, bukan dekoratif -->
    <div class="qr-strip">
      <div class="qr-strip-icon">
        <svg width="22" height="22" fill="none" stroke="#1a5fcc" stroke-width="1.8" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="3" height="3"/><rect x="19" y="14" width="2" height="2"/><rect x="14" y="19" width="2" height="2"/><rect x="18" y="18" width="3" height="3"/></svg>
      </div>
      <div class="qr-strip-text">
        <h4>Verifikasi Dokumen via QR</h4>
        <p>Setiap dokumen yang diregistrasikan mendapat QR unik yang menampilkan metadata &mdash; bukan isi dokumen sensitif.</p>
      </div>
      <div class="qr-strip-action">
        <a href="#/documents" class="button secondary">Coba &rarr;</a>
      </div>
    </div>

  </div>
</div>

<!-- FILTER & DAFTAR LENGKAP -->
<div class="panel" style="margin-top:14px">
  <div class="panel-head">
    <h3>Telusuri Semua Pengajuan</h3>
  </div>
  <div class="filters" style="margin-bottom:12px">
    <input id="search" aria-label="Cari program atau wilayah" placeholder="Cari nama program, kategori, atau wilayah...">
    <select id="filter-prov">
      <option value="">Semua provinsi</option>
      ${[...new Set(cases.map(c=>c.province).filter(Boolean))].map(v=>`<option>${v}</option>`).join('')}
    </select>
    <select id="filter-regency">
      <option value="">Semua kabupaten/kota</option>
      ${[...new Set(cases.map(c=>c.regency).filter(Boolean))].map(v=>`<option>${v}</option>`).join('')}
    </select>
  </div>
  <div id="case-table">${publicCaseTable(cases)}</div>
</div>

</div>
</div>`;

  function filter(){
    const q=$('#search').value.toLowerCase();
    const pv=$('#filter-prov').value;
    const regency=$('#filter-regency').value;
    $('#case-table').innerHTML=publicCaseTable(cases.filter(c=>
      (!q||`${c.case_id} ${c.title} ${c.category} ${c.regency} ${c.province}`.toLowerCase().includes(q))&&
      (!pv||c.province===pv)&&(!regency||c.regency===regency)
    ));
  }
  $('#search').oninput=filter;
  $('#filter-prov').onchange=filter;
  $('#filter-regency').onchange=filter;
  initializeProvinceMap(provRows);
  if(guidedDemoActive&&getCurrentDemoStep()?.id==='public-info')markGuidedStepComplete('public-info');
}

function rolePicker(){app.innerHTML=`<section class="section"><div class="eyebrow">Jelajahi Manual</div><h1>Pilih profil demo</h1><p class="muted">Setiap profil membawa identitas, peran, dan wilayah domisili simulasi. Ini bukan proses login produksi.</p><div class="cards">${profiles.map(profile=>`<div class="card"><div class="role-icon">${roles[profile.role][2]}</div><h3>${esc(profile.name)}</h3><p><b>${esc(roles[profile.role][0])}</b><br>${esc(profileAreaLabel(profile.area))}</p><p>${esc(roles[profile.role][1])}</p><button onclick="window.selectProfile('${profile.id}')">Pilih profil</button></div>`).join('')}</div></section>`}

function opdInstitutionLabel(category,province,regency,level){
  return demoOpdInstitutionLabel(category,province,regency,level);
}

function findDemoVillageProfile(context){
  return profiles.find(profile=>profile.role==='village'&&profile.area.province===context.province&&profile.area.regency===context.regency&&profile.area.district===context.district&&profile.area.village===context.village)?.id||null;
}
function findDemoDistrictProfile(context){
  return profiles.find(profile=>profile.role==='district'&&profile.area.province===context.province&&profile.area.regency===context.regency&&profile.area.district===context.district)?.id||null;
}
function findDemoOpdProfile(context){
  const level=context.submissionLevel==='province'?'province':'regency';
  const institution=opdInstitutionLabel(context.category,context.province,context.regency,level);
  return profiles.find(profile=>profile.role==='opd'&&profile.institution===institution)?.id||null;
}
function findDemoOfficialProfile(context){
  return profiles.find(profile=>profile.role==='official'&&profile.area.province===context.province&&(
    context.submissionLevel==='province'?!profile.area.regency:profile.area.regency===context.regency
  ))?.id||null;
}
function getDemoSteps(){
  const context=guidedContext;
  const ownerId=context?.ownerProfileId||'citizen-andi';
  const caseHref=context?.caseId?`#/case/${encodeURIComponent(context.caseId)}`:'#/new';
  const steps=[
    {id:'public-info',title:'Kenali Informasi Publik',role:'citizen',profileId:ownerId,href:'#/public',explanation:'Masyarakat dapat menelusuri ringkasan program dan informasi yang memang boleh diumumkan.',instruction:'Buka informasi publik terlebih dahulu. Tahap ini akan ditandai selesai setelah halaman dibuka.'},
    {id:'submit-case',title:context?'Pengajuan berhasil diregistrasi':'Buat pengajuan masyarakat',role:'citizen',profileId:ownerId,href:caseHref,explanation:context?'Pengajuan sudah memiliki Case ID dan pilihan tujuan yang menjadi dasar seluruh cabang demo.':'Masyarakat mengirim aspirasi, pengaduan, atau permintaan informasi dengan tujuan pemerintahan yang dipilih sendiri.',instruction:context?`Pengajuan ${context.caseId} ditujukan ke ${context.submissionArea} (${context.submissionLevel}).`:'Pilih tingkat tujuan dan kategori terlebih dahulu. Tahapan petugas akan menyesuaikan pilihan ini.'}
  ];
  if(!context)return steps;
  const caseDetailHref=caseHref;
  const routeStages=new Set(demoRouteStageIds(context.submissionLevel));
  if(routeStages.has('village-verify')){
    steps.push({id:'village-verify',title:'Verifikasi Desa/Kelurahan',role:'village',profileId:findDemoVillageProfile(context),href:caseDetailHref,explanation:'Pengajuan tingkat desa/kelurahan harus diperiksa oleh pemerintah desa atau kelurahan yang sesuai dengan alamat pengajuan.',instruction:'Isi catatan pemeriksaan, lalu verifikasi. Pengajuan belum boleh diteruskan sebelum tahap ini selesai.'});
    steps.push({id:'village-route',title:'Penerusan ke Kecamatan',role:'village',profileId:findDemoVillageProfile(context),href:caseDetailHref,explanation:'Setelah diverifikasi, pemerintah desa/kelurahan meneruskan pengajuan kepada kecamatan yang menaungi wilayah tersebut.',instruction:'Pastikan tujuan otomatis sesuai kecamatan pada data pengajuan, isi catatan, lalu teruskan.'});
  }
  if(routeStages.has('district-verify')){
    steps.push({id:'district-verify',title:'Verifikasi Kecamatan',role:'district',profileId:findDemoDistrictProfile(context),href:caseDetailHref,explanation:context.submissionLevel==='village'?'Kecamatan menerima hasil penerusan dari desa/kelurahan dan memeriksa koordinasi wilayah.':'Karena warga memilih tujuan kecamatan, pengajuan langsung masuk ke kecamatan tanpa melewati desa/kelurahan.',instruction:'Baca data pengajuan, isi catatan koordinasi, lalu verifikasi.'});
    steps.push({id:'district-route',title:'Penerusan ke OPD Kabupaten/Kota',role:'district',profileId:findDemoDistrictProfile(context),href:caseDetailHref,explanation:'Kecamatan meneruskan pengajuan ke OPD yang sesuai dengan kategori dan wilayah kabupaten/kota.',instruction:'Periksa nama OPD tujuan otomatis, isi catatan, lalu teruskan. Jangan mengganti tujuan ke wilayah lain.'});
  }
  const opdId=findDemoOpdProfile(context);
  steps.push({id:'opd-review',title:context.submissionLevel==='province'?'Kajian OPD Provinsi':'Kajian OPD Penanggung Jawab',role:'opd',profileId:opdId,href:caseDetailHref,explanation:context.submissionLevel==='province'?'Pengajuan yang ditujukan langsung ke provinsi masuk ke OPD provinsi yang sesuai kategori. Tidak ada tahap desa atau kecamatan pada cabang ini.':'OPD yang sesuai kategori dan wilayah menelaah substansi usulan sebelum dikirim untuk keputusan pejabat.',instruction:'Tulis hasil kajian teknis, lalu pilih Kirim untuk keputusan. Menyimpan kajian saja belum memindahkan tahap demo.'});
  const officialId=findDemoOfficialProfile(context);
  steps.push({id:'official-decision',title:context.submissionLevel==='province'?'Keputusan Pejabat Provinsi':'Keputusan Pejabat Kabupaten/Kota',role:'official',profileId:officialId,href:caseDetailHref,explanation:'Pejabat pada tingkat pemerintahan yang dipilih memberi keputusan setelah hasil kajian OPD diterima.',instruction:'Pilih Diterima atau Ditolak, lalu isi alasan dan dasar pertimbangan. Pilihan ini menentukan tahap setelahnya.'});
  if(context.decisionOutcome==='Diterima'){
    steps.push({id:'opd-implementation',title:'Realisasi oleh OPD',role:'opd',profileId:opdId,href:caseDetailHref,explanation:'Keputusan diterima belum berarti pekerjaan selesai. OPD mencatat pelaksanaan dan bukti realisasi.',instruction:'Untuk menyelesaikan skenario demo, catat progres sampai 100% beserta catatan pelaksanaan.'});
  }
  if(context.caseFinished){
    steps.push({id:'citizen-feedback',title:'Evaluasi Masyarakat',role:'citizen',profileId:ownerId,href:caseDetailHref,explanation:'Setelah proses berakhir, warga pemilik pengajuan memberikan penilaian atas respons, transparansi, ketepatan waktu, dan hasil.',instruction:'Isi penilaian sebagai pemilik pengajuan. Evaluasi tidak dapat dikirim sebelum kasus selesai.'});
  }
  if(context.feedbackSubmitted){
    steps.push({id:'document-register',title:'Registrasi Surat dan QR Antarinstansi',role:'opd',profileId:'opd-prov-pu-jateng',href:'#/documents',explanation:'Ini jalur pemerintah-ke-pemerintah yang terpisah dari pengajuan warga. OPD PU Provinsi Jawa Tengah mendaftarkan surat ke Pemerintah Pusat.',instruction:'Isi metadata surat. ID kasus opsional; kosongkan bila surat berdiri sendiri. Sistem menghasilkan ID dokumen, QR, dan lembar kendali.'});
  }
  if(context.documentRegistered){
    steps.push({id:'central-review',title:'Pemeriksaan Dokumen oleh Pusat',role:'central',profileId:'central-demo',href:'#/documents',explanation:'Pemerintah Pusat memeriksa dokumen yang baru didaftarkan dan mencatat keputusan penerimaan.',instruction:'Buka dokumen berstatus Menunggu Persetujuan Pusat, tulis catatan, lalu setujui dokumen.'});
  }
  if(context.documentApproved){
    steps.push({id:'audit',title:'Audit Trail dan Penutupan Demo',role:'auditor',profileId:'auditor-bima',href:'#/audit',explanation:'Auditor meninjau urutan aktor, waktu, status, dan catatan untuk memastikan perjalanan pengajuan dapat ditelusuri.',instruction:'Periksa jejak aktivitas. Setelah selesai, tekan Selesaikan Demo pada panel panduan.'});
  }
  return steps.map(step=>{
    const profile=profiles.find(item=>item.id===step.profileId);
    return {...step,profileName:profile?.name||'Profil demo belum tersedia'};
  });
}
function getCurrentDemoStep(){
  const steps=getDemoSteps();
  if(!steps.length)return null;
  demoStep=Math.max(0,Math.min(demoStep,steps.length-1));
  return steps[demoStep]||null;
}
function isGuidedStepComplete(stepId){return guidedCompleted.includes(stepId)}
function persistGuidedState(){
  localStorage.setItem('sitap-demo-step',String(demoStep));
  localStorage.setItem('sitap-guided-completed',JSON.stringify(guidedCompleted));
  if(guidedContext)localStorage.setItem('sitap-guided-context',JSON.stringify(guidedContext));
  else localStorage.removeItem('sitap-guided-context');
}
function markGuidedStepComplete(stepId){
  if(!guidedCompleted.includes(stepId))guidedCompleted=[...guidedCompleted,stepId];
  persistGuidedState();
  renderDemoGuide();
}
function completeAndAdvanceGuidedStep(stepId,contextPatch=null){
  if(!guidedDemoActive)return false;
  const before=getDemoSteps();
  const currentIndex=before.findIndex(step=>step.id===stepId);
  if(currentIndex<0)return false;
  if(contextPatch){
    if(stepId==='submit-case')guidedContext={...contextPatch};
    else guidedContext={...(guidedContext||{}),...contextPatch};
  }
  if(!guidedCompleted.includes(stepId))guidedCompleted=[...guidedCompleted,stepId];
  const after=getDemoSteps();
  demoStep=Math.min(currentIndex+1,after.length-1);
  persistGuidedState();
  renderDemoGuide();
  openDemoStep();
  return true;
}
function renderDemoGuide(){
  const panel=$('#demo-guide');
  if(!panel)return;
  document.body.classList.toggle('demo-guide-active',guidedDemoActive);
  if(!guidedDemoActive){panel.hidden=true;panel.innerHTML='';return}
  const steps=getDemoSteps();
  const step=steps[demoStep];
  panel.hidden=false;
  if(!step){panel.innerHTML='<div class="demo-guide-copy"><h2>Demo selesai</h2><p>Seluruh tahap yang dipilih telah diselesaikan.</p></div>';return}
  const stepIndex=demoStep+1;
  const percent=(stepIndex/steps.length)*100;
  const matchingProfile=activeProfile.id===step.profileId;
  const isComplete=isGuidedStepComplete(step.id);
  const last=demoStep===steps.length-1;
  panel.innerHTML=`<div class="demo-guide-copy"><div class="demo-guide-meta"><span>Demo terpandu · Tahap ${stepIndex} dari ${steps.length}</span><span>${esc(roles[step.role][0])} · ${esc(step.profileName||'')}</span></div><h2>${esc(step.title)}</h2><p>${esc(step.explanation)} <b>${esc(step.instruction)}</b></p><div class="demo-guide-progress"><i style="width:${percent}%"></i></div><div class="demo-guide-state ${isComplete?'is-complete':''}">${isComplete?'✓ Tahap selesai':'Tahap aktif · selesaikan tindakan sebelum melanjutkan'}</div></div><div class="demo-guide-actions"><button type="button" onclick="window.demoNav(-1)" ${demoStep===0?'disabled':''}>Sebelumnya</button><button type="button" onclick="window.openDemoStep()">${matchingProfile?'Buka tahap':'Ganti profil & buka'}</button><button type="button" class="demo-guide-next" onclick="window.demoNav(1)" ${isComplete?'':'disabled'}>${last?'Selesaikan demo':'Berikutnya'}</button><button type="button" class="demo-guide-close" onclick="window.closeGuidedDemo()">Tutup panduan</button></div>`;
}
function demoPage(){
  guidedDemoActive=true;
  localStorage.setItem('sitap-guided-demo','true');
  const steps=getDemoSteps();
  const selectedPath=guidedContext?`${guidedContext.submissionArea} (${guidedContext.submissionLevel})`:'Belum dipilih — tentukan pada formulir pengajuan.';
  app.innerHTML=`<section class="section"><div class="eyebrow">Demo Terpandu · Workflow Adaptif</div><h1>Alur SITAP mengikuti tujuan pengajuan</h1><p class="muted">Demo tidak lagi mengasumsikan semua pengajuan melewati desa. Jalur petugas dibentuk dari tingkat tujuan yang benar-benar dipilih warga, lalu setiap tahap harus diselesaikan sebelum tombol Berikutnya aktif.</p><div class="demo-path-summary"><span class="demo-path-kicker">TUJUAN SAAT INI</span><b>${esc(selectedPath)}</b><p>${guidedContext?`Kategori ${esc(guidedContext.category)} · Penanggung jawab akan disesuaikan otomatis.`:'Desa/Kelurahan: Desa → Kecamatan → OPD · Kecamatan: Kecamatan → OPD · Kabupaten/Kota: OPD daerah · Provinsi: OPD provinsi.'}</p></div><div class="demo-overview">${steps.map((step,index)=>{const profile=profiles.find(item=>item.id===step.profileId);const done=isGuidedStepComplete(step.id);return `<article class="demo-overview-step ${done?'is-complete':''}"><span>TAHAP ${index+1} · ${esc(roles[step.role][0])} · ${esc(profile?.name||step.profileName||'')}</span><h3>${esc(step.title)}</h3><p>${esc(step.instruction)}</p></article>`}).join('')}</div><div class="demo-panel"><b>${guidedContext?'Lanjutkan skenario aktif':'Mulai demonstrasi'}</b><p>${guidedContext?`Case ID: ${esc(guidedContext.caseId)}. Tujuan tidak akan diubah saat berpindah profil.`:'Mulai dari informasi publik, kemudian buat pengajuan dan pilih tingkat pemerintahan tujuan.'}</p><div class="actions"><button type="button" onclick="window.openDemoStep()">Buka tahap ${demoStep+1}</button><button type="button" class="secondary" onclick="window.startNewGuidedDemo()">Mulai demo baru</button></div></div></section>`;
  renderDemoGuide();
}
function newCase(){
  if(!featureAllowed('new')){
    app.innerHTML=shell('Buat Pengajuan','', 'new');
    return;
  }
  const area=activeProfile.area;
  const targetLevels=[['village','Desa/Kelurahan'],['district','Kecamatan'],['regency','Kabupaten/Kota'],['province','Provinsi']];
  const availableLevels=targetLevels.filter(([key])=>area[key]);
  const guidedForm=guidedDemoActive&&getCurrentDemoStep()?.id==='submit-case';
  const stages=[
    {title:'Tentukan tujuan dan instansi',description:'Pilih tingkat pemerintahan yang benar. Pilihan ini menentukan aktor yang akan menerima pengajuan pada demo.'},
    {title:'Isi identitas pengajuan',description:'Masukkan judul dan jenis laporan agar kasus mudah dikenali oleh petugas.'},
    {title:'Lengkapi uraian dan lokasi',description:'Lengkapi uraian, ringkasan, dan patokan lokasi. Data wilayah utama diambil dari profil warga.'}
  ];
  const stageMarkup=guidedForm?stages.map((stage,index)=>`<div class="guided-stage-indicator" data-stage-indicator="${index}"><span>${index+1}</span><b>${esc(stage.title)}</b></div>`).join(''):'';
  const targetOptions=availableLevels.map(([key,label])=>`<option value="${key}">${label}</option>`).join('');
  const content=`
    <div class="notice"><b>Profil warga:</b> ${esc(activeProfile.name)} · ${esc(profileAreaLabel(area))}<br>Pilih tujuan sesuai tingkat kewenangan yang ingin diuji. Demo akan menyesuaikan aktor dan tahapan secara otomatis. Jenis Permintaan Informasi belum diaktifkan karena memerlukan jalur PPID tersendiri.</div>
    ${guidedForm?`<div class="guided-form-progress"><div class="guided-stage-list">${stageMarkup}</div><div class="guided-coach" id="new-case-coach"><span class="guided-coach-kicker">PANDUAN LANGKAH 1</span><b>${esc(stages[0].title)}</b><p>${esc(stages[0].description)}</p></div></div>`:''}
    <form id="new-case">
      <fieldset class="guided-fieldset" data-guided-stage="0">
        <legend>01 · Tujuan pengajuan</legend>
        <div class="form-grid">
          <label>Jenis pengajuan<select name="type" required><option value="Aspirasi">Aspirasi</option><option value="Pengaduan">Pengaduan</option><option value="Permintaan informasi" disabled>Permintaan informasi (jalur PPID belum tersedia di demo)</option></select></label>
          <label>Kategori / instansi terkait<select name="category" id="submission-category" required><option value="Usulan Pembangunan">Usulan Pembangunan</option><option value="Infrastruktur">Infrastruktur</option><option value="Transportasi">Transportasi</option><option value="Kesehatan">Kesehatan</option><option value="Pendidikan">Pendidikan</option></select></label>
          <label>Tingkat pemerintahan tujuan<select name="submissionLevel" id="submission-level" required><option value="">Pilih tujuan pemerintahan...</option>${targetOptions}</select></label>
          <label>Wilayah tujuan (otomatis)<input id="submission-area" name="submissionArea" value="" readonly required placeholder="Pilih tingkat tujuan terlebih dahulu"></label>
        </div>
        <p class="guided-stage-help">Pemilihan ini menentukan cabang demo. Setelah memilih tujuan, periksa pratinjau urutan petugas sebelum melanjutkan.</p><div id="submission-route-preview" class="demo-path-summary submission-route-preview" hidden aria-live="polite"></div>
        ${guidedForm?'<button type="button" class="guided-stage-next" data-next-stage="0">Lanjut: identitas pengajuan <span>→</span></button>':''}
      </fieldset>
      <fieldset class="guided-fieldset" data-guided-stage="1">
        <legend>02 · Identitas pengajuan</legend>
        <div class="form-grid">
          <label>Judul pengajuan<input name="title" required maxlength="200" placeholder="Contoh: Perbaikan jalan lingkungan"></label>
          <label>Visibilitas informasi<select name="visibility"><option value="public">Publik (ringkasan disaring)</option><option value="terbatas">Terbatas</option></select></label>
        </div>
        ${guidedForm?'<div class="guided-stage-actions"><button type="button" class="guided-stage-back secondary" data-prev-stage="1">Kembali</button><button type="button" class="guided-stage-next" data-next-stage="1">Lanjut: uraian dan lokasi <span>→</span></button></div>':''}
      </fieldset>
      <fieldset class="guided-fieldset" data-guided-stage="2">
        <legend>03 · Uraian dan lokasi</legend>
        <label>Uraian lengkap<textarea name="description" required maxlength="5000" placeholder="Jelaskan masalah atau usulan. Jangan masukkan data pribadi yang tidak diperlukan."></textarea></label>
        <label>Ringkasan untuk publik (opsional)<textarea name="publicSummary" maxlength="240" placeholder="Ringkasan singkat tanpa nama, kontak, alamat rinci, atau data pribadi."></textarea></label>
        <p class="muted">Lokasi masalah mengikuti domisili profil aktif. Wilayah di bawah ini tidak dapat diubah agar rute tidak berpindah tanpa dasar.</p>
        <div class="form-grid">
          <label>Provinsi<input name="province" value="${esc(area.province||'')}" readonly required></label>
          <label>Kabupaten/kota<input name="regency" value="${esc(area.regency||'')}" readonly required></label>
          <label>Kecamatan<input name="district" value="${esc(area.district||'')}" readonly required></label>
          <label>Desa/kelurahan<input name="village" value="${esc(area.village||'')}" readonly required></label>
          <label>Lokasi spesifik<input name="location" maxlength="255" placeholder="Patokan lokasi, tanpa data pribadi"></label>
          <label>Lampiran simulasi<input type="file" name="attachment" accept="image/jpeg,image/png,image/webp,application/pdf"></label>
        </div>
        ${guidedForm?'<button type="button" class="guided-stage-back secondary" data-prev-stage="2">Kembali ke identitas</button>':''}<button type="submit" id="new-case-submit">Kirim Pengajuan</button>
      </fieldset>
    </form>`;
  app.innerHTML=shell('Buat Pengajuan',content,'new');
  const form=$('#new-case');
  const level=$('#submission-level'),category=$('#submission-category'),areaInput=$('#submission-area');
  const routePreview=$('#submission-route-preview');
  const routeLabels={
    'village-verify':'Desa/Kelurahan memverifikasi',
    'village-route':'Desa/Kelurahan meneruskan ke kecamatan',
    'district-verify':'Kecamatan memverifikasi',
    'district-route':'Kecamatan meneruskan ke OPD',
    'opd-review':'OPD tujuan melakukan kajian',
    'official-decision':'Pejabat pada tingkat tujuan menetapkan keputusan'
  };
  function updateRoutePreview(){
    if(!level.value||!areaInput.value){routePreview.hidden=true;routePreview.innerHTML='';return}
    const levelLabel=targetLevels.find(([key])=>key===level.value)?.[1]||level.value;
    const opdName=demoOpdInstitutionLabel(category.value,area.province,area.regency,level.value==='province'?'province':'regency');
    const labels=demoRouteStageIds(level.value).map(stageId=>stageId==='district-route'
      ?`Kecamatan meneruskan ke ${opdName}`
      :stageId==='opd-review'?`${opdName} melakukan kajian`
      :stageId==='official-decision'?`Pejabat ${level.value==='province'?'provinsi':'kabupaten/kota'} menetapkan keputusan`
      :routeLabels[stageId]);
    const sequence=['Masyarakat mengirim pengajuan',...labels,'Jika diterima: OPD merealisasikan → masyarakat mengevaluasi. Jika ditolak: masyarakat mengevaluasi keputusan.'];
    routePreview.hidden=false;
    routePreview.innerHTML=`<span class="demo-path-kicker">PRATINJAU RUTE DEMO · ${esc(levelLabel.toUpperCase())}</span><b>${esc(areaInput.value)} · ${esc(category.value)}</b><p>${sequence.map(esc).join(' → ')}</p>`;
  }
  level.onchange=()=>{areaInput.value=area[level.value]||'';areaInput.title=areaInput.value?`Tujuan: ${areaInput.value}`:'Pilih tingkat tujuan';updateRoutePreview();};
  category.onchange=updateRoutePreview;
  if(guidedForm){
    let currentStage=0;
    const coach=$('#new-case-coach');
    const stageFields=[...form.querySelectorAll('[data-guided-stage]')];
    const nextButtons=[...form.querySelectorAll('[data-next-stage]')];
    const previousButtons=[...form.querySelectorAll('[data-prev-stage]')];
    const submitButton=$('#new-case-submit');
    const updateStage=()=>{
      stageFields.forEach((fieldset,index)=>{
        fieldset.disabled=index>currentStage;
        fieldset.classList.toggle('is-current',index===currentStage);
        fieldset.classList.toggle('is-complete',index<currentStage);
      });
      document.querySelectorAll('[data-stage-indicator]').forEach((item,index)=>{
        item.classList.toggle('is-current',index===currentStage);
        item.classList.toggle('is-complete',index<currentStage);
      });
      coach.innerHTML=`<span class="guided-coach-kicker">PANDUAN LANGKAH ${currentStage+1} DARI 3</span><b>${esc(stages[currentStage].title)}</b><p>${esc(stages[currentStage].description)}</p>`;
      nextButtons.forEach(button=>button.hidden=Number(button.dataset.nextStage)!==currentStage);
      previousButtons.forEach(button=>button.hidden=Number(button.dataset.prevStage)!==currentStage);
      submitButton.hidden=currentStage!==2;
    };
    previousButtons.forEach(button=>button.addEventListener('click',()=>{
      currentStage=Math.max(0,currentStage-1);
      updateStage();
      stageFields[currentStage].scrollIntoView({behavior:'smooth',block:'center'});
    }));
    nextButtons.forEach(button=>button.addEventListener('click',()=>{
      const current=stageFields[currentStage];
      if(!current.checkValidity()){current.reportValidity();return}
      if(currentStage===0&&(!level.value||!areaInput.value)){toast('Tentukan tingkat dan wilayah tujuan terlebih dahulu.');return}
      currentStage=Math.min(2,currentStage+1);
      updateStage();
      stageFields[currentStage].scrollIntoView({behavior:'smooth',block:'center'});
    }));
    updateStage();
  }else{
    form.querySelectorAll('fieldset').forEach(fieldset=>fieldset.disabled=false);
    form.querySelectorAll('[data-next-stage],[data-prev-stage]').forEach(button=>button.remove());
  }
  form.onsubmit=async e=>{
    e.preventDefault();
    if(!level.value||!areaInput.value){toast('Pilih tingkat tujuan dan pastikan wilayah tujuan terisi.');return}
    try{
      const body=new FormData(form);
      body.append('profileId',activeProfile.id);
      const r=await api('/api/cases',{method:'POST',body});
      toast(`Pengajuan berhasil dibuat: ${r.caseId}`);
      if(guidedDemoActive&&getCurrentDemoStep()?.id==='submit-case'){
        const context={
          caseId:r.caseId, ownerProfileId:activeProfile.id, submissionLevel:level.value,
          category:category.value, province:area.province||'', regency:area.regency||'',
          district:area.district||'', village:area.village||'', submissionArea:area[level.value]||'',
          decisionOutcome:'Belum ada', caseFinished:false, feedbackSubmitted:false,
          documentRegistered:false, documentApproved:false
        };
        completeAndAdvanceGuidedStep('submit-case',context);
      }else location.hash=`#/case/${encodeURIComponent(r.caseId)}`;
    }catch(x){toast(x.message)}
  };
}
function guidedCaseActionAllowed(c,step){
  if(!guidedDemoActive||!guidedContext||guidedContext.caseId!==c.case_id)return true;
  if(!step||step.href!==`#/case/${encodeURIComponent(c.case_id)}`)return false;
  const role=activeRole;
  if(step.id==='village-verify')return role==='village'&&c.submission_level==='village'&&c.process_status==='Diajukan';
  if(step.id==='village-route')return role==='village'&&c.submission_level==='village'&&c.process_status==='Terverifikasi Desa';
  if(step.id==='district-verify')return role==='district'&&((c.submission_level==='district'&&c.process_status==='Diajukan')||(c.submission_level==='village'&&c.process_status==='Diteruskan ke Kecamatan'));
  if(step.id==='district-route')return role==='district'&&['village','district'].includes(c.submission_level)&&c.process_status==='Terverifikasi Kecamatan';
  if(step.id==='opd-review')return role==='opd'&&c.decision_outcome==='Belum ada'&&['Diteruskan ke OPD','Dalam Penanganan'].includes(c.process_status);
  if(step.id==='official-decision')return role==='official'&&c.process_status==='Menunggu Keputusan'&&c.decision_outcome==='Belum ada';
  if(step.id==='opd-implementation')return role==='opd'&&c.decision_outcome==='Diterima'&&['Dalam Perencanaan','Dalam Pelaksanaan'].includes(c.process_status);
  if(step.id==='citizen-feedback')return role==='citizen'&&(c.owner_profile_id===activeProfile.id||c.owner_name===activeProfile.name)&&c.process_status==='Selesai'&&!c.has_feedback;
  return false;
}

function actionForm(c){
  if(activeRole==='village'){
    if(c.submission_level==='village'&&c.process_status==='Diajukan')return `<form id="action"><h3>Verifikasi desa</h3><label>Catatan hasil verifikasi<textarea name="note" required placeholder="Tuliskan hasil pemeriksaan administrasi dan kewilayahan."></textarea></label><button type="submit" value="verify">Verifikasi pengajuan</button></form>`;
    if(c.submission_level==='village'&&c.process_status==='Terverifikasi Desa')return `<form id="action"><h3>Penerusan ke kecamatan</h3><label>Instansi tujuan<input name="target" value="${esc(c.district)}" readonly required></label><label>Catatan penerusan<textarea name="note" required></textarea></label><button type="submit" name="action" value="route">Teruskan ke kecamatan</button></form>`;
  }
  if(activeRole==='district'){
    if((c.submission_level==='district'&&c.process_status==='Diajukan')||(c.submission_level==='village'&&c.process_status==='Diteruskan ke Kecamatan'))return `<form id="action"><h3>Verifikasi kecamatan</h3><label>Catatan hasil koordinasi<textarea name="note" required placeholder="Tuliskan hasil pemeriksaan dan koordinasi wilayah."></textarea></label><button type="submit" value="verify">Verifikasi kecamatan</button></form>`;
    if((c.submission_level==='district'||c.submission_level==='village')&&c.process_status==='Terverifikasi Kecamatan')return `<form id="action"><h3>Penerusan ke OPD</h3><label>Instansi tujuan (ditentukan kategori dan wilayah)<input name="target" value="${esc(opdInstitutionLabel(c.category,c.province,c.regency,'regency'))}" readonly required></label><label>Catatan penerusan<textarea name="note" required></textarea></label><button type="submit" name="action" value="route">Teruskan ke OPD</button></form>`;
  }
  if(activeRole==='opd'){
    if(c.decision_outcome==='Belum ada'&&['Diteruskan ke OPD','Dalam Penanganan'].includes(c.process_status))return `<form id="action"><h3>Kajian teknis OPD</h3><p class="muted">Pada tahap ini OPD menelaah usulan. Progres realisasi belum boleh diubah sebelum ada keputusan pejabat.</p><label>Catatan kajian<textarea name="note" required placeholder="Tuliskan hasil telaah teknis, kebutuhan, dan rekomendasi."></textarea></label><div class="actions"><button type="submit" name="action" value="review">Simpan kajian</button><button type="submit" class="secondary" name="action" value="submit">Kirim untuk keputusan</button></div></form>`;
    if(c.decision_outcome==='Diterima'&&['Dalam Perencanaan','Dalam Pelaksanaan'].includes(c.process_status))return `<form id="action" enctype="multipart/form-data"><h3>Realisasi program</h3><label>Progres 0–100<input type="number" name="progress" min="${c.progress}" max="100" step="1" value="${c.progress}" required></label><label>Catatan pelaksanaan<textarea name="note" required placeholder="Catatan progres atau hasil pelaksanaan."></textarea></label><label>Bukti pelaksanaan<input type="file" name="evidence" accept=".pdf,image/png,image/jpeg,image/webp"></label><button type="submit" value="implementation">Simpan realisasi</button></form>`;
    return `<div class="card"><h3>Tidak ada tindakan OPD</h3><p class="muted">OPD hanya dapat mengkaji usulan yang diteruskan kepadanya atau mencatat realisasi setelah keputusan diterima.</p></div>`;
  }
  if(activeRole==='official'){
    if(c.process_status==='Menunggu Keputusan'&&c.decision_outcome==='Belum ada')return `<form id="action"><h3>Keputusan pejabat</h3><label>Hasil keputusan<select name="outcome"><option value="Diterima">Diterima</option><option value="Ditolak">Ditolak</option></select></label><label>Alasan keputusan<textarea name="reason" required></textarea></label><label>Dasar pertimbangan<textarea name="consideration" required></textarea></label><button type="submit">Tetapkan keputusan</button></form>`;
    return `<div class="card"><h3>Belum ada keputusan yang menunggu</h3><p class="muted">Keputusan hanya dapat diberikan setelah OPD mengirimkan hasil kajian.</p></div>`;
  }
  const isOwner=c.owner_profile_id===activeProfile.id||c.owner_name===activeProfile.name;
  if(activeRole==='citizen'&&isOwner&&c.process_status==='Selesai'&&!c.has_feedback)return `<form id="action"><h3>Evaluasi hasil penanganan</h3><div class="form-grid">${[['responsiveness','Responsivitas'],['transparency','Transparansi'],['timeliness','Ketepatan waktu'],['resultScore','Hasil penyelesaian']].map(r=>`<label>${r[1]}<select name="${r[0]}">${[5,4,3,2,1].map(x=>`<option value="${x}">${x} / 5</option>`).join('')}</select></label>`).join('')}</div><label>Komentar<textarea name="comment"></textarea></label><button type="submit">Kirim evaluasi</button></form>`;
  if(activeRole==='citizen'&&c.has_feedback)return `<div class="card"><h3>Evaluasi sudah dikirim</h3><p class="muted">Terima kasih. Evaluasi untuk pengajuan ini sudah tercatat.</p></div>`;
  return `<div class="card"><h3>Informasi akses</h3><p class="muted">Tidak ada tindakan yang tersedia untuk peran ini. Pilih profil lain untuk melanjutkan alur simulasi.</p></div>`;
}

async function caseDetail(id,viewRole=activeRole){
  try{
    const currentGuideStep=getCurrentDemoStep();
    if(guidedDemoActive&&guidedContext?.caseId&&currentGuideStep?.href?.startsWith('#/case/')&&id!==guidedContext.caseId){
      toast('Demo terpandu sedang mengunci pengajuan yang sedang diuji.');
      openDemoStep();
      return;
    }
    const c=await apiForRole(`/api/cases/${encodeURIComponent(id)}`,viewRole);
    const publicViewer=viewRole==='public';
    if(publicViewer){
      const local=c.detail_scope==='local',approved=c.detail_scope==='approved',hasStages=local||approved;
      const area=local?`${c.village}, ${c.district}, ${c.regency}`:`${c.regency}, ${c.province}`;
      const eventRows=(c.events||[]).map(e=>`<div class="event"><b>${esc(e.action)}</b>${e.after_status?`<br><span>${esc(e.after_status)}</span>`:''}${e.note?`<br><span>${esc(e.note)}</span>`:''}${e.actor?`<br><small>${esc(e.actor)} &middot; ${esc(e.role)} &middot; ${new Date(e.created_at).toLocaleString('id-ID')}</small>`:`<br><small>${new Date(e.created_at).toLocaleString('id-ID')}</small>`}</div>`).join('');
      const content=`<div class="notice"><b>${esc(c.category)}</b> &middot; ${esc(area)}${c.decision_outcome?` &middot; ${badge(c.decision_outcome)}`:''}</div><div class="detail-grid section"><div class="grid"><div class="card">${hasStages?`<div class="actions">${c.process_status?badge(c.process_status):''} ${c.implementation_status?badge(c.implementation_status):''}</div>`:''}<h3>Ringkasan program</h3><p>${esc(local?c.description:(c.public_summary||c.title))}</p>${local&&c.responsible_institution?`<p class="muted"><b>Instansi penanggung jawab:</b> ${esc(c.responsible_institution)}</p>`:''}${hasStages&&c.progress?`<b>Realisasi ${c.progress}%</b><div class="progress"><i style="width:${c.progress}%"></i></div>`:''}</div>${local&&c.decision?`<div class="card"><h3>Keputusan: ${badge(c.decision.outcome)}</h3><p><b>Alasan:</b> ${esc(c.decision.reason)}</p><p><b>Dasar:</b> ${esc(c.decision.consideration)}</p></div>`:''}${hasStages?`<div class="card"><h3>${local?'Riwayat wilayah':'Tahapan program yang disetujui'}</h3><div class="timeline">${eventRows||'<p class="muted">Belum ada riwayat publik.</p>'}</div></div>`:`<div class="card" role="status"><h3>Detail proses belum ditampilkan</h3><p class="muted">Rincian administratif hanya tersedia bagi warga di wilayah terkait dan role yang berwenang. Tahapan program lintas wilayah ditampilkan setelah disetujui.</p></div>`}</div>${local?`<aside>${actionForm(c)}</aside>`:''}</div>`;
      app.innerHTML=shell(c.title,content,viewRole==='public'?'public':'cases');
      return;
    }
    const submissionTarget=c.submission_area?`<br><b>Tingkat tujuan:</b> ${esc(c.submission_level)} &middot; ${esc(c.submission_area)}`:'';
    const guideStep=getCurrentDemoStep();
    const showGuidedAction=guidedCaseActionAllowed(c,guideStep);
    const guidedHint=guidedDemoActive&&guidedContext?.caseId===id&&guideStep?.href===`#/case/${encodeURIComponent(id)}`
      ?`<div class="guided-coach guided-action-coach"><span class="guided-coach-kicker">TAHAP DEMO AKTIF</span><b>${esc(guideStep.title)}</b><p>${esc(guideStep.instruction)}</p></div>`:'';
    const guidedActionContent=guidedDemoActive&&guidedContext?.caseId===id&&!showGuidedAction
      ?`<div class="guided-locked"><b>Tindakan dikunci sementara</b><p>Tindakan untuk status saat ini bukan bagian dari tahap demo yang sedang aktif. Gunakan tombol Berikutnya/Sebelumnya pada panduan untuk berpindah tahap.</p></div>`
      :actionForm(c);
    const content=`<div class="notice"><b>${esc(c.case_id)}</b> &middot; ${esc(c.category)} &middot; ${esc(c.village)}, ${esc(c.district)}, ${esc(c.regency)}${submissionTarget}</div><div class="detail-grid section"><div class="grid"><div class="card"><div class="actions">${badge(c.process_status)} ${badge(c.decision_outcome)} ${badge(c.implementation_status)}</div><h3>Ringkasan pengajuan</h3><p>${esc(c.description)}</p><p class="muted"><b>Instansi:</b> ${esc(c.responsible_institution)}<br><b>Pelapor simulasi:</b> ${esc(c.owner_name)}</p>${c.progress?`<b>Realisasi ${c.progress}%</b><div class="progress"><i style="width:${c.progress}%"></i></div>`:''}</div>${c.decision?`<div class="card"><h3>Keputusan: ${badge(c.decision.outcome)}</h3><p><b>Alasan:</b> ${esc(c.decision.reason)}</p><p><b>Dasar:</b> ${esc(c.decision.consideration)}</p><small>Simulasi oleh ${esc(c.decision.official)}</small></div>`:''}<div class="card"><h3>Riwayat aktivitas</h3><div class="timeline">${c.events.map(e=>`<div class="event"><b>${esc(e.action)}</b><br><span>${esc(e.note||'')}</span><br><small>${esc(e.actor)} &middot; ${esc(e.role)} &middot; ${new Date(e.created_at).toLocaleString('id-ID')}</small></div>`).join('')}</div></div></div><aside>${guidedHint}${guidedActionContent}</aside></div>`;
    app.innerHTML=shell(c.title,content);
    const f=$('#action');
    if(f)f.onsubmit=async e=>{
      e.preventDefault();
      try{
        let endpoint='',body;const form=new FormData(f);const action=e.submitter?.value||'';
        if(activeRole==='opd'){endpoint=`/api/cases/${id}/progress`;form.append('role','opd');form.append('profileId',activeProfile.id);form.set('action',e.submitter?.value||'implementation');body=form}
        else{let o=Object.fromEntries(form);o.role=activeRole;o.profileId=activeProfile.id;o.action=e.submitter?.value||'';endpoint=activeRole==='official'?`/api/cases/${id}/decision`:activeRole==='citizen'?`/api/cases/${id}/feedback`:e.submitter?.value==='route'?`/api/cases/${id}/route`:`/api/cases/${id}/verify`;body=JSON.stringify(o)}
        const result=await api(endpoint,{method:'POST',headers:body instanceof FormData?{}:{'Content-Type':'application/json'},body});
        toast('Perubahan tersimpan dan dicatat pada audit trail.');
        const step=getCurrentDemoStep();
        if(guidedDemoActive&&guidedContext?.caseId===id&&step?.href===`#/case/${encodeURIComponent(id)}`){
          if(step.id==='village-verify'&&activeRole==='village'&&action==='verify'){
            completeAndAdvanceGuidedStep(step.id);
            return;
          }
          if(['village-route','district-route'].includes(step.id)&&['village','district'].includes(activeRole)&&action==='route'){
            completeAndAdvanceGuidedStep(step.id);
            return;
          }
          if(step.id==='district-verify'&&activeRole==='district'&&action==='verify'){
            completeAndAdvanceGuidedStep(step.id);
            return;
          }
          if(step.id==='opd-review'&&activeRole==='opd'&&action==='submit'){
            completeAndAdvanceGuidedStep(step.id);
            return;
          }
          if(step.id==='official-decision'&&activeRole==='official'){
            const outcome=String(form.get('outcome')||'');
            completeAndAdvanceGuidedStep(step.id,{decisionOutcome:outcome,caseFinished:outcome==='Ditolak'});
            return;
          }
          if(step.id==='opd-implementation'&&activeRole==='opd'){
            if(result.status==='Selesai'){
              completeAndAdvanceGuidedStep(step.id,{caseFinished:true});
              return;
            }
            toast('Progres sudah dicatat. Untuk menutup demo, lanjutkan progres sampai 100%.');
          }
          if(step.id==='citizen-feedback'&&activeRole==='citizen'){
            completeAndAdvanceGuidedStep(step.id,{feedbackSubmitted:true});
            return;
          }
        }
        await caseDetail(id,viewRole);
      }catch(x){toast(x.message)}
    };
  }catch(x){app.innerHTML=`<p>${esc(x.message)}</p>`}
}

async function inbox(){
  if(!featureAllowed('inbox')){app.innerHTML=shell('Inbox Pengajuan','', 'inbox');return}
  const cases=await apiForRole('/api/cases');
  let title=activeRole==='official'?'Antrean Keputusan':activeRole==='opd'?'Antrean Penanganan':'Inbox Pengajuan';
  let filtered=cases.filter(c=>activeRole==='official'?c.process_status==='Menunggu Keputusan':activeRole==='opd'?((c.decision_outcome==='Belum ada'&&['Diteruskan ke OPD','Dalam Penanganan'].includes(c.process_status))||(c.decision_outcome==='Diterima'&&['Dalam Perencanaan','Dalam Pelaksanaan'].includes(c.process_status))):activeRole==='village'?c.submission_level==='village'&&['Diajukan','Terverifikasi Desa'].includes(c.process_status):activeRole==='district'?((c.submission_level==='district'&&c.process_status==='Diajukan')||(c.submission_level==='village'&&['Diteruskan ke Kecamatan','Terverifikasi Kecamatan'].includes(c.process_status))):true);
  app.innerHTML=shell(title,`<p class="muted">Pilih satu pengajuan untuk menampilkan tindakan sesuai peran aktif.</p>${table(filtered)}`)
}

async function mine(){if(!featureAllowed('mine')){app.innerHTML=shell('Pengajuan Saya','', 'mine');return}const cases=(await apiForRole('/api/cases')).filter(c=>c.owner_profile_id===activeProfile.id||c.owner_name===activeProfile.name);app.innerHTML=shell('Pengajuan Saya',`${table(cases)}`)}

async function audit(){
  if(!featureAllowed('audit')){app.innerHTML=shell('Audit Trail','', 'audit');return}
  const allRows=await apiForRole('/api/audit');
  const rows=guidedDemoActive&&guidedContext?.caseId?allRows.filter(row=>row.case_id===guidedContext.caseId):allRows;
  app.innerHTML=shell('Audit Trail',`<p class="notice">Peran auditor bersifat hanya-baca. Riwayat tidak dapat diubah atau dihapus melalui antarmuka.</p><div class="table-wrap"><table><thead><tr><th>Waktu</th><th>Kasus</th><th>Aktivitas</th><th>Aktor</th><th>Perubahan</th></tr></thead><tbody>${rows.map(e=>`<tr><td style="font-size:11px;white-space:nowrap">${new Date(e.created_at).toLocaleString('id-ID')}</td><td><a class="case-link" href="#/case/${e.case_id}">${e.case_id}</a><br><small>${esc(e.title)}</small></td><td>${esc(e.action)}<br><small>${esc(e.note||'')}</small></td><td>${esc(e.actor)}<br><small>${esc(e.role)} &middot; ${esc(e.institution)}</small></td><td style="font-size:12px">${esc(e.before_status||'—')} &rarr; ${esc(e.after_status||'—')}</td></tr>`).join('')}</tbody></table></div>`);
  if(guidedDemoActive&&getCurrentDemoStep()?.id==='audit')markGuidedStepComplete('audit');
}

async function documents(){
  if(!featureAllowed('documents')){
    app.innerHTML=shell('Registrasi Dokumen & QR','', 'documents');
    return;
  }
  const isCentral=activeRole==='central';
  const docStep=getCurrentDemoStep();
  const guidedDocForm=guidedDemoActive&&!isCentral&&docStep?.id==='document-register'&&!guidedContext?.documentRegistered;
  const documentAlreadyRegistered=guidedDemoActive&&!isCentral&&docStep?.id==='document-register'&&Boolean(guidedContext?.documentRegistered);
  const docCoach=guidedDemoActive&&docStep&&['document-register','central-review'].includes(docStep.id)
    ?`<div class="guided-coach guided-action-coach"><span class="guided-coach-kicker">TAHAP DEMO AKTIF</span><b>${esc(docStep.title)}</b><p>${esc(docStep.instruction)}</p></div>`:'';
  const registrationMarkup=documentAlreadyRegistered
    ?`<div class="card section"><h3>Dokumen sudah diregistrasikan</h3><p>ID dokumen: <b>${esc(guidedContext.documentId||'')}</b></p><p>QR dan lembar kendali dapat dibuka kembali di bawah ini. Tekan Berikutnya pada panduan untuk mengalihkan peran ke Pemerintah Pusat.</p><img src="/api/documents/${encodeURIComponent(guidedContext.documentId||'')}/qr.png${profileQuery()}" width="180" alt="QR dokumen terdaftar"><div class="actions"><a class="button" href="/api/documents/${encodeURIComponent(guidedContext.documentId||'')}/qr.png${profileQuery()}" download>Unduh QR PNG</a><a class="button secondary" href="/api/documents/${encodeURIComponent(guidedContext.documentId||'')}/cover-sheet${profileQuery()}">Unduh Lembar Kendali PDF</a></div></div>`
    :`<form id="doc" method="post" enctype="multipart/form-data" onsubmit="event.preventDefault()">
      <div class="form-grid"><label>Instansi pengaju<input name="sourceInstitution" value="${esc(activeProfile.institution||profileAreaLabel(activeProfile.area))}" readonly required></label><label>Instansi tujuan (otomatis)<input name="targetInstitution" value="Pemerintah Pusat - Kementerian SITAP Demo" readonly required></label></div>
      ${guidedDocForm?`<div class="guided-form-progress"><div class="guided-stage-list"><div class="guided-stage-indicator is-current" data-doc-stage-indicator="0"><span>1</span><b>Metadata surat</b></div><div class="guided-stage-indicator" data-doc-stage-indicator="1"><span>2</span><b>Keterangan pendukung</b></div></div><div class="guided-coach" id="doc-coach"><span class="guided-coach-kicker">PANDUAN DOKUMEN 1 DARI 2</span><b>Isi identitas surat</b><p>Mulai dari judul, nomor, dan tanggal surat. Bagian berikutnya akan terbuka setelah metadata wajib valid.</p></div></div>`:''}
      <fieldset class="guided-fieldset" data-doc-stage="0"><legend>01 · Metadata surat</legend><div class="form-grid"><label>Judul dokumen<input name="title" required maxlength="200"></label><label>Nomor surat<input name="letterNumber" required maxlength="100"></label><label>Tanggal surat<input type="date" name="letterDate" required></label></div>${guidedDocForm?'<button type="button" class="guided-stage-next" data-doc-next="0">Lanjut: keterangan pendukung <span>→</span></button>':''}</fieldset>
      <fieldset class="guided-fieldset" data-doc-stage="1"><legend>02 · Keterangan pendukung</legend>${guidedDocForm?'<button type="button" class="guided-stage-back secondary" data-doc-prev="1">Kembali ke metadata surat</button>':''}<label>ID kasus terkait (opsional)<input name="caseId" value="" placeholder="Kosongkan bila dokumen berdiri sendiri"></label><p class="muted">ID kasus hanya diisi bila surat memang terkait pengajuan yang berada dalam kewenangan instansi penerbit. Untuk alur antarlembaga yang berdiri sendiri, biarkan kosong.</p><label>Deskripsi<textarea name="description" maxlength="3000" placeholder="Ringkasan isi dan tujuan pengiriman surat"></textarea></label><label>File dokumen simulasi<input type="file" name="file" accept=".pdf,.doc,.docx"></label><button type="submit" id="doc-submit">Daftarkan dan kirim ke pusat</button></fieldset>
    </form>`;
  const content=isCentral
    ?`${docCoach}<p class="notice">Pemerintah Pusat meninjau dokumen yang ditujukan ke pusat. Baca metadata dan catatan daerah, lalu setujui atau minta perbaikan dengan alasan.</p><div id="document-list" class="section"></div>`
    :`${docCoach}<p class="notice">Dokumen daerah dikirim ke Pemerintah Pusat untuk ditinjau. QR hanya memuat tautan verifikasi metadata, bukan isi dokumen sensitif.</p>${registrationMarkup}<div id="doc-result"></div><div id="document-list" class="section"></div>`;
  app.innerHTML=shell(isCentral?'Pemeriksaan Dokumen Pusat':'Registrasi Dokumen & QR',content,'documents');
  if(guidedDocForm){
    const form=$('#doc');
    const stages=[...form.querySelectorAll('[data-doc-stage]')];
    const buttons=[...form.querySelectorAll('[data-doc-next]')];
    const previousButtons=[...form.querySelectorAll('[data-doc-prev]')];
    let currentStage=0;
    const updateDocStage=()=>{
      stages.forEach((fieldset,index)=>{fieldset.disabled=index>currentStage;fieldset.classList.toggle('is-current',index===currentStage);fieldset.classList.toggle('is-complete',index<currentStage)});
      document.querySelectorAll('[data-doc-stage-indicator]').forEach((item,index)=>{item.classList.toggle('is-current',index===currentStage);item.classList.toggle('is-complete',index<currentStage)});
      $('#doc-coach').innerHTML=currentStage===0
        ?'<span class="guided-coach-kicker">PANDUAN DOKUMEN 1 DARI 2</span><b>Isi identitas surat</b><p>Lengkapi judul, nomor, dan tanggal surat terlebih dahulu.</p>'
        :'<span class="guided-coach-kicker">PANDUAN DOKUMEN 2 DARI 2</span><b>Lengkapi keterangan pendukung</b><p>ID kasus boleh kosong bila surat berdiri sendiri. Setelah itu, registrasikan agar QR dan lembar kendali dibuat.</p>';
      buttons.forEach(button=>button.hidden=Number(button.dataset.docNext)!==currentStage);
      previousButtons.forEach(button=>button.hidden=Number(button.dataset.docPrev)!==currentStage);
      $('#doc-submit').hidden=currentStage!==1;
    };
    previousButtons.forEach(button=>button.addEventListener('click',()=>{currentStage=0;updateDocStage();stages[currentStage].scrollIntoView({behavior:'smooth',block:'center'});}));
    buttons.forEach(button=>button.addEventListener('click',()=>{
      if(!stages[currentStage].checkValidity()){stages[currentStage].reportValidity();return}
      currentStage=1;updateDocStage();stages[currentStage].scrollIntoView({behavior:'smooth',block:'center'});
    }));
    updateDocStage();
  }else{
    const form=$('#doc');
    form?.querySelectorAll('fieldset').forEach(fieldset=>fieldset.disabled=false);
    form?.querySelectorAll('[data-doc-next],[data-doc-prev]').forEach(button=>button.remove());
  }
  const host=$('#document-list');

  async function loadDocuments(){
    try{
      const docs=await apiForRole('/api/documents');
      if(!Array.isArray(docs))throw Error('Daftar dokumen tidak tersedia. Mulai ulang server SITAP lalu coba kembali.');
      const visibleDocs=guidedDemoActive&&['document-register','central-review'].includes(docStep?.id)?(guidedContext?.documentId?docs.filter(doc=>doc.document_id===guidedContext.documentId):[]):docs;
      host.innerHTML=`<div class="panel"><div class="panel-title"><h3>${isCentral?'Dokumen masuk':'Riwayat dokumen'}</h3><small>${visibleDocs.length} dokumen</small></div>${visibleDocs.length?`<div class="table-wrap"><table><thead><tr><th>Dokumen</th><th>Asal &amp; tujuan</th><th>Status</th><th>Catatan pemeriksaan</th><th>QR</th>${isCentral?'<th>Tindakan pusat</th>':''}</tr></thead><tbody>${visibleDocs.map(doc=>{
        const awaiting=doc.status==='Menunggu Persetujuan Pusat'||doc.status==='Perlu Perbaikan';
        const secureQuery=profileQuery();
        return `<tr><td><b>${esc(doc.document_id)}</b><br>${esc(doc.title)}${doc.case_id?`<br><small>Kasus ${esc(doc.case_id)}</small>`:''}</td><td>${esc(doc.source_institution)}<br><small>→ ${esc(doc.target_institution)}</small></td><td>${esc(doc.status)}${doc.reviewed_by?`<br><small>Ditinjau ${esc(doc.reviewed_by)}</small>`:''}</td><td>${esc(doc.review_note||'—')}</td><td><a href="/api/documents/${encodeURIComponent(doc.document_id)}/qr.png${secureQuery}" download>Unduh QR</a></td>${isCentral?`<td>${awaiting?`<form class="document-review" data-document="${esc(doc.document_id)}" onsubmit="event.preventDefault()"><textarea name="note" required placeholder="Catatan pemeriksaan pusat"></textarea><div class="actions"><button type="submit" name="decision" value="approve">Setujui</button><button type="submit" class="secondary" name="decision" value="reject" ${guidedDemoActive&&docStep?.id==='central-review'?'disabled title="Pada demo terpandu, pilih Setujui untuk melanjutkan ke audit. Gunakan mode manual untuk menguji pengembalian dokumen."':''}>Minta perbaikan</button></div></form>`:'—'}</td>`:''}</tr>`;
      }).join('')}</tbody></table></div>`:'<p class="empty-note">Belum ada dokumen.</p>'}</div>`;
      if(isCentral)host.querySelectorAll('.document-review').forEach(form=>form.addEventListener('submit',async event=>{
        event.preventDefault();
        const decision=event.submitter?.value;
        if(!decision){toast('Pilih persetujuan atau permintaan perbaikan.');return}
        try{
          const result=await api(`/api/documents/${encodeURIComponent(form.dataset.document)}/review`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({profileId:activeProfile.id,decision,note:new FormData(form).get('note')})});
          toast(result.status==='Disetujui Pusat'?'Dokumen disetujui Pemerintah Pusat.':'Dokumen dikembalikan untuk perbaikan.');
          if(guidedDemoActive&&getCurrentDemoStep()?.id==='central-review'&&decision==='approve'){
            guidedContext={...(guidedContext||{}),documentApproved:true};
            markGuidedStepComplete('central-review');
            await loadDocuments();
            return;
          }
          await loadDocuments();
        }catch(error){toast(error.message)}
      }));
      return true;
    }catch(error){
      host.innerHTML=`<p class="role-warning" role="alert">Riwayat dokumen gagal dimuat: ${esc(error.message)}</p>`;
      return false;
    }
  }

  if(isCentral){await loadDocuments();return}
  const registrationForm=$('#doc');
  registrationForm?.addEventListener('submit',async e=>{
    e.preventDefault();
    try{
      const body=new FormData(e.target);
      body.append('role',activeRole);body.append('profileId',activeProfile.id);
      const r=await api('/api/documents',{method:'POST',body});
      const secureQuery=profileQuery();
      $('#doc-result').innerHTML=`<div class="card section"><h3>Dokumen dikirim ke Pemerintah Pusat</h3><p><b>${esc(r.documentId)}</b><br>Status: Menunggu Persetujuan Pusat. QR memuat tautan verifikasi metadata.</p><img src="/api/documents/${encodeURIComponent(r.documentId)}/qr.png${secureQuery}" width="180" alt="QR verifikasi ${esc(r.documentId)}"><div class="actions"><a class="button" href="/api/documents/${encodeURIComponent(r.documentId)}/qr.png${secureQuery}" download>Unduh QR PNG</a><a class="button secondary" href="/api/documents/${encodeURIComponent(r.documentId)}/cover-sheet${secureQuery}">Unduh Lembar Kendali PDF</a><a class="button secondary" href="#/verify/${encodeURIComponent(r.token)}">Buka Verifikasi</a></div></div>`;
      toast('Dokumen tercatat dan menunggu persetujuan pusat.');
      if(guidedDemoActive&&getCurrentDemoStep()?.id==='document-register'){
        guidedContext={...(guidedContext||{}),documentRegistered:true,documentId:r.documentId,documentToken:r.token};
        markGuidedStepComplete('document-register');
        return;
      }
      await loadDocuments();
    }catch(x){toast(x.message)}
  });
  await loadDocuments();
}

async function verify(token){try{const d=await api(`/api/verify/${token}`);app.innerHTML=`<section class="section" style="max-width:680px;margin:auto"><div class="eyebrow">Verifikasi Dokumen</div><h1>Metadata Dokumen SITAP</h1><div class="card"><p class="notice">Halaman ini hanya menampilkan metadata yang boleh dipublikasikan. Pemindaian QR tidak mengesahkan keputusan apa pun.</p>${[['ID Dokumen',d.document_id],['Judul',d.title],['Instansi Pengaju',d.source_institution],['Instansi Tujuan',d.target_institution],['Nomor Surat',d.letter_number],['Tanggal Surat',d.letter_date],['Status',d.status]].map(x=>`<p><b>${x[0]}</b><br>${esc(x[1])}</p>`).join('')}<a class="button secondary" href="#/">Kembali ke Beranda</a></div></section>`}catch(e){app.innerHTML='<p>Token verifikasi tidak valid.</p>'}}

async function roleDashboard(role){
  const s=await stats();
  if(role==='admin'){app.innerHTML=shell('Data Simulasi',`<div class="role-summary"><b>Administrator Demo</b> mengelola skenario purwarupa. Perubahan ini tidak merepresentasikan administrasi produksi.</div>${statCards(s)}<div class="panel"><h3>Reset Skenario Demonstrasi</h3><p class="muted">Pulihkan seluruh kasus, keputusan, dokumen, dan audit log ke dataset awal sebelum presentasi berikutnya.</p><button onclick="window.resetDemo()" style="margin-top:10px"${featureAllowed('admin-data')?'':' disabled'}>Reset ke Data Awal</button></div>`,'admin-data');return}
  if(role==='auditor'){app.innerHTML=shell('Ringkasan Audit',`${statCards(s)}<div class="panel section"><h3>Pengawasan aktivitas</h3><p class="muted">Tinjau perubahan status dan aktivitas seluruh peran melalui log audit baca-saja.</p><a class="button" href="#/audit">Buka Audit Trail</a></div>`,'dashboard');return}
  if(role==='citizen'){app.innerHTML=shell('Dashboard Masyarakat',`<div class="dashboard-hero"><div class="hero-kicker">PROFIL DEMO &middot; ${esc(activeProfile.name.toUpperCase())} &middot; ${esc(profileAreaLabel(activeProfile.area).toUpperCase())}</div><h2>Informasi nasional, detail wilayah Anda</h2><p>Telusuri program dan hasil yang diumumkan di seluruh Indonesia. Tahapan rinci tersedia untuk wilayah domisili ${esc(profileAreaLabel(activeProfile.area))} atau pengajuan milik Anda.</p></div><div class="role-summary"><b>Prinsip akses:</b> informasi publik lintas daerah tetap dapat dicari; detail administratif mengikuti profil, wilayah, dan kewenangan.</div>${statCards(s)}<div class="quick-actions"><a class="button" href="#/public">Buka Informasi Publik</a><a class="button secondary" href="#/new">+ Buat Pengajuan</a><a class="button secondary" href="#/mine">Lihat Pengajuan Saya</a></div>`);return}
  const config={village:['Dashboard Desa','Verifikasi awal dan penerusan pengajuan yang masuk ke wilayah desa.','Kotak Masuk','Verifikasi kelengkapan, klasifikasi, dan teruskan ke instansi berwenang.'],district:['Dashboard Kecamatan','Koordinasi pengajuan lintas desa dan pemantauan tindak lanjut wilayah.','Antrean Koordinasi','Tinjau pengajuan dari desa sebelum diteruskan ke instansi.'],opd:['Dashboard Instansi','Pantau penanganan teknis, progres pelaksanaan, dan bukti realisasi.','Antrean Penanganan','Perbarui progres atau bukti pada pengajuan yang telah diteruskan.'],official:['Dashboard Keputusan','Telaah pengajuan yang membutuhkan keputusan formal dalam simulasi.','Antrean Keputusan','Keputusan selalu membutuhkan alasan dan dasar pertimbangan.']}[role]||['Dashboard','Ringkasan aktivitas peran simulasi.','Inbox','Buka antrean pengajuan.'];
  const inboxPanel=`<div class="panel"><div class="panel-title"><div><h3>${config[2]}</h3><small class="muted">Pilih pengajuan untuk menampilkan tindakan yang diizinkan</small></div><a href="#/inbox">Buka semua &rarr;</a></div><div class="empty-note">Gunakan antrean untuk meninjau dan memproses pengajuan sesuai kewenangan Anda.</div></div>`;
  const dashboardPanels=role==='opd'
    ?`<div class="dashboard-grid">${inboxPanel}<div class="panel"><h3>Akses cepat</h3><div class="quick-actions section"><a class="button secondary" href="#/documents">Dokumen & QR</a></div></div></div>`
    :inboxPanel;
  app.innerHTML=shell(config[0],`<div class="dashboard-hero"><div class="hero-kicker">PERAN SIMULASI &middot; ${roles[role][0].toUpperCase()}</div><h2>${config[0]}</h2><p>${config[1]}</p></div><div class="role-summary"><b>Ruang lingkup tindakan:</b> ${config[3]} Setiap perubahan direkam pada audit trail bersama.</div>${statCards(s)}${dashboardPanels}`,'dashboard');
}

async function resetDemo(){
  if(!featureAllowed('admin-data')){toast('Reset data hanya tersedia untuk role Administrator Demo.');return}
  if(!confirm('Reset seluruh data simulasi ke kondisi awal?'))return;
  try{
    await api('/api/reset',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({profileId:activeProfile.id})});
    ['sitap-guided-case-id','sitap-guided-context','sitap-guided-completed','sitap-guided-form-stage'].forEach(key=>localStorage.removeItem(key));
    guidedContext=null;guidedCompleted=[];demoStep=0;localStorage.setItem('sitap-demo-step','0');
    toast('Data dipulihkan. Memuat ulang…');setTimeout(()=>location.reload(),900);
  }catch(x){toast(x.message)}
}

window.pickRole=()=>location.hash='#/explore';
window.selectProfile=profileId=>setProfile(profileId);
window.demoNav=n=>{
  const steps=getDemoSteps();
  const current=steps[demoStep];
  if(!current)return;
  if(n>0){
    if(!isGuidedStepComplete(current.id)){
      toast('Selesaikan tindakan pada tahap aktif terlebih dahulu.');
      return;
    }
    if(demoStep>=steps.length-1){window.closeGuidedDemo();return}
  }
  demoStep=Math.max(0,Math.min(steps.length-1,demoStep+n));
  persistGuidedState();
  renderDemoGuide();
  window.openDemoStep();
};
window.openDemoStep=()=>{
  const step=getCurrentDemoStep();
  if(!step)return;
  if(!step.profileId){
    toast(`Profil petugas untuk tahap ini belum tersedia pada data demo. Periksa seed profil untuk wilayah ${guidedContext?.regency||guidedContext?.province||'terpilih'}.`);
    return;
  }
  if(activeProfile.id===step.profileId){
    if(location.hash===step.href)route();
    else location.hash=step.href;
  }else setProfile(step.profileId,step.href,true);
};
window.startNewGuidedDemo=()=>{
  guidedContext=null;guidedCompleted=[];demoStep=0;guidedDemoActive=true;
  localStorage.setItem('sitap-guided-demo','true');
  localStorage.removeItem('sitap-guided-case-id');
  localStorage.setItem('sitap-demo-mode','true');
  persistGuidedState();setDemoMode(true);
  setProfile('citizen-andi','#/public',true);
};
window.closeGuidedDemo=()=>{
  guidedDemoActive=false;
  localStorage.removeItem('sitap-guided-demo');
  renderDemoGuide();
  toast('Panduan demo ditutup. Navigasi manual kembali tersedia.');
};
window.resetDemo=resetDemo;

async function route(){
  const p=location.hash.slice(2)||'';
  if(guidedDemoActive&&p&&p!=='demo'){
    const currentStep=getCurrentDemoStep();
    const requiredPath=currentStep?.href?.slice(2)||'';
    const isRequired=p===requiredPath;
    const isCurrentCase=Boolean(guidedContext?.caseId&&p===`case/${guidedContext.caseId}`);
    const isDocumentVerify=Boolean(currentStep?.id==='document-register'&&p.startsWith('verify/'));
    if(!isRequired&&!isCurrentCase&&!isDocumentVerify){
      toast('Navigasi dikunci agar urutan demo tidak melompat. Selesaikan tahap aktif atau tutup panduan untuk mencoba bebas.');
      if(requiredPath)location.hash=`#/${requiredPath}`;
      else location.hash='#/demo';
      return;
    }
  }
  const notificationsPanel=$('#notifications-panel'),notificationsToggle=$('#notifications-toggle');
  notificationsPanel.hidden=true;
  notificationsToggle.setAttribute('aria-expanded','false');
  notificationsToggle.setAttribute('aria-label','Buka notifikasi');
  syncProfileDropdown();
  if(p==='demo'&&!demoMode)setDemoMode(true);
  if(p==='demo'&&!guidedDemoActive){guidedDemoActive=true;localStorage.setItem('sitap-guided-demo','true')}
  renderDemoGuide();
  document.body.classList.toggle('home-page', !p);
  try{
    if(!p)return landing();
    if(p==='public')return publicPage();
    if(p==='dashboard')return roleDashboard(activeRole);
    if(p==='cases')return casesPage();
    if(p==='statistics')return statisticsPage();
    if(p==='map')return mapPage();
    if(p==='report')return reportPage();
    if(p==='explore')return rolePicker();
    if(p==='demo')return demoPage();
    if(p==='new')return newCase();
    if(p==='mine')return mine();
    if(p==='notifications'){location.hash='#/dashboard';return}
    if(p==='inbox')return inbox();
    if(p==='audit')return audit();
    if(p==='documents')return documents();
    if(p.startsWith('public-case/'))return caseDetail(decodeURIComponent(p.slice(12)),'public');
    if(p.startsWith('case/'))return caseDetail(decodeURIComponent(p.slice(5)));
    if(p.startsWith('verify/'))return verify(p.slice(7));
    if(p.startsWith('role/')){const role=p.slice(5),profile=profiles.find(item=>item.role===role);if(profile&&activeProfile.role!==role){activeProfile=profile;activeRole=profile.role;localStorage.setItem('sitap-profile',profile.id);syncProfileDropdown()}return roleDashboard(activeRole)}
    if(p==='about'){app.innerHTML='<section class="section"><h1>Panduan SITAP</h1><p class="notice">SITAP adalah prototype demonstrasi konsep, bukan sistem pemerintah resmi atau pengganti SP4N-LAPOR!, SIPD, Musrenbang, maupun SPBE.</p><p>Mulai dari Demo Terpandu untuk mengikuti satu alur, atau Jelajahi Manual untuk mencoba tiap peran.</p></section>';return}
    landing()
  }catch(e){app.innerHTML=`<div class="card"><h2>Terjadi kendala</h2><p>${esc(e.message)}</p><button onclick="location.reload()">Muat ulang</button></div>`}
}
$('#change-role').onclick=()=>location.hash='#/explore';
window.addEventListener('hashchange',route);
route();
