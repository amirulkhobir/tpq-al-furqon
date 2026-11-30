import './style.css';
import { initializeApp } from 'firebase/app';
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { getFirestore, collection, addDoc, getDocs, query, where, orderBy, serverTimestamp } from 'firebase/firestore';

let appFirebase=null, auth=null, db=null, onlineReady=false;
try {
  const { firebaseConfig } = await import('./firebase-config.js');
  if (firebaseConfig.apiKey && !firebaseConfig.apiKey.startsWith('ISI_')) {
    appFirebase=initializeApp(firebaseConfig); auth=getAuth(appFirebase); db=getFirestore(appFirebase); onlineReady=true;
  }
} catch(e) {}

const $ = s => document.querySelector(s);
const state={role:'admin', section:'dashboard', demoStudents:[
 {name:'Ahmad Fauzan', kelas:'Al-Qur’an A', status:'Hadir'},
 {name:'Aisyah Zahra', kelas:'Al-Qur’an A', status:'Hadir'},
 {name:'Muhammad Rizki', kelas:'Iqra B', status:'Izin'},
 {name:'Fatimah Nabila', kelas:'Iqra B', status:'Hadir'}
]};
const modules=[
 ['dashboard','grid-2x2','Dashboard'],['students','users','Data Santri'],['teachers','graduation-cap','Data Guru'],
 ['attendance','calendar-check','Absensi'],['kbm','book-open','Jurnal KBM'],['grades','clipboard-list','Nilai & Rapor'],
 ['hafalan','book-heart','Hafalan Al-Qur’an'],['payments','wallet','Administrasi'],['announcements','megaphone','Pengumuman'],['parents','contact-round','Wali Santri']
];
function shell(){
 $('#app').innerHTML=`<div class="layout">
 <aside class="sidebar"><div class="brand"><div class="brandmark">ا</div><div><b>AL-FURQON</b><small>SMART MADRASAH</small></div></div>
 <div class="side-label">MENU UTAMA</div><nav>${modules.map(([id,ic,label])=>`<button class="nav ${state.section===id?'active':''}" data-page="${id}"><span>${icon(ic)}</span>${label}</button>`).join('')}</nav>
 <div class="side-bottom"><span class="dot"></span> Mode ${onlineReady?'Online siap dikonfigurasi':'Demo lokal'}<small>TPQ Al-Furqon Rembang</small></div></aside>
 <main class="main"><header><div><div class="eyebrow">SISTEM INFORMASI MADRASAH</div><h1>${modules.find(m=>m[0]===state.section)?.[2]||'Dashboard'}</h1></div><div class="profile"><div class="avatar">A</div><div><b>Administrator</b><small>Pengelola Madrasah</small></div></div></header>
 <section id="content"></section></main></div>`;
 document.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>{state.section=b.dataset.page;render()});
 renderContent();
}
function icon(name){const paths={ 'grid-2x2':'▦','users':'♙','graduation-cap':'♧','calendar-check':'▣','book-open':'▤','clipboard-list':'☷','book-heart':'♡','wallet':'▱','megaphone':'◖','contact-round':'♧'};return paths[name]||'•'}
function renderContent(){
 const c=$('#content'), s=state.section;
 if(s==='dashboard'){
 c.innerHTML=`<div class="welcome"><div><span class="tag">TAHUN AJARAN 2026/2027</span><h2>Assalamu’alaikum 👋</h2><p>Selamat datang di pusat pengelolaan TPQ Al-Furqon Rembang.</p></div><div class="welcome-icon">۞</div></div>
 <div class="stats"><article><span>Total Santri</span><strong>0</strong><small>Data akan terisi setelah input</small></article><article><span>Tenaga Pengajar</span><strong>0</strong><small>Data guru terdaftar</small></article><article><span>Kehadiran Hari Ini</span><strong>—</strong><small>Belum ada absensi</small></article><article><span>Pengumuman Aktif</span><strong>0</strong><small>Informasi madrasah</small></article></div>
 <div class="grid-two"><div class="panel"><div class="panel-head"><h3>Akses cepat</h3><span>Kelola kegiatan</span></div><div class="quick">${[['students','Tambah santri'],['attendance','Isi absensi'],['kbm','Jurnal KBM'],['announcements','Buat pengumuman']].map(([id,t])=>`<button data-quick="${id}"><b>＋</b>${t}</button>`).join('')}</div></div><div class="panel"><div class="panel-head"><h3>Catatan penggunaan</h3></div><p class="muted">Ini adalah prototipe awal. Data contoh tidak mewakili santri sungguhan. Hubungkan Firebase sebelum memasukkan data anak.</p><span class="status">${onlineReady?'Firebase terdeteksi':'Belum terhubung ke Firebase'}</span></div></div>`;
 document.querySelectorAll('[data-quick]').forEach(b=>b.onclick=()=>{state.section=b.dataset.quick;render()});
 } else if(s==='students'){
 c.innerHTML=`<div class="panel"><div class="panel-head"><h3>Data Santri</h3><span class="muted">Contoh tampilan — data demo</span></div><form id="studentForm" class="form-row"><input name="name" placeholder="Nama lengkap santri" required><input name="kelas" placeholder="Nama kelas" required><button class="primary">Tambah</button></form><div class="table-wrap"><table><thead><tr><th>Nama Santri</th><th>Kelas</th><th>Status</th></tr></thead><tbody>${state.demoStudents.map(x=>`<tr><td>${esc(x.name)}</td><td>${esc(x.kelas)}</td><td><span class="pill">${x.status}</span></td></tr>`).join('')}</tbody></table></div></div>`;
 $('#studentForm').onsubmit=e=>{e.preventDefault();let f=new FormData(e.target);state.demoStudents.push({name:f.get('name'),kelas:f.get('kelas'),status:'Belum absen'});renderContent()};
 } else {
 const content={
 teachers:['Data Guru','Kelola identitas guru, penugasan kelas, dan akun akses guru.'],
 attendance:['Absensi Santri','Pilih kelas dan tanggal, lalu catat kehadiran: hadir, izin, sakit, atau alpa.'],
 kbm:['Jurnal KBM','Catat tanggal, kelas, materi, metode pembelajaran, dan catatan guru.'],
 grades:['Nilai & Rapor','Rekap nilai membaca, menulis, hafalan, akhlak, dan evaluasi semester.'],
 hafalan:['Hafalan Al-Qur’an','Pantau surah/ayat, capaian, tanggal setoran, dan catatan pembimbing.'],
 payments:['Administrasi & Pembayaran','Catat jenis tagihan, nominal, tanggal pembayaran, dan status lunas. Jangan simpan nomor rekening/kartu di aplikasi.'],
 announcements:['Pengumuman Madrasah','Terbitkan informasi kegiatan, libur, jadwal, dan agenda untuk wali santri.'],
 parents:['Kontrol Wali Santri','Akun wali hanya dapat melihat data anak yang ditautkan oleh admin.']
 };
 let [title,desc]=content[s]||['Modul',''];
 c.innerHTML=`<div class="panel module-placeholder"><div class="module-symbol">۞</div><h2>${title}</h2><p>${desc}</p><div class="notice"><b>Rancangan modul siap dikembangkan.</b><br>Fitur ini akan diaktifkan setelah struktur data dan akun pengguna dikonfigurasi.</div><button class="primary" onclick="alert('Modul ini masuk tahap integrasi berikutnya.')">Lihat rancangan modul</button></div>`;
 }
}
function esc(v){return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function render(){shell()}
if('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(()=>{});
render();
if(auth) onAuthStateChanged(auth,user=>{ if(user) console.info('Signed in',user.uid); });
