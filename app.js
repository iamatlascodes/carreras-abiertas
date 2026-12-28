'use strict';
const REPO='https://github.com/iamatlascodes/carreras-abiertas';
const $=s=>document.querySelector(s),main=$('#principal');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const llano=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const AREAS=[
 ['Letras y pensamiento',['filologia-clasica','filosofia','linguistica','literatura-general-y-comparada','lengua-de-signos-y-comunidad-sorda']],
 ['Historia, arte y música',['historia','arqueologia','historia-del-arte','musicologia']],
 ['Sociedad y derecho',['antropologia-social-y-cultural','sociologia','geografia','derecho','criminologia']],
 ['Salud y psicología',['medicina','enfermeria','psicologia','terapia-ocupacional']],
 ['Diseño',['estilismo','diseno-de-interiores']]];
const SALUD='El material sirve para estudiar, no para diagnosticar ni tratar a nadie.';
const NOTA={
 medicina:'Medicina es una profesión regulada: para ejercer hace falta el título oficial, que en España dura 6 años e incluye prácticas clínicas. Aquí hay un recorrido de 4 cursos. '+SALUD,
 enfermeria:'Enfermería es una profesión regulada: para ejercer hacen falta el título oficial y sus prácticas clínicas. '+SALUD,
 'terapia-ocupacional':'Terapia ocupacional es una profesión regulada: para ejercer hacen falta el título oficial y sus prácticas. '+SALUD,
 psicologia:'Para ejercer como profesional de la psicología hace falta el título oficial, y para la psicología sanitaria, formación de posgrado. '+SALUD,
 derecho:'Para ejercer la abogacía hacen falta el título oficial, un máster y un examen. Parte del material es de Argentina y las leyes cambian: comprueba siempre la norma vigente en tu país.',
 criminologia:'Las leyes cambian y difieren entre países: comprueba siempre la norma vigente en el tuyo.',
 'lengua-de-signos-y-comunidad-sorda':'Una lengua de signos se aprende en vídeo y, sobre todo, conversando con personas sordas. Completa este plan con una asociación o un curso presencial.'};
let D,hechas;
try{hechas=new Set(JSON.parse(localStorage.getItem('carreras-hechas')||'[]'))}catch{hechas=new Set()}
const guardar=()=>{try{localStorage.setItem('carreras-hechas',JSON.stringify([...hechas]))}catch{}};
const estado=i=>{const m=D.asignaturas[i].m;return m.some(x=>!x[1])?2:m.length?1:0};
const NOM=['Sin material libre localizado','Solo apoyo parcial','Con material'];
const mapa=c=>`<span class="mapa" aria-hidden="true">${c.cursos.flat().map(i=>`<i class="e${estado(i)}"></i>`).join('')}</span>`;
const leyenda=`<ul class="leyenda"><li><i class="e2"></i>Con material de la asignatura</li><li><i class="e1"></i>Solo apoyo parcial</li><li><i></i>Sin material libre localizado</li></ul>`;
const cuenta=(c,e)=>c.cursos.flat().filter(i=>estado(i)===e).length;
const tarjeta=c=>`<li><a href="#/${c.id}"><strong>${esc(c.n)}</strong>${mapa(c)}<small>${cuenta(c,2)} de 40 asignaturas con material</small></a></li>`;

function inicio(){
 document.title='Carreras abiertas: estudia por tu cuenta con material gratuito';
 main.innerHTML=`<h1>¿Qué carrera quieres estudiar?</h1>
 <p class="entrada">${D.carreras.length} carreras con 4 cursos y 10 asignaturas por curso. Todas las asignaturas tienen temario y casi todas, enlaces a manuales, cursos y apuntes gratuitos en español.</p>
 <p>Cada cuadro es una asignatura y cada fila, un curso:</p>${leyenda}
 <div class="buscar"><label for="q">Busca una carrera o una asignatura</label><input id="q" type="search" autocomplete="off" placeholder="Por ejemplo: mitología"></div>
 <div id="res" aria-live="polite"></div>`;
 const pinta=()=>{const q=llano($('#q').value.trim());
  if(q.length<2){$('#res').innerHTML=AREAS.map(([a,l])=>`<h2>${a}</h2><ul class="lista">${l.map(id=>tarjeta(D.carreras.find(c=>c.id===id))).join('')}</ul>`).join('');return}
  const cs=D.carreras.filter(c=>llano(c.n).includes(q)),as=[];
  D.carreras.forEach(c=>c.cursos.forEach((y,k)=>y.forEach(i=>{if(llano(D.asignaturas[i].n).includes(q)||D.asignaturas[i].t.some(t=>llano(t).includes(q)))as.push([c,k,i])})));
  $('#res').innerHTML=(cs.length?`<h2>Carreras</h2><ul class="lista">${cs.map(tarjeta).join('')}</ul>`:'')+(as.length?`<h2>Asignaturas (${as.length})</h2><ul class="lista">${as.slice(0,60).map(([c,k,i])=>`<li><a href="#/${c.id}/${k+1}/${i}"><strong>${esc(D.asignaturas[i].n)}</strong><small>${esc(c.n)}, ${k+1}.º curso. ${NOM[estado(i)]}</small></a></li>`).join('')}</ul>${as.length>60?'<p>Hay más resultados: escribe una palabra más concreta.</p>':''}`:'')||'<p>No hay resultados. Prueba con otra palabra.</p>'};
 $('#q').addEventListener('input',pinta);pinta();
}
function material([k,p]){const [t,u,s,y,l,nc]=D.materiales[k];
 return `<li><a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(t)}</a><small>${p?'<b>Apoyo parcial.</b> ':''}${esc([s,y].filter(Boolean).join(', '))}. ${l?'Licencia '+esc(l):'Acceso gratuito; mira la licencia en la fuente'}.${s.startsWith('LibreTexts')?' Traducido del inglés.':''}${nc?' No hemos podido comprobar este enlace automáticamente.':''}</small></li>`}
function asignatura(c,i,n,abierta){const a=D.asignaturas[i],q=encodeURIComponent(a.n),k=c.id+'/'+i,h=hechas.has(k);
 return `<details class="asig" id="a${i}"${abierta?' open':''}><summary><span class="num">${n}</span><b>${esc(a.n)}</b><span class="est${h?' hecha':''}">${h?'Estudiada':NOM[estado(i)]}</span></summary><div class="cuerpo">
 <h3>Temario</h3><ol>${a.t.map(t=>`<li>${esc(t)}</li>`).join('')}</ol>
 <h3>Material</h3>${a.m.length?`<ul class="mat">${a.m.map(material).join('')}</ul>`:'<p>No hemos encontrado un manual libre en español para esta asignatura.</p>'}
 <p>Buscar más: <a href="https://dialnet.unirioja.es/buscar/documentos?querysDismax.DOCUMENTAL_TODO=${q}" target="_blank" rel="noopener noreferrer">Dialnet</a>, <a href="https://scholar.google.es/scholar?lr=lang_es&amp;q=${q}+manual" target="_blank" rel="noopener noreferrer">Google Académico</a></p>
 <label class="check"><input type="checkbox" data-k="${k}"${h?' checked':''}> Ya la he estudiado</label></div></details>`}
function carrera(c,curso,abrir){
 document.title=c.n+' | Carreras abiertas';
 const total=()=>c.cursos.flat().filter(i=>hechas.has(c.id+'/'+i)).length;
 main.innerHTML=`<a class="volver" href="#/">Ver todas las carreras</a><h1 style="margin-top:.5rem">${esc(c.n)}</h1>
 <p class="entrada">${cuenta(c,2)} asignaturas con material, ${cuenta(c,1)} con apoyo parcial y ${cuenta(c,0)} sin material libre localizado.</p>
 ${NOTA[c.id]?`<p class="aviso">${NOTA[c.id]}</p>`:''}
 <label id="prog"><span></span><progress max="40"></progress></label>
 <div class="cursos" role="group" aria-label="Curso">${[1,2,3,4].map(k=>`<button type="button" data-c="${k}" aria-pressed="${k===curso}">${k}.º<span> curso</span></button>`).join('')}</div>
 <section id="curso" aria-live="polite"></section>`;
 const prog=()=>{const t=total();$('#prog span').textContent=`Llevas ${t} de 40 asignaturas estudiadas`;$('#prog progress').value=t};
 const pinta=(k,ab)=>{$('#curso').innerHTML=`<h2>${k}.º curso</h2>`+c.cursos[k-1].map((i,n)=>asignatura(c,i,n+1,i===ab)).join('');
  main.querySelectorAll('[data-c]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.c===k))};
 main.querySelector('.cursos').addEventListener('click',e=>{const k=+e.target.closest('[data-c]')?.dataset.c;if(k){pinta(k);history.replaceState(null,'',`#/${c.id}/${k}`)}});
 $('#curso').addEventListener('change',e=>{const k=e.target.dataset.k;if(!k)return;const on=e.target.checked;on?hechas.add(k):hechas.delete(k);guardar();prog();
  const s=e.target.closest('details').querySelector('.est');s.textContent=on?'Estudiada':NOM[estado(+k.split('/')[1])];s.classList.toggle('hecha',on)});
 pinta(curso,abrir);prog();
 if(abrir!=null)$('#a'+abrir)?.scrollIntoView();
}
function acerca(){
 document.title='Cómo se ha hecho | Carreras abiertas';
 const e=[0,0,0];D.asignaturas.forEach((_,i)=>e[estado(i)]++);const nc=D.materiales.filter(m=>m[5]).length;
 const f={};D.materiales.forEach(m=>f[m[2]]=(f[m[2]]||0)+1);const top=Object.entries(f).sort((a,b)=>b[1]-a[1]);
 main.innerHTML=`<div class="texto"><h1>Cómo se ha hecho</h1>
 <p>La idea es que puedas estudiar una carrera por tu cuenta si no puedes pagarla o no existe a distancia. No sustituye a un grado: no hay profesorado, exámenes, prácticas ni título.</p>
 <h2>Qué hay</h2><ul><li>${D.carreras.length} carreras, con 40 asignaturas cada una. Algunas asignaturas se comparten, así que las distintas son ${D.asignaturas.length}.</li><li>${e[2]} asignaturas tienen material propio, ${e[1]} solo apoyo parcial y ${e[0]} se han quedado sin material libre.</li><li>${D.materiales.length} materiales enlazados.</li></ul>
 <h2>Qué debes saber</h2><ul>
 <li><b>Los planes y los temarios los ha redactado una inteligencia artificial</b> (Claude), a partir de lo habitual en estos estudios. Son orientativos: no son el plan oficial de ninguna universidad ni los ha revisado profesorado.</li>
 <li><b>No todo son manuales completos.</b> Hay también cursos, apuntes, capítulos, actas y estudios sobre una parte de la asignatura. El material se eligió por su título y su ficha, sin leer cada obra entera.</li>
 <li><b>«Apoyo parcial»</b> quiere decir que solo cubre un tema o que viene de una asignatura cercana.</li>
 <li>Los textos de LibreTexts están traducidos del inglés: pueden tener errores y ejemplos de Estados Unidos.</li>
 <li>Hay material antiguo y de otros países. En derecho y en salud, contrasta siempre con fuentes actuales.</li></ul>
 <h2>Enlaces</h2><p>Comprobados el ${fecha()}. En ${nc} casos la fuente no permite la comprobación automática y lo indicamos en su ficha. Un enlace puede dejar de funcionar: si ves uno roto, <a href="${REPO}/issues" target="_blank" rel="noopener noreferrer">avísanos en GitHub</a>.</p>
 <h2>Tu progreso</h2><p>Las asignaturas que marcas se guardan solo en tu navegador. Esta web no usa cookies ni recoge datos.</p>
 <h2>Fuentes</h2><ul>${top.map(([n,k])=>`<li>${esc(n)}: ${k}</li>`).join('')}</ul></div>`;
}
const fecha=()=>new Date(D.fecha+'T12:00').toLocaleDateString('es-ES',{day:'numeric',month:'long',year:'numeric'});
let antes=null;
function ruta(){
 const [id,k,a]=location.hash.replace(/^#\/?/,'').split('/'),c=D.carreras.find(x=>x.id===id);
 const curso=Math.min(4,Math.max(1,+k||1));
 if(c)carrera(c,curso,a?+a:null);else if(id==='acerca')acerca();else inicio();
 if(antes!==null){if(!a)scrollTo(0,0);main.focus({preventScroll:true})}antes=id;
}
fetch('datos/carreras.json').then(r=>{if(!r.ok)throw Error(r.status);return r.json()}).then(d=>{D=d;$('#fecha').textContent='Enlaces comprobados el '+fecha()+'.';ruta();addEventListener('hashchange',ruta)})
 .catch(()=>{main.innerHTML='<h1>No se han podido cargar las carreras</h1><p>Comprueba tu conexión y vuelve a cargar la página.</p>'});
