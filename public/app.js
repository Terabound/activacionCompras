
(function(){
'use strict';
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const HOY=(()=>{const d=new Date();d.setHours(0,0,0,0);return d})();
const dOff=n=>{const d=new Date(HOY);d.setDate(d.getDate()+n);return d};
const p2=n=>String(n).padStart(2,'0');
const fd=d=>p2(d.getDate())+'/'+p2(d.getMonth()+1);
const fdl=d=>fd(d)+'/'+d.getFullYear();
const fdt=d=>fd(d)+' '+p2(d.getHours())+':'+p2(d.getMinutes());
const iso=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
const DOW=['dom','lun','mar','mié','jue','vie','sáb'];
const usd=n=>'USD '+n.toLocaleString('es-AR',{minimumFractionDigits:2,maximumFractionDigits:2});
const num=n=>n.toLocaleString('es-AR');
const hAgo=h=>new Date(Date.now()-h*3600e3);
const first=n=>{const s=String(n),p=s.split(' ')[0];return /^.{1,2}\.?$/.test(p)?s:p};
const groupBy=(a,f)=>a.reduce((m,x)=>{const k=f(x);(m[k]=m[k]||[]).push(x);return m},{});
const byLine=(a,b)=>a.off-b.off||a.oc.localeCompare(b.oc)||a.pos-b.pos;

/* ---------- datos de ejemplo ---------- */
const PROV=[
 {id:'P01',nom:'Válvulas del Sur S.A.',cuit:'30-70911223-4',ciudad:'Neuquén',dir:'Parque Industrial Neuquén, Calle 3 Nº 140',rubro:'Válvulas y bridas',canal:'Mail',contactos:[{n:'Marcela Ríos',rol:'Ventas',mail:'admin@terabound.com',tel:'+54 299 455-1020',wa:true},{n:'Diego Ferreyra',rol:'Despacho',mail:'admin@terabound.com',tel:'+54 299 455-1033',wa:true}]},
 {id:'P02',nom:'Tubos Patagónicos S.R.L.',cuit:'30-71455890-2',ciudad:'Comodoro Rivadavia',dir:'Ruta 3 km 8, Comodoro Rivadavia',rubro:'Tubulares OCTG',canal:'Mail',contactos:[{n:'Hernán Quiroga',rol:'Comercial',mail:'admin@terabound.com',tel:'+54 297 446-2210',wa:true},{n:'Lucía Benítez',rol:'Logística',mail:'admin@terabound.com',tel:'+54 297 446-2215',wa:false}]},
 {id:'P03',nom:'Bombas y Varillas Neuquén S.A.',cuit:'30-70233118-9',ciudad:'Plottier',dir:'Av. San Martín 2280, Plottier',rubro:'Extracción artificial',canal:'Mail',contactos:[{n:'Pablo Suárez',rol:'Ventas',mail:'admin@terabound.com',tel:'+54 299 493-7781',wa:true}]},
 {id:'P04',nom:'Electro Cuyo S.A.',cuit:'30-69874512-7',ciudad:'Mendoza',dir:'Carril Rodríguez Peña 3100, Godoy Cruz',rubro:'Eléctricos y variadores',canal:'Mail',contactos:[{n:'Sofía Medina',rol:'Cuentas clave',mail:'admin@terabound.com',tel:'+54 261 422-9001',wa:true},{n:'Andrés Paz',rol:'Expedición',mail:'admin@terabound.com',tel:'+54 261 422-9014',wa:false}]},
 {id:'P05',nom:'Química Austral S.A.',cuit:'30-71100345-6',ciudad:'Comodoro Rivadavia',dir:'Barrio Industrial, Calle 10 Nº 55',rubro:'Químicos de producción',canal:'Mail',contactos:[{n:'Natalia Ortiz',rol:'Comercial',mail:'admin@terabound.com',tel:'+54 297 447-3302',wa:true}]},
 {id:'P06',nom:'Seguridad Industrial del Golfo',cuit:'30-71567002-1',ciudad:'Caleta Olivia',dir:'Av. Independencia 1450, Caleta Olivia',rubro:'EPP',canal:'Mail',contactos:[{n:'Carla Gómez',rol:'Ventas',mail:'admin@terabound.com',tel:'+54 297 485-1199',wa:true}]},
 {id:'P07',nom:'Bulonera Río Negro S.R.L.',cuit:'30-70456789-3',ciudad:'Cipolletti',dir:'Ruta 22 km 1214, Cipolletti',rubro:'Fijaciones',canal:'Mail',contactos:[{n:'Martín Acosta',rol:'Ventas',mail:'admin@terabound.com',tel:'+54 299 477-6610',wa:false}]},
 {id:'P08',nom:'Instrumentos Patagonia S.A.',cuit:'30-71899001-5',ciudad:'Neuquén',dir:'Leloir 980, Neuquén',rubro:'Instrumentación',canal:'Mail',contactos:[{n:'Javier Luna',rol:'Ventas',mail:'admin@terabound.com',tel:'+54 299 442-5580',wa:true},{n:'Romina Sosa',rol:'Administración',mail:'admin@terabound.com',tel:'+54 299 442-5590',wa:false}]}
];
const MAT=[
 {c:'100234',d:'Válvula esférica 2" ANSI 600 RF',um:'UN',p:1850},
 {c:'200118',d:'Tubing 2 7/8" J55 EUE R2',um:'M',p:38.5},
 {c:'200341',d:'Varilla de bombeo 7/8" grado D',um:'UN',p:96},
 {c:'300077',d:'Cable de potencia 3x4 AWG 5 kV',um:'M',p:21.4},
 {c:'400512',d:'Inhibidor de corrosión tambor 200 L',um:'UN',p:640},
 {c:'100871',d:'Brida WN 3" 600# RF',um:'UN',p:210},
 {c:'500220',d:'Manómetro 0-5000 psi con glicerina',um:'UN',p:145},
 {c:'600014',d:'Guantes de nitrilo talle 9',um:'PAR',p:3.2},
 {c:'100455',d:'Bulón A193 B7 3/4" x 5"',um:'UN',p:4.8},
 {c:'700301',d:'Bomba PCP 40-1500',um:'UN',p:18400},
 {c:'300190',d:'Variador de velocidad 75 HP',um:'UN',p:9650},
 {c:'400133',d:'Desemulsionante tambor 200 L',um:'UN',p:720},
 {c:'100236',d:'Válvula esférica 2" ANSI 600 RF trunnion, paso total',um:'UN',p:2040},
 {c:'200119',d:'Tubing 2 7/8" N80 EUE R2',um:'M',p:44},
 {c:'300078',d:'Cable de potencia 3x2 AWG 5 kV',um:'M',p:27.9},
 {c:'700302',d:'Bomba PCP 40-1200',um:'UN',p:16900},
 {c:'500221',d:'Manómetro 0-6000 psi con glicerina',um:'UN',p:158}
];
const ALT={0:[12],1:[13],3:[14],9:[15],6:[16]};
const BASE_MAT=MAT.length;
const COMPR=['R. Álvarez','M. Castro','J. Herrera'];
const SOLIC=[{n:'L. Pereyra',a:'Mantenimiento',mail:'admin@terabound.com'},{n:'S. Vidal',a:'Producción',mail:'admin@terabound.com'},{n:'G. Romero',a:'Almacén central',mail:'admin@terabound.com'},{n:'F. Ibáñez',a:'Workover',mail:'admin@terabound.com'}];
const COMPR_MAIL={'R. Álvarez':'admin@terabound.com','M. Castro':'admin@terabound.com','J. Herrera':'admin@terabound.com'};
const LOGI={n:'Operador logístico · Translog Patagonia',mail:'admin@terabound.com'};
const JEFE={n:'Jefe de Compras',mail:'admin@terabound.com'};
const CENTRO=['Base Comodoro','Yacimiento Norte','Almacén central','Base Neuquén'];
const EST={
 recibida:{l:'Recibida',c:'p-mu',col:'var(--mute)'},
 gestion:{l:'En gestión',c:'p-ag',col:'var(--agent)'},
 sinresp:{l:'Sin respuesta',c:'p-wn',col:'var(--wn)'},
 cambio:{l:'Cambio de condiciones',c:'p-er',col:'var(--err)'},
 escalada:{l:'Escalada',c:'p-er',col:'var(--err)'},
 confirmada:{l:'Confirmada',c:'p-ok',col:'var(--ok)'},
 lista:{l:'Lista para retiro',c:'p-ok',col:'var(--ok)'},
 retiro:{l:'Retiro coordinado',c:'p-ac',col:'var(--accS)'},
 caida:{l:'Caída · no entrega',c:'p-er',col:'#7A1209'},
 retenida:{l:'Retenida · SOLPED ≠ OC',c:'p-wn',col:'var(--wn)'},
 cerrada:{l:'Cerrada',c:'p-mu',col:'var(--line)'}
};
const EST_ORD=['retenida','recibida','gestion','sinresp','cambio','escalada','confirmada','lista','retiro','caida','cerrada'];
const PROB=['sinresp','cambio','escalada','caida'];
const TRAMITE=['gestion','sinresp','cambio','escalada'];
const PEND_CONF=['recibida','gestion','sinresp','cambio','escalada'];
const ACTIVAS=['recibida','gestion','sinresp','cambio','escalada','confirmada','lista'];
const ESPERA=['gestion','sinresp','escalada'];
const ACTOR={agente:'Agente',proveedor:'Proveedor',humano:'Usuario',sistema:'Sistema',logistica:'Logística',solicitante:'Solicitante'};
const AVI={agente:'IA',proveedor:'PV',humano:'US',sistema:'SI',logistica:'LG',solicitante:'SO'};
const RES_LINEA=['Sin novedad','Confirma','Cambia fecha','Cambia cantidad','Propone otro material','Material listo','Responde más tarde'];

const CFG={
  t:[24,48,72,96],td:[24,48],showScn:false,
  agentes:[
   {id:'contacto',n:'Agente de contacto',d:'Agrupa todas las líneas pendientes de un mismo proveedor y envía un solo mail con el detalle de cada posición.',modo:'auto',umbral:90,canales:['Mail']},
   {id:'interprete',n:'Agente de interpretación',d:'Lee cada respuesta que llega a la bandeja (proveedor, solicitante o logística), la interpreta línea por línea y asigna un nivel de certeza. Por debajo del umbral, la manda a revisión.',modo:'auto',umbral:85,canales:['Bandeja de entrada','Claude']},
   {id:'seguimiento',n:'Agente de seguimiento',d:'Recordatorios agrupados por proveedor y verificación de material listo 48 h antes de la fecha.',modo:'auto',umbral:90,canales:['Mail','WhatsApp']},
   {id:'voz',n:'Agente de voz',d:'Un llamado por proveedor que recorre todas sus líneas pendientes. Graba, transcribe y carga el resultado en cada línea.',modo:'aprob',umbral:85,canales:['Teléfono']},
   {id:'control',n:'Agente de control SOLPED / OC',d:'Cruza la SOLPED con la OC y con lo que propone el proveedor (fecha, cantidad, precio o material). Detecta diferencias.',modo:'auto',umbral:95,canales:['Sistema']},
   {id:'solicitante',n:'Agente de consulta al solicitante',d:'Ante un cambio de fecha, cantidad o material, consulta al solicitante, registra su respuesta y la deja disponible para la decisión del comprador.',modo:'auto',umbral:90,canales:['Mail','Portal del solicitante']},
   {id:'escala',n:'Agente de decisión y escalamiento',d:'Nunca decide por el cliente: pide la decisión a Compras por mail, junta la del solicitante, aplica la regla (los dos aprueban o se rechaza) y avisa a todos. Recuerda y escala al jefe de Compras si nadie responde.',modo:'auto',umbral:80,canales:['Mail interno']},
   {id:'logistica',n:'Agente de logística',d:'Agrupa en una solicitud de retiro las líneas listas de un mismo proveedor y la envía al operador logístico por API y por mail.',modo:'aprob',umbral:90,canales:['API logística','Mail']}
  ]
};

// [oc,pos,tipo,prov,mat,cant,offEntrega,estado,diff,cambio]
const SEED=[
 ['4500012871',10,'OC',0,0,12,2,'confirmada'],
 ['4500012871',20,'OC',0,5,24,2,'confirmada'],
 ['4500012871',30,'OC',0,8,300,2,'lista'],
 ['4500012902',10,'OC',1,1,1800,3,'sinresp',{fecha:1}],
 ['4500012902',20,'OC',1,1,600,3,'sinresp'],
 ['4600003310',30,'Contrato',2,2,420,4,'cambio',null,{dias:7}],
 ['4500012915',10,'OC',3,3,2500,5,'gestion'],
 ['4500012915',20,'OC',3,10,1,12,'gestion',{precio:8900}],
 ['4500012963',10,'OC',3,3,1200,11,'gestion'],
 ['4500012930',10,'OC',4,4,30,1,'retiro'],
 ['4500012930',20,'OC',4,11,20,6,'confirmada',{cant:24}],
 ['4600003322',10,'Contrato',5,7,1200,3,'confirmada'],
 ['4600003322',20,'Contrato',5,7,400,3,'confirmada'],
 ['4500012944',10,'OC',6,8,800,0,'lista'],
 ['4500012951',10,'OC',7,6,40,4,'escalada'],
 ['4500012951',20,'OC',7,6,12,4,'escalada'],
 ['4500012960',10,'OC',2,9,2,18,'cambio',{precio:17200},{pct:6}],
 ['4500012961',10,'OC',1,1,950,9,'recibida'],
 ['4500012961',20,'OC',1,1,300,9,'recibida'],
 ['4500012962',10,'OC',0,0,6,14,'recibida'],
 ['4500012840',10,'OC',4,4,16,-3,'cerrada'],
 ['4500012841',10,'OC',6,8,1500,-5,'cerrada'],
 ['4500012842',10,'OC',7,6,25,-2,'cerrada'],
 ['4600003290',20,'Contrato',5,7,800,-1,'retiro'],
 ['4500012972',10,'OC',2,2,300,5,'confirmada',{fecha:3}],
 ['4500012973',10,'OC',3,10,2,20,'recibida'],
 ['4500012974',10,'OC',4,11,10,3,'cambio',null,{parcial:6}],
 ['4500012975',10,'OC',6,7,1500,8,'gestion'],
 ['4500012977',10,'OC',5,7,600,10,'gestion'],
 ['4500012978',10,'OC',1,1,2200,13,'confirmada'],
 ['4500012835',10,'OC',0,0,4,-8,'cerrada'],
 ['4500012836',20,'OC',2,2,150,-6,'cerrada'],
 ['4500012981',10,'OC',0,0,8,9,'cambio',null,{mat:12}],
 ['4500012982',10,'OC',3,3,1800,7,'cambio',null,{mat:14}]
];
const ORIG=['API','API','Interfaz','API','Manual','Interfaz'];

let LINES=[],RETIROS=[],COMMS=[],RESOLVED=new Set(),INFORMED=new Set(),IMPORTS=[],AUDIT=[],INBOX=[],seqR=1,seqC=1,seqA=1,seqI=1,SEEDING=false;
const P=i=>PROV[i];
const getL=id=>LINES.find(l=>l.id===id);
const getC=id=>COMMS.find(c=>c.id===id);
const perfil=()=>$('#usr').value;

/* ---------- eventos y comunicaciones ---------- */
function ev(L,txt,o){o=o||{};const e={ts:o.ts||new Date(),quien:o.quien||'sistema',canal:o.canal||'Sistema',txt,sim:o.sim,nuevo:!SEEDING,who:o.who};L.hist.push(e);
  if(!o.noAudit){const isA=e.quien==='agente';audit({ts:e.ts,sim:e.sim,actor:e.quien,ag:isA?(o.ag||(e.canal==='Control SOLPED'?'control':'interprete')):null,who:o.who,accion:txt,lineas:[L.id],certeza:isA?(o.cert!=null?o.cert:100):null,resultado:isA?'Ejecutada automáticamente':e.quien==='sistema'?'Registrada por el sistema':'Registrada',razon:o.razon||(isA&&o.cert==null?'Regla determinística':'')})}
  return e}
function agOf(o){if(o.ag)return o.ag;if(o.tipo==='llamada')return 'voz';const a=o.asunto||'';
  if(o.con==='comprador')return 'escala';if(o.con==='usuario')return /Diferencias/.test(a)?'control':'solicitante';if(o.con==='logistica')return 'logistica';
  if(/Recordatorio/.test(a)||o.canal==='WhatsApp'||/Resumen del llamado/.test(a))return 'seguimiento';if(/listo para retiro/i.test(o.txt||'')&&!/Confirmación de entrega/.test(a))return 'seguimiento';return 'contacto'}
const agN=id=>(CFG.agentes.find(a=>a.id===id)||{n:id||'—'}).n;
const agModo=id=>(CFG.agentes.find(a=>a.id===id)||{modo:'auto'}).modo;
let UCL=false;
const AGBTN=[['[data-pact="contact"],[data-act="start"]','contacto'],['[data-pact="remind"],[data-act="remind"],[data-act="ready"]','seguimiento'],['[data-pact="voice"]','voz'],['#reqR,[data-act="pick"]','logistica']];
document.addEventListener('click',e=>{const t=e.target&&e.target.closest?e.target:null;if(t){const m=AGBTN.find(([q])=>t.closest(q));if(m&&agModo(m[1])==='off'){e.stopPropagation();e.preventDefault();toast(agN(m[1])+' está apagado: activalo en Agentes para usar esta acción.');return}}UCL=true;setTimeout(()=>{UCL=false},0)},true);
const hashN=s=>{let h=0;for(const ch of String(s))h=(h*31+ch.charCodeAt(0))|0;return Math.abs(h)};
function conTxt(c){return c.con==='proveedor'?P(c.prov).nom:c.con==='comprador'?'comprador '+c.contacto.n:c.con==='usuario'?'solicitante '+c.contacto.n:c.con==='jefe'?'jefe de Compras':'operador logístico'}
function razonDef(ag,c){const n=c.lineas.length;return ({contacto:`Agrupa ${n} línea(s) del mismo proveedor en un solo mensaje (regla de agrupación).`,seguimiento:'Plazo de seguimiento alcanzado según la configuración de escalamiento.',escala:'Cambio de condiciones o falta de respuesta: el agente no decide por el cliente.',solicitante:'El cambio afecta lo que pidió el solicitante: se requiere su validación.',control:'Diferencia SOLPED / OC detectada: se informa al solicitante.',logistica:`${n} línea(s) listas del mismo proveedor agrupadas en una solicitud.`,voz:'Plazo de llamado alcanzado.'})[ag]||'Regla determinística'}
function audit(o){const ag=o.ag?CFG.agentes.find(a=>a.id===o.ag):null;
  const a={id:'DEC-'+String(seqA++).padStart(5,'0'),ts:o.ts||new Date(),sim:o.sim||null,actor:o.actor||'agente',ag:o.ag||null,who:o.who||null,accion:o.accion,lineas:o.lineas||[],
    certeza:o.certeza==null?null:Math.round(o.certeza),umbral:o.umbral!=null?o.umbral:(ag?ag.umbral:null),modo:o.modo||(ag?ag.modo:'manual'),resultado:o.resultado||'Ejecutada',
    razon:o.razon||'',entrada:o.entrada||'',com:o.com||null,motor:o.motor||null,pend:o.pend||null};
  AUDIT.push(a);return a}
function mailTo(c){if(c.con==='proveedor')return c.contacto.mail||MCFG.defMail;if(c.con==='usuario'){const s=SOLIC.find(x=>x.n===c.contacto.n);return (s&&s.mail)||c.contacto.mail||MCFG.defMail}
  if(c.con==='comprador')return COMPR_MAIL[c.contacto.n]||MCFG.defMail;if(c.con==='jefe')return JEFE.mail||MCFG.defMail;return LOGI.mail||MCFG.defMail}
function comm(o){
  const c={id:'COM-'+String(seqC++).padStart(5,'0'),ts:o.ts||new Date(),sim:o.sim,tipo:o.tipo||'mensaje',dir:o.dir||'out',quien:o.quien,canal:o.canal,
    con:o.con||'proveedor',prov:o.prov,contacto:o.contacto||{n:'—'},asunto:o.asunto||'',txt:o.txt,lineas:o.lineas.map(l=>l.id),res:o.res||{},
    llamada:o.llamada||null,autor:o.autor||null,
    entrega:o.entrega||(o.dir==='in'?'Recibido':o.tipo==='llamada'?(o.llamada&&o.llamada.resultado):o.canal==='WhatsApp'?'Leído':o.canal==='API logística'?'Aceptado':'Entregado')};
  if(o.inb)c.inb=o.inb;if(o.mailIn)c.mailIn=o.mailIn;if(o.ag)c.ag=o.ag;
  if(['Mail','Mail interno'].includes(c.canal)&&c.dir==='out'){c.mail={to:o.to||mailTo(c),estado:SEEDING?'historico':o.sim?'simulado':'en cola'};if(!SEEDING&&!o.noSend&&!o.sim){const md=o.quien==='agente'&&!UCL?agModo(agOf(o)):'auto';if(md!=='auto'){c.mail.estado='aprobacion';c.mail.motivo=md;c.entrega=md==='off'?'Pendiente de aprobación (agente apagado)':'Pendiente de aprobación'}else{c.entrega='En cola';setTimeout(()=>sendMail(c),0)}}}
  COMMS.push(c);
  o.lineas.forEach(L=>L.hist.push({ts:c.ts,sim:c.sim,quien:o.quien,canal:o.canal,com:c.id,nuevo:!SEEDING}));
  if(!o.noAudit&&(o.quien==='agente'||o.quien==='humano')){const ag=o.quien==='agente'?agOf(o):null;
    audit({ts:c.ts,sim:c.sim,actor:o.quien,ag,who:o.autor,accion:`${c.tipo==='llamada'?'Llamado':'Mensaje'} ${c.dir==='in'?'recibido de':'a'} ${conTxt(c)}${c.asunto?' · '+c.asunto:''}`,lineas:c.lineas,
      certeza:o.cert!=null?o.cert:(o.quien==='agente'?100:null),resultado:c.mail&&c.mail.estado==='aprobacion'?'En espera de aprobación':o.quien==='agente'?'Ejecutada automáticamente':'Ejecutada por el usuario',razon:o.razon||(o.quien==='agente'?razonDef(ag,c):''),com:c.id})}
  if(SEEDING&&c.dir==='in'&&['proveedor','solicitante'].includes(o.quien)&&Object.keys(c.res).length)
    audit({ts:new Date(+c.ts+40e3),ag:'interprete',accion:`Interpretó la respuesta de ${o.quien==='proveedor'?P(c.prov).nom:'el solicitante'}`,lineas:c.lineas,certeza:86+hashN(c.id)%13,resultado:'Aplicada automáticamente',
      razon:Object.entries(c.res).map(([k,v])=>`${k.replace('-','/')}: ${v}`).join(' · '),motor:'Claude',com:c.id,entrada:c.txt.slice(0,240)});
  return c;
}
const lineTxt=L=>`• ${L.tipo} ${L.oc}/${L.pos}: ${num(L.cant)} ${MAT[L.mat].um} ${MAT[L.mat].d} · entrega ${fd(dOff(L.off))}`;
const lineShort=L=>`• ${L.oc}/${L.pos}: ${num(L.cant)} ${MAT[L.mat].um} ${MAT[L.mat].d}`;
function msgContacto(Ls,cto){
  const c=cto||P(Ls[0].prov).contactos[0],n=Ls.length;
  return `Hola ${first(c.n)}, te escribimos por ${n===1?'una posición pendiente':n+' posiciones pendientes'} de entrega:\n${Ls.slice().sort(byLine).map(lineTxt).join('\n')}\n\n¿Nos confirmás fecha, cantidad y lugar de retiro${n>1?' de cada una':''}? Podés responder indicando la posición.`;
}
function msgRecord(Ls,cto){const c=cto||P(Ls[0].prov).contactos[0];return `Hola ${first(c.n)}, seguimos esperando confirmación de:\n${Ls.slice().sort(byLine).map(lineTxt).join('\n')}\n\nNecesitamos la respuesta para coordinar el retiro.`}
function msgListo(Ls,cto){const c=cto||P(Ls[0].prov).contactos[0];return `Hola ${first(c.n)}, ¿está listo para retiro el material de:\n${Ls.slice().sort(byLine).map(lineShort).join('\n')}\n\nSi está listo, decinos quién entrega en depósito.`}
function msgConfirm(Ls){const Pv=P(Ls[0].prov);return `Confirmamos:\n${Ls.slice().sort(byLine).map(L=>`• ${L.oc}/${L.pos}: ${num(L.cant)} ${MAT[L.mat].um} para el ${fd(dOff(L.off))}`).join('\n')}\nRetiro en ${Pv.dir}.`}
const resMap=(Ls,f)=>Object.fromEntries(Ls.map(L=>[L.id,f(L)]));

function sendContact(Ls,o){
  o=o||{};const Pv=P(Ls[0].prov),cto=o.contacto||Pv.contactos[0];
  Ls.forEach(L=>{if(L.estado==='recibida'){ev(L,L.diff&&diffs(L).length?'Diferencia SOLPED / OC: '+diffTxt(L).join('; '):'Cruce SOLPED / OC sin diferencias.',{quien:'agente',canal:'Control SOLPED',sim:o.sim});L.estado='gestion';L.contactAt=new Date()}});
  return comm({quien:o.quien||'agente',autor:o.autor,dir:'out',con:'proveedor',prov:Ls[0].prov,contacto:cto,canal:o.canal||Pv.canal,asunto:`Confirmación de entrega · ${Ls.length} ${Ls.length>1?'posiciones':'posición'}`,txt:o.txt||msgContacto(Ls,cto),lineas:Ls,sim:o.sim});
}

/* ---------- semilla ---------- */
function mkLine(t,i){
  const [oc,pos,tipo,prov,mat,cant,off,estado,diff,ex]=t;
  const M=MAT[mat];
  const L={id:oc+'-'+pos,oc,pos,tipo,prov,mat,cant,off,estado,precio:M.p,
    solped:'1000'+String(48210+i*7).padStart(6,'0'),compr:COMPR[(prov+i)%3],solic:SOLIC[i%4],centro:CENTRO[i%4],
    origen:ORIG[i%ORIG.length],crit:(i%5===0||M.p>5000)?'Alta':(i%3===0?'Media':'Normal'),
    sol:{cant,off,precio:M.p},diff:false,hist:[],cambio:null,sinRespH:0,ex};
  if(diff){if(diff.cant!=null)L.sol.cant=diff.cant;if(diff.fecha!=null)L.sol.off=diff.fecha;if(diff.precio!=null)L.sol.precio=diff.precio;L.diff=true}
  ev(L,`Línea recibida desde el ERP (${L.origen}). SOLPED ${L.solped} asociada.`,{ts:hAgo(baseH(L)+1)});
  return L;
}
const baseH=L=>({cerrada:240,escalada:100,sinresp:56,recibida:2}[L.estado]||120);
function callComm(Ls,o){
  const Pv=P(Ls[0].prov),c=o.contacto||Pv.contactos[0];
  return comm({tipo:'llamada',quien:o.quien||'agente',autor:o.autor,dir:o.dir||'out',con:'proveedor',prov:Ls[0].prov,contacto:c,canal:'Teléfono',lineas:Ls,ts:o.ts,sim:o.sim,res:o.res||{},
    txt:`Llamado ${o.dir==='in'?'entrante de':'saliente a'} ${c.n} (${c.tel}) · ${o.resultado}${o.dur?' · '+o.dur:''}`,
    llamada:{tel:c.tel,dur:o.dur||'00:00',resultado:o.resultado,trans:o.trans||'',grab:o.resultado==='Atendió'}});
}
function seedGroup(Ls){
  const ip=Ls[0].prov,Pv=P(ip),c=Pv.contactos[0],h=baseH(Ls[0]);
  Ls.forEach(L=>ev(L,L.diff?'Diferencia SOLPED / OC: '+diffTxt(L).join('; '):'Cruce SOLPED / OC sin diferencias.',{quien:'agente',canal:'Control SOLPED',ts:hAgo(h+0.5)}));
  const dl=Ls.filter(L=>L.diff);
  if(dl.length)Object.values(groupBy(dl,L=>L.solic.n)).forEach(ls=>{comm({quien:'agente',dir:'out',con:'usuario',prov:ip,contacto:{n:ls[0].solic.n,a:ls[0].solic.a},canal:'Mail',asunto:'Diferencias entre tu SOLPED y la compra',txt:`Hola ${ls[0].solic.n}, lo comprado difiere de lo que pediste:\n${ls.map(L=>`• SOLPED ${L.solped} → ${L.oc}/${L.pos}: ${diffTxt(L).join('; ')}`).join('\n')}`,lineas:ls,ts:hAgo(h+0.4)});ls.forEach(L=>INFORMED.add(L.id))});
  comm({ts:hAgo(h),quien:'agente',dir:'out',con:'proveedor',prov:ip,contacto:c,canal:Pv.canal,asunto:`Confirmación de entrega · ${Ls.length} ${Ls.length>1?'posiciones':'posición'}`,txt:msgContacto(Ls),lineas:Ls});
  const sr=Ls.filter(L=>['sinresp','escalada'].includes(L.estado));
  if(sr.length){
    comm({ts:hAgo(h-CFG.t[0]),quien:'agente',dir:'out',con:'proveedor',prov:ip,contacto:c,canal:Pv.canal,asunto:'Recordatorio',txt:msgRecord(sr),lineas:sr});
    comm({ts:hAgo(h-CFG.t[1]),quien:'agente',dir:'out',con:'proveedor',prov:ip,contacto:c,canal:'WhatsApp',txt:`${first(c.n)}, ¿podés confirmarnos ${sr.length>1?'estas posiciones':'esta posición'}? Te escribimos por mail.\n${sr.map(lineShort).join('\n')}`,lineas:sr});
    sr.forEach(L=>L.sinRespH=h);
    const es=sr.filter(L=>L.estado==='escalada');
    if(es.length){
      Pv.contactos.forEach((cc,k)=>callComm(es,{ts:hAgo(h-CFG.t[2]-k*0.1),contacto:cc,resultado:k===0?'Mensaje de voz':'No atiende',dur:k===0?'00:41':'00:30',res:resMap(es,()=>'Sin contacto'),trans:k===0?`Mensaje de voz dejado por el agente: "Hola ${first(cc.n)}, te llamamos por ${es.length} posiciones de la OC ${es[0].oc} con entrega el ${fd(dOff(es[0].off))}. Necesitamos confirmación hoy."`:''}));
      comm({ts:hAgo(h-CFG.t[3]),quien:'agente',dir:'out',con:'comprador',prov:ip,contacto:{n:es[0].compr},canal:'Mail interno',asunto:'Escalamiento por falta de respuesta',txt:`${Pv.nom} no responde hace ${h} h por:\n${es.map(lineTxt).join('\n')}\nSe intentó mail, WhatsApp y llamado a ${Pv.contactos.length} contacto(s). Proveedor marcado como conflictivo.`,lineas:es});
    }
  }
  Ls.filter(L=>L.estado==='cambio').forEach(L=>{
    const ex=L.ex||{},M=MAT[L.mat];let t='';
    if(ex.dias){const nf=dOff(L.off+ex.dias);t=`Por la ${L.oc}/${L.pos}: no llegamos al ${fd(dOff(L.off))}. Podemos entregar el ${fd(nf)}, por demora de la colada.`;L.cambio={tipo:'fecha',campo:'Fecha de entrega',de:fdl(dOff(L.off)),a:fdl(nf),dias:ex.dias}}
    if(ex.pct){const np=+(L.precio*(1+ex.pct/100)).toFixed(2);t=`Por la ${L.oc}/${L.pos}: por actualización de lista el precio pasa a ${usd(np)} por unidad. Fecha sin cambios.`;L.cambio={tipo:'precio',campo:'Precio unitario',de:usd(L.precio),a:usd(np),precio:np}}
    if(ex.parcial){t=`Por la ${L.oc}/${L.pos}: tenemos ${ex.parcial} ${M.um} en stock para la fecha. El resto (${L.cant-ex.parcial}) en 15 días.`;L.cambio={tipo:'cantidad',campo:'Cantidad',de:`${L.cant} ${M.um}`,a:`${ex.parcial} ahora + ${L.cant-ex.parcial} en 15 días`,parcial:ex.parcial}}
    if(ex.mat!=null){const N=MAT[ex.mat];t=`Por la ${L.oc}/${L.pos}: el ${M.d} (${M.c}) está discontinuado por fábrica. Podemos entregar en la misma fecha el ${N.d}, código ${N.c}, a ${usd(N.p)} por ${N.um}. Es el reemplazo que indica el fabricante.`;L.cambio={tipo:'material',campo:'Material',de:`${M.c} · ${M.d}`,a:`${N.c} · ${N.d}`,mat:ex.mat,precio:N.p}}
    comm({ts:hAgo(30),quien:'proveedor',dir:'in',con:'proveedor',prov:ip,contacto:c,canal:Pv.canal,txt:t,lineas:[L],res:{[L.id]:'Propone cambio: '+L.cambio.campo}});
  });
  const cb=Ls.filter(L=>L.estado==='cambio');if(cb.length)escalarCambios(cb,{ts:hAgo(29.8)});
  const ok=Ls.filter(L=>['confirmada','lista','retiro','cerrada'].includes(L.estado));
  if(ok.length){
    if(ip===0||ip===5)callComm(ok,{ts:hAgo(h-4),resultado:'Atendió',dur:'03:47',res:resMap(ok,L=>'Confirma '+fd(dOff(L.off))),
      trans:`Agente: Hola ${first(c.n)}, te llamo por ${ok.length} posiciones pendientes.\n${ok.map(L=>`Agente: ${L.oc}/${L.pos}, ${num(L.cant)} ${MAT[L.mat].um}, ¿confirmás el ${fd(dOff(L.off))}?\n${first(c.n)}: Sí, confirmado.`).join('\n')}\nAgente: Perfecto, te paso el resumen por ${Pv.canal}.`});
    else comm({ts:hAgo(h-4),quien:'proveedor',dir:'in',con:'proveedor',prov:ip,contacto:c,canal:Pv.canal,txt:msgConfirm(ok),lineas:ok,res:resMap(ok,L=>'Confirma '+fd(dOff(L.off)))});
    ok.forEach(L=>ev(L,'Confirmación registrada. Verificación de material agendada 48 h antes.',{quien:'agente',ts:hAgo(h-4.1)}));
  }
  const ls=Ls.filter(L=>['lista','retiro','cerrada'].includes(L.estado));
  if(ls.length){
    comm({ts:hAgo(Math.max(h-80,7)),quien:'agente',dir:'out',con:'proveedor',prov:ip,contacto:c,canal:Pv.canal,txt:msgListo(ls),lineas:ls});
    comm({ts:hAgo(Math.max(h-82,6)),quien:'proveedor',dir:'in',con:'proveedor',prov:ip,contacto:c,canal:Pv.canal,txt:`Sí, está todo listo en depósito. Entrega ${(Pv.contactos[1]||c).n}.`,lineas:ls,res:resMap(ls,()=>'Material listo')});
  }
  const rt=Ls.filter(L=>['retiro','cerrada'].includes(L.estado));
  if(rt.length){
    const r=newRetiro(rt,'Confirmado');
    comm({ts:hAgo(Math.max(h-84,5)),quien:'agente',dir:'out',con:'logistica',prov:ip,contacto:{n:'Operador logístico'},canal:'API logística',asunto:'Solicitud de retiro '+r.id,txt:retiroTxt(r,rt),lineas:rt});
    comm({ts:hAgo(Math.max(h-86,4)),quien:'logistica',dir:'in',con:'logistica',prov:ip,contacto:{n:'Operador logístico'},canal:'API logística',txt:`Retiro ${r.id} confirmado para el ${fd(r.fecha)}, ventana ${r.ventana}.`,lineas:rt});
    const cl=rt.filter(L=>L.estado==='cerrada');
    if(cl.length){r.estado='Realizado';comm({ts:hAgo(h-200),quien:'logistica',dir:'in',con:'logistica',prov:ip,contacto:{n:'Operador logístico'},canal:'API logística',txt:`Retiro ${r.id} realizado. Remito R-${8800+seqR}.`,lineas:cl})}
  }
}
function retiroTxt(r,Ls){return `Solicitud ${r.id} · ${P(Ls[0].prov).nom}\nDirección: ${r.lugar}\nFecha: ${fdl(r.fecha)} · ventana ${r.ventana}\nContacto: ${(P(Ls[0].prov).contactos[1]||P(Ls[0].prov).contactos[0]).n}\nBultos:\n${Ls.map(lineShort).join('\n')}`}
function newRetiro(lines,estado){
  const L0=lines[0];
  const r={id:'RT-'+String(seqR++).padStart(4,'0'),lineas:lines.map(l=>l.id),prov:L0.prov,fecha:dOff(Math.max(Math.min(...lines.map(l=>l.off)),0)),ventana:['08:00–12:00','13:00–17:00'][seqR%2],lugar:P(L0.prov).dir,estado:estado||'Solicitado'};
  RETIROS.push(r);lines.forEach(l=>l.retiro=r.id);return r;
}
function diffs(L){
  const out=[],M=MAT[L.mat];
  if(L.sol.cant!==L.cant)out.push({campo:'Cantidad',s:`${num(L.sol.cant)} ${M.um}`,o:`${num(L.cant)} ${M.um}`,dif:`${L.cant-L.sol.cant>0?'+':''}${num(L.cant-L.sol.cant)} ${M.um}`});
  if(L.sol.off!==L.off)out.push({campo:'Fecha de entrega',s:fdl(dOff(L.sol.off)),o:fdl(dOff(L.off)),dif:`${L.off-L.sol.off>0?'+':''}${L.off-L.sol.off} días`});
  if(L.matPrev!=null&&L.matPrev!==L.mat)out.push({campo:'Material',s:MAT[L.matPrev].c,o:MAT[L.mat].c,dif:'Material alternativo'});
  if(Math.abs(L.sol.precio-L.precio)>0.001){const pc=(L.precio-L.sol.precio)/L.sol.precio*100;out.push({campo:'Precio unitario',s:usd(L.sol.precio),o:usd(L.precio),dif:`${pc>0?'+':''}${pc.toFixed(1)} %`})}
  return out;
}
function diffTxt(L){return diffs(L).map(d=>`${d.campo} ${d.s} → ${d.o}`)}
function seedExtras(){
  const L1=getL('4600003310-30'),L2=getL('4500012981-10'),L3=getL('4500012974-10'),L4=getL('4500012982-10');
  [L2,L4].filter(Boolean).forEach(L=>{ev(L,`Control técnico-comercial del material propuesto: precio ${usd(L.precio)} → ${usd(L.cambio.precio)}. Figura como alternativo homologado en el maestro.`,{quien:'agente',ag:'control',cert:96,ts:hAgo(29.7),razon:'Comparación contra el maestro de materiales y equivalencias.'})});
  if(L1)consultarSolicitante([L1],{ts:hAgo(29.6)});
  if(L2)consultarSolicitante([L2],{ts:hAgo(29.5)});
  if(L3)consultarSolicitante([L3],{ts:hAgo(29.4)});
  if(L4)consultarSolicitante([L4],{ts:hAgo(29.3)});
  if(L1&&L1.consulta){const c=getC(L1.consulta.com);const ci=comm({ts:hAgo(26),quien:'solicitante',dir:'in',con:'usuario',prov:L1.prov,contacto:c.contacto,canal:'Mail',asunto:'Re: '+c.asunto,txt:'Acepto. Con 7 días más llegamos igual al pulling del pozo; avisen si se mueve de nuevo.',lineas:[L1],res:{[L1.id]:'Aprueba'},noAudit:true});
    const a=audit({ts:hAgo(25.98),ag:'interprete',accion:'Interpretó respuesta del solicitante '+L1.solic.n+': Aprueba',lineas:[L1.id],certeza:97,resultado:'Aplicada automáticamente',razon:'«Acepto» explícito al inicio del mail.',motor:'Claude',com:ci.id,entrada:ci.txt});
    INBOX.push({id:'IN-'+String(seqI++).padStart(5,'0'),ts:hAgo(26),recv:hAgo(25.99),extId:null,from:L1.solic.mail,subject:ci.asunto,text:ci.txt,ref:c.id,com:ci.id,con:'usuario',prov:L1.prov,lineas:[L1.id],origen:'Gmail',motor:'Claude',ms:1840,resumen:'El solicitante acepta la nueva fecha.',res:[{id:L1.id,accion:'aprueba',label:'Aprueba',certeza:97,razon:a.razon,dec:'auto',raw:{id:L1.id,accion:'aprueba',certeza:97}}]});
    ci.inb=INBOX[INBOX.length-1].id;applyDecision('sol',L1,{accion:'aprueba',comentario:'Con 7 días más llegamos igual al pulling del pozo.',ts:hAgo(25.97)},ci.id);L1.consulta.resp=hAgo(26)}
  const R=getL('4500012915-10'),base=R&&COMMS.filter(c=>c.dir==='out'&&c.con==='proveedor'&&c.lineas.includes(R.id)).sort((a,b)=>a.ts-b.ts)[0];
  if(base){const txt='Hola, del cable estamos esperando que nos confirme fábrica. En principio saldría la semana que viene, pero no te lo puedo asegurar todavía. Cualquier cosa te aviso.';
    const ci=comm({ts:hAgo(2.2),quien:'proveedor',dir:'in',con:'proveedor',prov:R.prov,contacto:base.contacto,canal:'Mail',asunto:'Re: '+base.asunto,txt,lineas:base.lineas.map(getL),res:{[R.id]:'Cambia fecha al '+fd(dOff(R.off+4))},noAudit:true,mailIn:{from:base.contacto.mail,origen:'Gmail'}});
    const inb={id:'IN-'+String(seqI++).padStart(5,'0'),ts:hAgo(2.2),recv:hAgo(2.19),extId:null,from:base.contacto.mail,subject:ci.asunto,text:txt,ref:base.id,com:ci.id,con:'proveedor',prov:R.prov,lineas:[R.id],origen:'Gmail',motor:'Claude',ms:2310,resumen:'El proveedor no confirma: habla de “la semana que viene” sin compromiso.',res:[]};
    const raw={id:R.id,accion:'cambia_fecha',fecha:iso(dOff(R.off+4)),certeza:61,razon:'Menciona “la semana que viene” sin fecha concreta y aclara que no puede asegurarlo.'};
    const a=audit({ts:hAgo(2.18),ag:'interprete',accion:`Interpretó respuesta de ${P(R.prov).nom}: Cambia fecha al ${fd(dOff(R.off+4))}`,lineas:[R.id],certeza:61,resultado:'Enviada a revisión',razon:raw.razon,motor:'Claude',com:ci.id,entrada:txt,pend:{inb:inb.id,line:R.id}});
    inb.res.push({id:R.id,accion:raw.accion,label:'Cambia fecha al '+fd(dOff(R.off+4)),certeza:61,razon:raw.razon,dec:'pend',raw,audit:a.id});ci.inb=inb.id;INBOX.push(inb);
    ev(R,`Respuesta recibida (${ci.id}) con certeza 61%: queda para revisión humana.`,{quien:'agente',ag:'interprete',ts:hAgo(2.18),noAudit:true})}
}
function init(){
  SEEDING=true;
  LINES=SEED.map(mkLine);LINES.forEach(L=>{L.compr=LINES.find(l=>l.oc===L.oc).compr});
  // la pos. 20 de 4500012902 no tiene diferencia: se fuerza diff=false si no hay
  LINES.forEach(L=>{if(L.diff&&!diffs(L).length)L.diff=false});
  const gs=groupBy(LINES.filter(l=>l.estado!=='recibida'),l=>l.prov+'|'+baseH(l));
  Object.values(gs).forEach(seedGroup);
  // una diferencia sin informar para mostrar el flujo
  const d=getL('4500012915-20');if(d)INFORMED.delete(d.id);
  seedExtras();
  SEEDING=false;
  IMPORTS=[
    {ts:hAgo(1.2),orig:'API',det:'Sincronización ERP · OC y contratos',n:3,ok:true},
    {ts:hAgo(5),orig:'API',det:'Sincronización SAP · SOLPED',n:6,ok:true},
    {ts:hAgo(26),orig:'Interfaz',det:'Archivo ordenes_20261113.csv',n:8,ok:true},
    {ts:hAgo(27),orig:'Interfaz',det:'Archivo ordenes_20261113.csv · 1 fila rechazada (proveedor sin CUIT)',n:0,ok:false},
    {ts:hAgo(50),orig:'Manual',det:'Carga manual por R. Álvarez',n:2,ok:true}
  ];
}

/* ---------- derivados ---------- */
function provStats(i){
  const ls=LINES.filter(l=>l.prov===i);
  const act=ls.filter(l=>ACTIVAS.includes(l.estado));
  const contactadas=ls.filter(l=>l.estado!=='recibida');
  const resp=contactadas.filter(l=>l.hist.some(e=>e.quien==='proveedor'||(e.com&&getC(e.com).tipo==='llamada'&&getC(e.com).llamada.resultado==='Atendió')));
  const prob=ls.filter(l=>PROB.includes(l.estado));const caidas=ls.filter(l=>l.estado==='caida').length;
  return {total:ls.length,act:act.length,ret:ls.filter(l=>l.estado==='retenida').length,rec:ls.filter(l=>l.estado==='recibida').length,esp:ls.filter(l=>ESPERA.includes(l.estado)).length,
    tasa:contactadas.length?Math.round(resp.length/contactadas.length*100):null,prob:prob.length,
    sin:prob.filter(l=>['sinresp','escalada'].includes(l.estado)).length,cambios:prob.filter(l=>l.estado==='cambio').length,caidas,conflictivo:prob.length>0||!!P(i).conflicto,
    comms:COMMS.filter(c=>c.prov===i&&c.con==='proveedor').length};
}
const lastTs=L=>L.hist[L.hist.length-1].ts;
function alerts(){
  const out=[];
  LINES.forEach(L=>{
    const pv=P(L.prov).nom;
    if(L.estado==='escalada')out.push({id:'esc-'+L.id,sev:'Crítica',c:'p-er',tipo:'Escalada al comprador',L,det:`${pv} sin respuesta hace ${L.sinRespH} h`,ts:lastTs(L)});
    if(L.estado==='sinresp')out.push({id:'sr-'+L.id,sev:L.sinRespH>=CFG.t[2]?'Crítica':'Alta',c:L.sinRespH>=CFG.t[2]?'p-er':'p-wn',tipo:'Proveedor sin respuesta',L,det:`${L.sinRespH} h desde el primer contacto`,ts:lastTs(L)});
    if(L.estado==='retenida')out.push({id:'ret-'+L.id+'-'+(L.valid?L.valid.estado:''),sev:L.valid&&L.valid.estado==='rechazada'?'Crítica':'Alta',c:L.valid&&L.valid.estado==='rechazada'?'p-er':'p-wn',tipo:'Diferencia SOLPED / OC · línea retenida',L,det:`${diffTxt(L).join('; ')} · solicitante ${L.solic.n}: ${L.valid?({pendiente:'esperando confirmación',rechazada:'no acepta lo comprado',consulta:'consultó a Compras'})[L.valid.estado]||L.valid.estado:'sin consultar'}`,ts:L.valid?new Date(L.valid.ts):lastTs(L)});
    if(L.estado==='caida')out.push({id:'cai-'+L.id,sev:'Crítica',c:'p-er',tipo:'Proveedor no entrega',L,det:`${pv} desistió de la entrega${L.caida&&L.caida.motivo?': «'+L.caida.motivo.slice(0,90)+'»':''}. Hay que reasignar la compra.`,ts:L.caida?new Date(L.caida.ts):lastTs(L)});
    if(L.estado==='cambio'&&L.cambio)out.push({id:'cb-'+L.id,sev:'Alta',c:'p-wn',tipo:'Cambio de condiciones',L,det:`${L.cambio.campo}: ${L.cambio.de} → ${L.cambio.a}`,ts:lastTs(L)});
    if(L.diff&&diffs(L).length&&!INFORMED.has(L.id)&&L.estado!=='cerrada')out.push({id:'dif-'+L.id,sev:'Media',c:'p-ac',tipo:'Diferencia SOLPED / OC',L,det:diffTxt(L).join('; '),ts:L.hist[0].ts});
    if(L.off>=0&&L.off<=5&&PEND_CONF.includes(L.estado))out.push({id:'pr-'+L.id,sev:L.off<=2?'Alta':'Media',c:L.off<=2?'p-wn':'p-ac',tipo:'Ingreso próximo sin confirmar',L,det:`Entrega ${fd(dOff(L.off))}, faltan ${L.off} días`,ts:dOff(L.off-5)});
    if(L.off<0&&ACTIVAS.includes(L.estado))out.push({id:'ven-'+L.id,sev:'Crítica',c:'p-er',tipo:'Entrega vencida',L,det:`Entrega pactada ${fd(dOff(L.off))}, vencida hace ${-L.off} día(s) · estado ${EST[L.estado].l}`,ts:new Date(Math.max(+dOff(L.off+1),+new Date(L.hist[0].ts)))});
  });
  COMMS.forEach(c=>{if(c.mail&&['error','pendiente'].includes(c.mail.estado)){const L=getL(c.lineas[0]);if(L)out.push({id:'mail-'+c.id,sev:'Alta',c:'p-wn',tipo:'Mail sin enviar',L,det:`${c.id} a ${c.mail.to}: ${c.mail.err||'pendiente de envío'}`,ts:c.ts})}});
  return out.filter(a=>!RESOLVED.has(a.id)).sort((a,b)=>b.ts-a.ts);
}
function kpi(){
  const g=LINES.filter(l=>l.estado!=='recibida').length;
  const tr=LINES.filter(l=>TRAMITE.includes(l.estado)).length;
  const p5=LINES.filter(l=>l.off>=0&&l.off<=5&&l.estado!=='cerrada');
  const p5s=p5.filter(l=>PEND_CONF.includes(l.estado)).length;
  const conf=PROV.map((_,i)=>provStats(i)).filter(s=>s.conflictivo).length;
  const contact=LINES.filter(l=>l.estado!=='recibida');
  const resp=contact.filter(l=>l.hist.some(e=>e.quien==='proveedor'||(e.com&&getC(e.com).tipo==='llamada'&&getC(e.com).llamada.resultado==='Atendió')));
  const cb=LINES.filter(l=>l.estado==='cambio').length;
  const dif=LINES.filter(l=>l.diff&&diffs(l).length&&!INFORMED.has(l.id)&&l.estado!=='cerrada').length;
  const ret=LINES.filter(l=>['lista','retiro'].includes(l.estado)).length;
  const nuevas=LINES.filter(l=>l.estado==='recibida').length;
  const out=COMMS.filter(c=>c.con==='proveedor'&&c.dir==='out');
  const agr=out.filter(c=>c.lineas.length>1);
  return {g,tr,p5:p5.length,p5s,conf,tasa:contact.length?Math.round(resp.length/contact.length*100):0,cb,dif,ret,nuevas,
    comms:COMMS.length,agr:out.length?Math.round(agr.length/out.length*100):0,ahorro:out.reduce((s,c)=>s+c.lineas.length,0)-out.length};
}

/* ---------- navegación ---------- */
const VIEWS=[
 {id:'tablero',n:'Tablero',s:'Situación de la activación al día de hoy'},
 {id:'porprov',n:'Gestión por proveedor',s:'Todas las líneas pendientes de un proveedor en un solo lugar, para contactarlo una sola vez'},
 {id:'bandeja',n:'Bandeja de respuestas',s:'Mails recibidos, interpretación con nivel de certeza y revisión humana de lo dudoso'},
 {id:'solicitantes',n:'Cambios a decidir',s:'Cada cambio propuesto por un proveedor, la decisión de Compras y del solicitante, y todos los mails del circuito'},
 {id:'lineas',n:'Líneas',s:'Posiciones de OC y contrato, ordenadas por fecha de entrega'},
 {id:'comms',n:'Comunicaciones',s:'Registro completo de mensajes, llamados, avisos internos y logística, más reciente primero'},
 {id:'proveedores',n:'Proveedores',s:'Datos de contacto, desempeño y conflictos'},
 {id:'solped',n:'SOLPED vs OC',s:'Lo que pidió el usuario contra lo que cerró Compras'},
 {id:'alertas',n:'Alertas',s:'Ordenadas por fecha, la más reciente primero'},
 {id:'auditoria',n:'Trazabilidad',s:'Registro inalterable de cada decisión de los agentes y cada acción de las personas'},
 {id:'retiros',n:'Retiros',s:'Coordinación con el operador logístico'},
 {id:'ingesta',n:'Ingesta',s:'Entrada de datos desde el ERP: API, interfaz de archivos o carga manual'},
 {id:'agentes',n:'Agentes',s:'Modo de trabajo, nivel de certeza, canales, casillas y plazos de escalamiento'}
];
let cur='tablero';
const ICO={tablero:'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',porprov:'M16 19v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1M9.5 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6M21 19v-1a4 4 0 0 0-3-3.9M15.5 4.1a3 3 0 0 1 0 5.8',lineas:'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',comms:'M20 15a2 2 0 0 1-2 2H8l-4 4V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2z',proveedores:'M3 20V9l6 4V9l6 4V4h6v16zM3 20h18',solped:'M7 4 3 8l4 4M3 8h14M17 12l4 4-4 4M21 16H7',alertas:'M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9M10 20a2 2 0 0 0 4 0',retiros:'M2 6h11v10H2zM13 9h4l4 4v3h-8zM6.5 19a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6M17 19a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6',ingesta:'M12 3v12M7 10l5 5 5-5M4 19h16',agentes:'M12 3v4M6 7h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2zM9 12v2M15 12v2',bandeja:'M22 12h-6l-2 3h-4l-2-3H2M5.5 5.1 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.7 4H7.3a2 2 0 0 0-1.8 1.1',solicitantes:'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8',auditoria:'M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11'};
const GRP=[['',['tablero']],['Gestión',['porprov','bandeja','solicitantes','lineas','comms','proveedores']],['Control',['solped','alertas','retiros','auditoria']],['Sistema',['ingesta','agentes']]];
function renderTabs(){
  const al=alerts().filter(a=>a.sev==='Crítica'||a.sev==='Alta').length;
  $('#tabs').innerHTML=GRP.map(([g,ids])=>`<div class="ngrp">${g?`<div class="ngl">${g}</div>`:''}${ids.map(id=>{const v=VIEWS.find(x=>x.id===id);const nrv=id==='bandeja'?reviewItems().length+COMMS.filter(c=>c.mail&&c.mail.estado==='aprobacion').length:id==='solicitantes'?LINES.filter(l=>l.cambio).length:0;const c=id==='alertas'&&al?`<span class="cnt">${al}</span>`:nrv?`<span class="cnt">${nrv}</span>`:'';
    return `<button class="tab${id===cur?' on':''}" data-v="${id}" data-tip="${esc(v.n)}" aria-current="${id===cur?'page':'false'}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICO[id]}"/></svg><span class="nl">${esc(v.n)}</span>${c}</button>`}).join('')}</div>`).join('');
}
const ROOT=document.documentElement;
function setCol(c){ROOT.classList.toggle('sbc',c);const b=$('#sbc');b.setAttribute('aria-pressed',c);b.dataset.tip=c?'Expandir menú':'Colapsar menú';try{localStorage.setItem('sbc',c?'1':'0')}catch(e){}}
function sbOpen(o){$('#sb').classList.toggle('open',o);$('#sbScrim').hidden=!o}
(function(){let c=false;try{c=localStorage.getItem('sbc')==='1'}catch(e){}setCol(c)})();
$('#sbc').addEventListener('click',()=>setCol(!ROOT.classList.contains('sbc')));
$('#sbBtn').addEventListener('click',()=>sbOpen(true));
$('#sbScrim').addEventListener('click',()=>sbOpen(false));
function go(id){
  if(!VIEWS.some(v=>v.id===id))id='tablero';
  sbOpen(false);cur=id;VIEWS.forEach(v=>{$('#v-'+v.id).hidden=v.id!==id});
  const V=VIEWS.find(v=>v.id===id);$('#vt').textContent=V.n;$('#vs').textContent=V.s;
  const ix=VIEWS.indexOf(V),nv=VIEWS.length;$('#vn').textContent=p2(ix+1);$('#vtot').textContent=p2(nv);$('#vprev').dataset.v=VIEWS[(ix+nv-1)%nv].id;$('#vnext').dataset.v=VIEWS[(ix+1)%nv].id;
  if(location.hash.slice(1)!==id){try{history.replaceState(null,'','#'+id)}catch(e){}}
  renderAll();
}
window.addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(h&&h!==cur)go(h)});

/* ---------- render ---------- */
let F={q:'',est:'',prov:'',p5:false,flash:null};
let FC={q:'',prov:'',canal:'',con:'',tipo:''};
function pill(est){const e=EST[est];return `<span class="pill ${e.c}">${e.l}</span>`}
const actorPill=q=>`<span class="pill ${q==='agente'?'p-ag':q==='proveedor'?'p-pv':q==='humano'||q==='solicitante'?'p-hu':q==='logistica'?'p-ac':'p-sy'}">${ACTOR[q]}</span>`;
function interlocutor(c){
  if(c.con==='proveedor')return `${esc(P(c.prov).nom)}<div class="sub">${esc(c.contacto.n)}</div>`;
  if(c.con==='comprador')return `Comprador<div class="sub">${esc(c.contacto.n)}</div>`;
  if(c.con==='usuario')return `Solicitante<div class="sub">${esc(c.contacto.n)}${c.contacto.a?' · '+esc(c.contacto.a):''}</div>`;
  if(c.con==='jefe')return `Jefe de Compras<div class="sub">${esc(JEFE.mail)}</div>`;
  return `Operador logístico<div class="sub">${esc(P(c.prov).nom)}</div>`;
}
const dirTag=c=>c.dir==='in'?'<span class="dir in">↙ Entrante</span>':'<span class="dir out">↗ Saliente</span>';
const tsTxt=x=>x.sim?esc(x.sim):fdt(x.ts);
function renderAll(){
  renderTabs();
  ({tablero:rTablero,porprov:rPorProv,bandeja:rBandeja,solicitantes:rSolic,lineas:rLineas,comms:rComms,proveedores:rProv,solped:rSolped,alertas:rAlertas,auditoria:rAudit,retiros:rRetiros,ingesta:rIngesta,agentes:rAgentes})[cur]($('#v-'+cur));
  applyScn();if(SC.on)rSide();renderIntSt();save();
}
function kpiStrip(k){
  return `<div class="kpis">
  <button class="kpi" data-kf="todas"><span class="k">Líneas gestionadas</span><b>${k.g}</b><small>${k.nuevas} recibidas sin iniciar</small></button>
  <button class="kpi acc" data-kf="tramite"><span class="k">En trámite</span><b>${k.tr}</b><small>esperando definición</small></button>
  <button class="kpi wn" data-kf="p5"><span class="k">Ingresos próximos 5 días</span><b>${k.p5}</b><small>${k.p5s} sin confirmar</small></button>
  <button class="kpi bad" data-v="proveedores"><span class="k">Proveedores conflictivos</span><b>${k.conf}</b><small>sin respuesta o con cambios</small></button>
  <div class="kpi"><span class="k">Respuesta de proveedores</span><b>${k.tasa}%</b><small>líneas contactadas con respuesta</small></div>
  <button class="kpi ${k.cb?'bad':''}" data-kf="cambio"><span class="k">Cambios de condiciones</span><b>${k.cb}</b><small>pendientes de decisión</small></button>
  <button class="kpi ${k.dif?'wn':''}" data-v="solped"><span class="k">Diferencias SOLPED</span><b>${k.dif}</b><small>sin informar al usuario</small></button>
  <button class="kpi" data-v="comms"><span class="k">Comunicaciones</span><b>${k.comms}</b><small>${k.ahorro} mensajes ahorrados al agrupar</small></button>
  </div>`;
}
function rTablero(el){
  const k=kpi();
  let days='';
  for(let i=0;i<=5;i++){
    const ls=LINES.filter(l=>l.off===i&&l.estado!=='cerrada').sort((a,b)=>EST_ORD.indexOf(a.estado)-EST_ORD.indexOf(b.estado));
    const ok=ls.filter(l=>!PEND_CONF.includes(l.estado)).length,bad=ls.filter(l=>PROB.includes(l.estado)).length,pend=ls.length-ok-bad;
    const d=dOff(i),tot=ls.length||1;
    days+=`<div class="day${i===0?' today':''}"><h4>${i===0?'Hoy':DOW[d.getDay()]} ${fd(d)}<span>${ls.length}</span></h4>
      <div class="stk" title="${ok} confirmadas, ${pend} en gestión, ${bad} con problema"><i style="width:${ok/tot*100}%;background:var(--ok)"></i><i style="width:${pend/tot*100}%;background:var(--agent)"></i><i style="width:${bad/tot*100}%;background:var(--err)"></i></div>
      ${ls.slice(0,4).map(l=>`<button class="chipl ${PROB.includes(l.estado)?'bad':PEND_CONF.includes(l.estado)?'pend':'okk'}" data-open="${l.id}"><b>${l.oc}/${l.pos}</b><span>${esc(MAT[l.mat].d)}</span><span>${esc(P(l.prov).nom)}</span></button>`).join('')}
      ${ls.length>4?`<div class="more">+${ls.length-4} más</div>`:''}${!ls.length?'<div class="more">Sin ingresos</div>':''}</div>`;
  }
  const mx=Math.max(...EST_ORD.map(s=>LINES.filter(l=>l.estado===s).length),1);
  const est=EST_ORD.map(s=>{const n=LINES.filter(l=>l.estado===s).length;return `<button class="hbar" data-est="${s}"><span>${EST[s].l}</span><span class="tr"><i style="width:${n/mx*100}%;background:${EST[s].col}"></i></span><span class="v">${n}</span></button>`}).join('');
  const conf=PROV.map((p,i)=>({p,i,s:provStats(i)})).filter(x=>x.s.conflictivo).sort((a,b)=>b.s.prob-a.s.prob||a.p.nom.localeCompare(b.p.nom));
  const feed=COMMS.slice().sort((a,b)=>b.ts-a.ts).slice(0,9);
  el.innerHTML=`${kpiStrip(k)}
  <div class="blk"><div class="blk-h"><h3>Ingresos a gestionar · próximos 5 días</h3><span class="s">Fecha de entrega pactada en la OC</span>
    <div class="r"><span class="pill p-ok">Confirmada</span><span class="pill p-ag">En gestión</span><span class="pill p-er">Con problema</span></div></div>
    <div class="days">${days}</div></div>
  <div class="two">
    <div class="blk"><div class="blk-h"><h3>Últimas comunicaciones</h3><span class="s">Cada una puede abarcar varias líneas</span><div class="r"><button class="go sm" data-v="comms">Ver todas</button></div></div>
      <ul class="feed">${feed.map(c=>`<li><span class="tm">${tsTxt(c)}</span><div>${actorPill(c.quien)} ${dirTag(c)} <span class="sub">· ${esc(c.canal)}${c.con!=='proveedor'?' · '+({comprador:'comprador',usuario:'solicitante',logistica:'logística',jefe:'jefe de Compras'}[c.con]):''}${c.mail&&c.mail.estado!=='historico'?' '+mailPill(c):''}</span> ${c.lineas.length>1?`<span class="grpb">${c.lineas.length} líneas</span>`:''} <button class="lk" data-com="${c.id}">${c.id}</button>
        <p><b>${esc(P(c.prov).nom)}</b> · ${esc((c.tipo==='llamada'?c.txt:c.txt.split('\n')[0]).slice(0,130))}</p></div></li>`).join('')}</ul></div>
    <div class="main">
      <div class="blk"><div class="blk-h"><h3>Proveedores conflictivos</h3><span class="s">Líneas con problema</span></div>
        ${conf.length?`<div class="tw"><table><thead><tr><th>Proveedor</th><th class="n">Sin resp.</th><th class="n">Cambios</th><th class="n">Resp.</th></tr></thead><tbody>
        ${conf.map(x=>`<tr class="clk" data-gopv="${x.i}"><td><b>${esc(x.p.nom)}</b><div class="sub">${esc(x.p.rubro)}</div></td><td class="n">${x.s.sin}</td><td class="n">${x.s.cambios}</td><td class="n">${x.s.tasa==null?'–':x.s.tasa+'%'}</td></tr>`).join('')}</tbody></table></div>`:'<div class="empty">No hay proveedores conflictivos.</div>'}
      </div>
      <div class="blk"><div class="blk-h"><h3>Líneas por estado</h3></div>${est}</div>
    </div>
  </div>`;
}

/* gestión por proveedor */
let PP=null,SELP=new Set();
function rPorProv(el){
  const rows=PROV.map((p,i)=>({p,i,s:provStats(i)})).filter(x=>x.s.act||x.s.ret).sort((a,b)=>(b.s.prob-a.s.prob)||(b.s.act-a.s.act)||a.p.nom.localeCompare(b.p.nom));
  if(PP==null||!rows.some(r=>r.i===PP))PP=rows.length?rows[0].i:null;
  const Pv=PP!=null?P(PP):null,s=PP!=null?provStats(PP):null;
  const ls=PP!=null?LINES.filter(l=>l.prov===PP&&(ACTIVAS.includes(l.estado)||l.estado==='retenida')).sort((a,b)=>a.oc.localeCompare(b.oc)||a.pos-b.pos):[];
  [...SELP].forEach(id=>{if(!ls.some(l=>l.id===id))SELP.delete(id)});
  const byOc=groupBy(ls,l=>l.tipo+' '+l.oc);
  const cms=PP!=null?COMMS.filter(c=>c.prov===PP).sort((a,b)=>b.ts-a.ts).slice(0,8):[];
  const rec=ls.filter(l=>l.estado==='recibida'),esp=ls.filter(l=>ESPERA.includes(l.estado));
  el.innerHTML=`<div class="split">
   <div class="plist">${rows.map(x=>`<button class="pbtn${x.i===PP?' on':''}" data-pp="${x.i}"><b>${esc(x.p.nom)}</b><span class="row">
     <span class="pill p-mu">${x.s.act} pendiente${x.s.act===1?'':'s'}</span>${x.s.rec?`<span class="pill p-ag">${x.s.rec} a contactar</span>`:''}${x.s.prob?`<span class="pill p-er">${x.s.prob} con problema</span>`:''}${x.s.ret?`<span class="pill p-wn">${x.s.ret} retenida${x.s.ret>1?'s':''}</span>`:''}</span></button>`).join('')}</div>
   <div class="main">${Pv?`
    <div class="blk"><div class="blk-h"><h3>${esc(Pv.nom)}</h3><span class="s">${esc(Pv.rubro)} · ${esc(Pv.ciudad)} · canal preferido ${Pv.canal}</span></div>
      <div class="tw"><table><thead><tr><th>Contacto</th><th>Rol</th><th>Mail</th><th>Teléfono</th><th>WhatsApp</th><th>Orden de llamado</th></tr></thead><tbody>
      ${Pv.contactos.map((c,j)=>`<tr><td><b>${esc(c.n)}</b></td><td>${esc(c.rol)}</td><td class="mono">${esc(c.mail)}</td><td class="mono">${esc(c.tel)}</td><td>${c.wa?'<span class="pill p-ok">Sí</span>':'<span class="pill p-mu">No</span>'}</td><td>${j===0?'Principal':'Alternativo '+j}</td></tr>`).join('')}
      </tbody></table></div></div>
    <div class="blk"><div class="blk-h"><h3>Líneas pendientes</h3><span class="s">${ls.length} líneas en ${Object.keys(byOc).length} documento(s) · agrupadas por OC o contrato${ls.some(l=>l.estado==='retenida')?' · las retenidas esperan que el solicitante confirme la diferencia con la SOLPED y no entran en mensajes al proveedor':''}</span>
      <div class="r">
       ${rec.length?`<button class="go pri" data-pact="contact">${rec.length===1?'El agente contacta la línea recibida':'El agente contacta las '+rec.length+' recibidas'}</button>`:''}
       ${esp.length?`<button class="go" data-pact="remind">${esp.length===1?'Recordatorio a la línea en espera':'Recordatorio a las '+esp.length+' en espera'}</button>`:''}
      </div></div>
      <div class="flt"><button class="go sm" data-pact="all">Seleccionar todas</button><button class="go sm" data-pact="none">Ninguna</button>
        <span class="sub">${SELP.size} seleccionada(s)</span>
        <span style="margin-left:auto;display:flex;gap:8px;flex-wrap:wrap"><button class="go pri" data-pact="msg"${SELP.size?'':' disabled'}>Mensaje agrupado</button><button class="go hu" data-pact="call"${SELP.size?'':' disabled'}>Registrar llamado</button><button class="go" data-pact="voice"${SELP.size?'':' disabled'}>Llamar con agente de voz</button></span></div>
      <div class="tw"><table class="tbl-wide"><thead><tr><th></th><th>Pos.</th><th>Material</th><th class="n">Cantidad</th><th>Entrega</th><th>Estado</th><th>Último contacto</th></tr></thead><tbody>
      ${Object.entries(byOc).map(([k,g])=>`<tr class="ocgrp"><td colspan="7">${k} · ${g.length} posición(es) · comprador ${esc(g[0].compr)}</td></tr>
        ${g.map(L=>{const lc=[...L.hist].reverse().find(e=>e.com&&(getC(e.com)||{}).con==='proveedor');return `<tr${F.flash===L.id?' class="flash"':''}><td><input type="checkbox" data-selp="${L.id}" id="sp-${L.id}"${SELP.has(L.id)?' checked':''}${L.estado==='retenida'?' disabled title="Retenida: no se contacta al proveedor hasta que el solicitante confirme"':''} aria-label="Seleccionar ${L.id}"></td>
          <td><button class="lk" data-open="${L.id}">${L.pos}</button></td><td>${esc(MAT[L.mat].d)}</td><td class="n">${num(L.cant)} ${MAT[L.mat].um}</td><td class="code">${fd(dOff(L.off))}</td><td>${pill(L.estado)}</td>
          <td class="sub">${lc?`${tsTxt(lc)} · ${esc(lc.canal)} · <button class="lk" data-com="${lc.com}">${lc.com}</button>`:'Sin contacto'}</td></tr>`}).join('')}`).join('')}
      </tbody></table></div></div>
    <div class="blk"><div class="blk-h"><h3>Comunicaciones con el proveedor</h3><span class="s">Últimas 8 · ${COMMS.filter(c=>c.prov===PP).length} en total</span><div class="r"><button class="go sm" data-pact="allcomms">Ver todas</button></div></div>
      ${commTable(cms,true)}</div>`:'<div class="empty">No hay proveedores con líneas pendientes.</div>'}
   </div></div>`;
}
document.addEventListener('change',e=>{const c=e.target.closest('[data-selp]');if(!c)return;c.checked?SELP.add(c.dataset.selp):SELP.delete(c.dataset.selp);rPorProv($('#v-porprov'))});
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-pp]');if(b){PP=+b.dataset.pp;SELP.clear();rPorProv($('#v-porprov'));return}
  const g=e.target.closest('[data-gopv]');if(g){PP=+g.dataset.gopv;SELP.clear();go('porprov');window.scrollTo({top:0});return}
  const a=e.target.closest('[data-pact]');if(!a||PP==null)return;
  const ls=LINES.filter(l=>l.prov===PP&&ACTIVAS.includes(l.estado));
  switch(a.dataset.pact){
   case 'all':ls.forEach(l=>SELP.add(l.id));break;
   case 'none':SELP.clear();break;
   case 'contact':{const rc=ls.filter(l=>l.estado==='recibida');const c=sendContact(rc);toast(`${c.id}: un mensaje para ${rc.length} línea(s)`);break}
   case 'remind':{const es=ls.filter(l=>ESPERA.includes(l.estado));const c=comm({quien:'agente',dir:'out',con:'proveedor',prov:PP,contacto:P(PP).contactos[0],canal:P(PP).canal,asunto:'Recordatorio',txt:msgRecord(es),lineas:es});toast(`${c.id}: recordatorio para ${es.length} línea(s)`);break}
   case 'msg':openComposer(PP,[...SELP],'msg');return;
   case 'call':openComposer(PP,[...SELP],'call');return;
   case 'voice':voiceCall(PP,[...SELP].map(getL));break;
   case 'allcomms':FC={q:'',prov:String(PP),canal:'',con:'',tipo:''};go('comms');return;
  }
  renderAll();
});
function voiceCall(ip,Ls,o){
  o=o||{};const Pv=P(ip),c=Pv.contactos[0];
  const res={},tr=[`Agente: Hola ${first(c.n)}, te llamo por ${Ls.length} posición(es) pendientes.`];
  Ls.forEach((L,k)=>{
    let r='Confirma';if(['cambio','lista'].includes(L.estado))r='Sin novedad';else if(L.estado==='confirmada')r=L.off<=2?'Material listo':'Sin novedad';
    res[L.id]=r==='Confirma'?'Confirma '+fd(dOff(L.off)):r;
    tr.push(`Agente: ${L.oc}/${L.pos}, ${num(L.cant)} ${MAT[L.mat].um} ${MAT[L.mat].d}.`);
    tr.push(`${first(c.n)}: ${r==='Confirma'?'Confirmado para el '+fd(dOff(L.off))+'.':r==='Material listo'?'Ya está listo en depósito.':'Sin cambios respecto de lo que hablamos.'}`);
  });
  tr.push('Agente: Gracias, te mando el resumen por escrito.');
  const cm=callComm(Ls,{resultado:'Atendió',dur:'0'+Math.min(9,1+Ls.length)+':'+p2(10+Ls.length*7%50),res,trans:tr.join('\n'),sim:o.sim});
  Ls.forEach(L=>applyRes(L,res[L.id].startsWith('Confirma')?'Confirma':res[L.id],null,cm.id));
  comm({quien:'agente',dir:'out',con:'proveedor',prov:ip,contacto:c,canal:Pv.canal,asunto:'Resumen del llamado '+cm.id,txt:`Hola ${first(c.n)}, resumen de lo que hablamos (${cm.id}):\n${Ls.map(L=>`• ${L.oc}/${L.pos}: ${res[L.id]}`).join('\n')}`,lineas:Ls,sim:o.sim});
  toast(`${cm.id}: llamado cargado en ${Ls.length} línea(s)`);
  return cm;
}
function applyRes(L,r,nf,cid){
  if(r==='Confirma'&&PEND_CONF.includes(L.estado)&&L.estado!=='cambio'){L.estado='confirmada';ev(L,`Confirmación registrada desde ${cid}.`,{quien:'agente'})}
  else if(r==='Material listo'&&['confirmada','gestion','sinresp','escalada'].includes(L.estado)){L.estado='lista';ev(L,`Material listo según ${cid}.`,{quien:'agente'})}
  else if((r==='Cambia fecha'||r==='Cambia cantidad')&&L.estado!=='cerrada'){
    if(r==='Cambia fecha'){const n=typeof nf==='number'?nf:L.off+5;L.cambio={tipo:'fecha',campo:'Fecha de entrega',de:fdl(dOff(L.off)),a:fdl(dOff(n)),dias:n-L.off}}
    else{const M=MAT[L.mat],q=nf&&typeof nf==='object'&&nf.cant>=1?Math.round(nf.cant):Math.max(1,Math.floor(L.cant/2)),ro=nf&&typeof nf==='object'&&nf.resto!=null?nf.resto:null;if(q===L.cant)return false;L.cambio=q<L.cant?{tipo:'cantidad',campo:'Cantidad',de:`${num(L.cant)} ${M.um}`,a:`${num(q)} ahora + ${num(L.cant-q)} ${ro!=null?'el '+fdl(dOff(ro)):'con fecha a confirmar'}`,parcial:q,restoOff:ro}:{tipo:'cantidad',campo:'Cantidad',de:`${num(L.cant)} ${M.um}`,a:`${num(q)} ${M.um}`,cant:q}}
    L.estado='cambio';return true;
  }
  else if(r==='Propone otro material'&&L.estado!=='cerrada'){
    const mi=nf&&typeof nf==='object'&&nf.mat!=null?nf.mat:(ALT[L.mat]||[])[0];if(mi==null||mi===L.mat)return false;
    const M=MAT[L.mat],N=MAT[mi];L.cambio={tipo:'material',campo:'Material',de:`${M.c} · ${M.d}`,a:`${N.c} · ${N.d}`,mat:mi,precio:N.p};L.estado='cambio';return true;
  }
  return false;
}

/* composer: mensaje agrupado y registro de llamado */
let CMP=null;
function openComposer(ip,ids,mode,back){
  CMP={ip,sel:new Set(ids),mode,back:back||null,edited:false,tpl:'confirmar',canal:P(ip).canal,cto:0,res:{},nf:{},cq:{},mat:{},nota:{},f:{dir:'out',ts:null,dur:'03:00',r:'Atendió',tr:''}};
  rComposer();
}
function cmpLines(){return LINES.filter(l=>l.prov===CMP.ip&&ACTIVAS.includes(l.estado)).sort((a,b)=>a.oc.localeCompare(b.oc)||a.pos-b.pos)}
function cmpText(){
  const Ls=cmpLines().filter(l=>CMP.sel.has(l.id)),c=P(CMP.ip).contactos[CMP.cto];
  if(!Ls.length)return '';
  if(CMP.tpl==='recordatorio')return msgRecord(Ls,c);
  if(CMP.tpl==='listo')return msgListo(Ls,c);
  if(CMP.tpl==='libre')return `Hola ${first(c.n)},\n\n${Ls.map(lineShort).join('\n')}`;
  return msgContacto(Ls,c);
}
function rComposer(){
  const Pv=P(CMP.ip),ls=cmpLines(),isCall=CMP.mode==='call',n=CMP.sel.size;
  const now=new Date();const nowv=iso(now)+'T'+p2(now.getHours())+':'+p2(now.getMinutes());
  $('#drawerHost').innerHTML=`<div class="scrim" data-close></div>
  <div class="drawer" role="dialog" aria-modal="true" aria-labelledby="cmpt">
   <div class="dr-h"><div><div class="sub">${esc(Pv.nom)}</div><h2 id="cmpt">${isCall?'Registrar llamado':'Mensaje agrupado'}</h2></div>
     <div class="seg" role="group" aria-label="Tipo"><button class="${!isCall?'on':''}" data-cmode="msg">Mensaje</button><button class="${isCall?'on':''}" data-cmode="call">Llamado</button></div>
     <button class="x" data-close aria-label="Cerrar">✕</button></div>
   <div class="dr-b">
    <div class="hint">${isCall?'Un llamado puede tratar varias líneas. Cargá el resultado de cada una: queda registrado en el historial de todas las líneas seleccionadas.':'El agente arma un solo mensaje con todas las posiciones seleccionadas. Queda vinculado a cada línea.'}</div>
    <div class="fm2">
     <label>Contacto<select id="cCto">${Pv.contactos.map((c,j)=>`<option value="${j}"${CMP.cto===j?' selected':''}>${esc(c.n)} · ${esc(c.rol)}</option>`).join('')}</select></label>
     ${isCall?`<label>Dirección<select id="cDir"><option value="out"${CMP.f.dir==='out'?' selected':''}>Saliente</option><option value="in"${CMP.f.dir==='in'?' selected':''}>Entrante</option></select></label>
      <label>Fecha y hora<input type="datetime-local" id="cTs" value="${CMP.f.ts||nowv}"></label>
      <label>Duración (mm:ss)<input id="cDur" value="${esc(CMP.f.dur)}" inputmode="numeric"></label>
      <label>Resultado del llamado<select id="cRes">${['Atendió','No atiende','Mensaje de voz','Número erróneo'].map(x=>`<option${CMP.f.r===x?' selected':''}>${x}</option>`).join('')}</select></label>`
     :`<label>Canal<select id="cCanal">${['Mail','WhatsApp'].map(x=>`<option${CMP.canal===x?' selected':''}>${x}</option>`).join('')}</select></label>
      <label>Plantilla<select id="cTpl">${[['confirmar','Solicitud de confirmación'],['recordatorio','Recordatorio'],['listo','Consulta de material listo'],['libre','Texto libre']].map(([v,t])=>`<option value="${v}"${CMP.tpl===v?' selected':''}>${t}</option>`).join('')}</select></label>`}
    </div>
    <div class="blk"><div class="blk-h"><h3>Líneas incluidas</h3><span class="s">${n} de ${ls.length} pendientes del proveedor</span><div class="r"><button class="go sm" data-csel="all">Todas</button><button class="go sm" data-csel="none">Ninguna</button></div></div>
     <div class="tw"><table class="ctbl"><thead><tr><th></th><th>OC / Pos.</th><th>Material</th><th>Entrega</th><th>Estado</th>${isCall?'<th>Resultado en esta línea</th><th>Nueva fecha / cantidad / material</th>':''}</tr></thead><tbody>
     ${ls.map(L=>`<tr><td><input type="checkbox" data-csl="${L.id}" id="cs-${L.id}"${CMP.sel.has(L.id)?' checked':''} aria-label="Incluir ${L.id}"></td><td class="code">${L.oc}/${L.pos}</td><td>${esc(MAT[L.mat].d)}<div class="sub">${num(L.cant)} ${MAT[L.mat].um}</div></td><td class="code">${fd(dOff(L.off))}</td><td>${pill(L.estado)}</td>
       ${isCall?`<td><select data-cres="${L.id}" id="cr-${L.id}"${CMP.sel.has(L.id)&&CMP.f.r==='Atendió'?'':' disabled'}>${RES_LINEA.map(r=>`<option${(CMP.res[L.id]||'Sin novedad')===r?' selected':''}>${r}</option>`).join('')}</select></td>
       <td><input type="number" min="1" data-ccq="${L.id}" id="cq-${L.id}" placeholder="Cantidad en fecha" aria-label="Cantidad que entrega en fecha" value="${CMP.cq[L.id]||''}" style="margin-bottom:4px"${CMP.res[L.id]==='Cambia cantidad'?'':' hidden'}><input type="date" data-cnf="${L.id}" id="cn-${L.id}" aria-label="Nueva fecha o fecha del resto" value="${CMP.nf[L.id]||(CMP.res[L.id]==='Cambia cantidad'?'':iso(dOff(L.off+5)))}"${['Cambia fecha','Cambia cantidad'].includes(CMP.res[L.id])&&CMP.sel.has(L.id)?'':' disabled'}${CMP.res[L.id]==='Propone otro material'?' hidden':''}>
         <select data-cmat="${L.id}" id="cm-${L.id}" aria-label="Material propuesto"${CMP.res[L.id]==='Propone otro material'?'':' hidden'}>${[...(ALT[L.mat]||[]),...MAT.map((_,i)=>i).filter(i=>i!==L.mat&&!(ALT[L.mat]||[]).includes(i))].map(i=>`<option value="${i}"${+(CMP.mat[L.id]??(ALT[L.mat]||[])[0])===i?' selected':''}>${MAT[i].c} · ${esc(MAT[i].d)}${(ALT[L.mat]||[]).includes(i)?' (homologado)':''}</option>`).join('')}</select></td>`:''}</tr>`).join('')}
     </tbody></table></div></div>
    ${isCall?`<label class="lbl" for="cTr">Notas o transcripción</label><textarea id="cTr" placeholder="Qué se habló, compromisos asumidos, próximos pasos">${esc(CMP.f.tr)}</textarea>
      <div class="acts"><button class="go hu" id="cSave"${n?'':' disabled'}>Registrar llamado en ${n} línea(s)</button></div>`
    :`<label class="lbl" for="cTxt">Mensaje · generado por el agente, podés editarlo</label><textarea id="cTxt">${esc(cmpText())}</textarea>
      <div class="acts"><button class="go pri" id="cSend"${n?'':' disabled'}>Enviar a ${esc(Pv.contactos[CMP.cto].n)} · ${n} línea(s)</button></div>`}
   </div></div>`;
  const keep=()=>{if(!isCall){const t=$('#cTxt');CMP.txt=t.value}};
  $('#cCto').onchange=e=>{CMP.cto=+e.target.value;if(!isCall&&!CMP.edited){}rComposer()};
  if(!isCall){
    $('#cCanal').onchange=e=>{CMP.canal=e.target.value};
    $('#cTpl').onchange=e=>{CMP.tpl=e.target.value;CMP.edited=false;rComposer()};
    $('#cTxt').oninput=()=>{CMP.edited=true;CMP.txt=$('#cTxt').value};
    if(CMP.edited&&CMP.txt!=null)$('#cTxt').value=CMP.txt;
    $('#cSend').onclick=()=>{
      const Ls=ls.filter(l=>CMP.sel.has(l.id)),cto=Pv.contactos[CMP.cto],txt=$('#cTxt').value;
      let c;
      if(CMP.tpl==='confirmar')c=sendContact(Ls,{contacto:cto,canal:CMP.canal,txt,quien:'humano',autor:perfil()});
      else c=comm({quien:'humano',autor:perfil(),dir:'out',con:'proveedor',prov:CMP.ip,contacto:cto,canal:CMP.canal,asunto:{recordatorio:'Recordatorio',listo:'Consulta de material listo',libre:'Consulta'}[CMP.tpl],txt,lineas:Ls});
      toast(`${c.id} enviado: un mensaje para ${Ls.length} línea(s)`);afterCmp();
    };
  }else{
    $('#cDir').onchange=e=>{CMP.f.dir=e.target.value};$('#cTs').onchange=e=>{CMP.f.ts=e.target.value};$('#cDur').oninput=e=>{CMP.f.dur=e.target.value};$('#cTr').oninput=e=>{CMP.f.tr=e.target.value};
    $('#cRes').onchange=e=>{CMP.f.r=e.target.value;const off=e.target.value!=='Atendió';document.querySelectorAll('[data-cres]').forEach(s=>{s.disabled=off||!CMP.sel.has(s.dataset.cres)})};
    $('#cSave').onclick=()=>{
      const Ls=ls.filter(l=>CMP.sel.has(l.id)),cto=Pv.contactos[CMP.cto],r=$('#cRes').value,ts=new Date($('#cTs').value);
      const res={},chg=[];
      const cqv=L=>{const e=$('#cq-'+L.id);return e?+e.value:+CMP.cq[L.id]},bad=r==='Atendió'&&Ls.find(L=>CMP.res[L.id]==='Cambia cantidad'&&(!(cqv(L)>=1)||(cqv(L)<L.cant&&!CMP.nf[L.id])));if(bad){toast(`Completá la cantidad y la fecha del resto de la ${bad.oc}/${bad.pos}`);return}
      Ls.forEach(L=>{const v=r==='Atendió'?(CMP.res[L.id]||'Sin novedad'):'Sin contacto';const nfv=CMP.nf[L.id]||iso(dOff(L.off+5));res[L.id]=v==='Cambia fecha'?'Cambia fecha al '+fd(new Date(nfv+'T00:00:00')):v==='Cambia cantidad'?'Cambia cantidad a '+num(cqv(L)):v==='Confirma'?'Confirma '+fd(dOff(L.off)):v==='Propone otro material'?'Propone '+MAT[CMP.mat[L.id]??(ALT[L.mat]||[L.mat])[0]].c:v});
      const c=callComm(Ls,{quien:'humano',autor:perfil(),dir:$('#cDir').value,contacto:cto,resultado:r,dur:$('#cDur').value,res,trans:$('#cTr').value,ts:isNaN(ts)?new Date():ts});
      Ls.forEach(L=>{if(r!=='Atendió')return;const v=CMP.res[L.id]||'Sin novedad';const nfv=v==='Cambia cantidad'?{cant:cqv(L),resto:CMP.nf[L.id]?Math.round((new Date(CMP.nf[L.id]+'T00:00:00')-HOY)/864e5):null}:v==='Propone otro material'?{mat:CMP.mat[L.id]??(ALT[L.mat]||[])[0]}:CMP.nf[L.id]?Math.round((new Date(CMP.nf[L.id]+'T00:00:00')-HOY)/864e5):(v==='Cambia fecha'?L.off+5:null);if(applyRes(L,v,nfv,c.id)){chg.push(L);ev(L,`${perfil()} registra cambio propuesto en el llamado ${c.id}: ${L.cambio.campo} ${L.cambio.de} → ${L.cambio.a}.`,{quien:'humano',who:perfil()})}});
      afterApply(chg,chg);
      toast(`${c.id}: llamado registrado en ${Ls.length} línea(s)${chg.length?` · ${chg.length} cambio(s) escalado(s)`:''}`);afterCmp();
    };
  }
}
function afterCmp(){const b=CMP.back;SELP.clear();CMP=null;renderAll();if(b)openLine(b);else closeDr()}
document.addEventListener('change',e=>{
  if(!CMP)return;
  const s=e.target.closest('[data-csl]');if(s){s.checked?CMP.sel.add(s.dataset.csl):CMP.sel.delete(s.dataset.csl);if(!CMP.edited){}const t=$('#cTxt');if(t&&CMP.edited)CMP.txt=t.value;rComposer();return}
  const r=e.target.closest('[data-cres]');if(r){const k=r.dataset.cres;CMP.res[k]=r.value;const d=$('#cn-'+k),m=$('#cm-'+k),q=$('#cq-'+k);if(d){d.disabled=!['Cambia fecha','Cambia cantidad'].includes(r.value);d.hidden=r.value==='Propone otro material';if(r.value==='Cambia cantidad'&&!CMP.nf[k])d.value='';if(r.value==='Cambia fecha'&&!d.value){const Lk=getL(k);if(Lk)d.value=iso(dOff(Lk.off+5))}}if(q)q.hidden=r.value!=='Cambia cantidad';if(m)m.hidden=r.value!=='Propone otro material';return}
  const cq=e.target.closest('[data-ccq]');if(cq){CMP.cq[cq.dataset.ccq]=cq.value;return}
  const mm=e.target.closest('[data-cmat]');if(mm){CMP.mat[mm.dataset.cmat]=+mm.value;return}
  const d=e.target.closest('[data-cnf]');if(d){CMP.nf[d.dataset.cnf]=d.value}
});
document.addEventListener('click',e=>{
  if(!CMP)return;
  const m=e.target.closest('[data-cmode]');if(m){CMP.mode=m.dataset.cmode;rComposer();return}
  const s=e.target.closest('[data-csel]');if(s){if(s.dataset.csel==='all')cmpLines().forEach(l=>CMP.sel.add(l.id));else CMP.sel.clear();rComposer()}
});

/* líneas */
function filteredLines(){
  return LINES.filter(L=>{
    if(F.est==='__tramite'&&!TRAMITE.includes(L.estado))return false;
    if(F.est&&F.est!=='__tramite'&&L.estado!==F.est)return false;
    if(F.prov!==''&&String(L.prov)!==String(F.prov))return false;
    if(F.p5&&!(L.off>=0&&L.off<=5&&L.estado!=='cerrada'))return false;
    if(F.q){const q=F.q.toLowerCase();const s=(L.oc+' '+L.pos+' '+L.solped+' '+MAT[L.mat].d+' '+MAT[L.mat].c+' '+P(L.prov).nom+' '+L.compr).toLowerCase();if(!s.includes(q))return false}
    return true;
  }).sort(byLine);
}
function rLineas(el){
  const ls=filteredLines();
  el.innerHTML=`<div class="blk">
   <div class="flt">
    <input type="search" id="fq" placeholder="Buscar OC, SOLPED, material, proveedor" value="${esc(F.q)}" aria-label="Buscar">
    <select id="fe" aria-label="Estado"><option value="">Todos los estados</option><option value="__tramite"${F.est==='__tramite'?' selected':''}>En trámite (todos)</option>${EST_ORD.map(s=>`<option value="${s}"${F.est===s?' selected':''}>${EST[s].l}</option>`).join('')}</select>
    <select id="fp" aria-label="Proveedor"><option value="">Todos los proveedores</option>${PROV.map((p,i)=>`<option value="${i}"${String(F.prov)===String(i)?' selected':''}>${esc(p.nom)}</option>`).join('')}</select>
    <label class="chk"><input type="checkbox" id="f5"${F.p5?' checked':''}> Próximos 5 días</label>
    <span class="sub" style="margin-left:auto">${ls.length} de ${LINES.length} líneas</span>
   </div>
   <div class="tw"><table class="tbl-wide"><thead><tr><th>Entrega</th><th>OC / Pos.</th><th>Proveedor</th><th>Material</th><th class="n">Cantidad</th><th>Estado</th><th class="n">Comunic.</th><th>Último contacto</th><th>Origen</th></tr></thead><tbody>
   ${ls.map(L=>{const M=MAT[L.mat],cs=L.hist.filter(e=>e.com),lc=cs[cs.length-1];return `<tr class="clk${F.flash===L.id?' flash':''}" data-open="${L.id}">
     <td class="code">${fd(dOff(L.off))}<div class="sub">${L.off<0?'hace '+(-L.off)+' d':L.off===0?'hoy':'en '+L.off+' d'}</div></td>
     <td><span class="code">${L.oc}/${L.pos}</span><div class="sub">${L.tipo} · SOLPED ${L.solped}</div></td>
     <td>${esc(P(L.prov).nom)}</td>
     <td>${esc(M.d)}<div class="sub mono">${M.c}</div></td>
     <td class="n">${num(L.cant)} ${M.um}</td>
     <td>${pill(L.estado)}${L.diff&&diffs(L).length&&!INFORMED.has(L.id)?' <span class="pill p-ac" title="Diferencia SOLPED / OC">≠ SOLPED</span>':''}</td>
     <td class="n">${cs.length}</td>
     <td><span class="sub">${lc?`${tsTxt(lc)} · ${esc(lc.canal)} · ${lc.com}`:'Sin contacto'}</span></td>
     <td class="sub">${L.origen}</td></tr>`}).join('')||`<tr><td colspan="9" class="empty">No hay líneas con estos filtros.</td></tr>`}
   </tbody></table></div></div>`;
  F.flash=null;
  $('#fq').addEventListener('input',e=>{F.q=e.target.value;const pos=e.target.selectionStart;rLineas(el);const q=$('#fq');q.focus();q.setSelectionRange(pos,pos)});
  $('#fe').addEventListener('change',e=>{F.est=e.target.value;rLineas(el)});
  $('#fp').addEventListener('change',e=>{F.prov=e.target.value;rLineas(el)});
  $('#f5').addEventListener('change',e=>{F.p5=e.target.checked;rLineas(el)});
}

/* comunicaciones */
function commTable(cs,compact){
  if(!cs.length)return '<div class="empty">Sin comunicaciones.</div>';
  return `<div class="tw"><table class="${compact?'':'tbl-wide'}"><thead><tr><th>Fecha</th><th>ID</th><th>Dirección</th><th>Canal</th>${compact?'':'<th>Interlocutor</th>'}<th>Resumen</th><th>Líneas</th><th>Estado</th><th>Autor</th></tr></thead><tbody>
  ${cs.map(c=>`<tr class="clk" data-com="${c.id}"><td class="code">${tsTxt(c)}</td><td class="code">${c.id}</td><td>${dirTag(c)}</td><td>${esc(c.canal)}</td>${compact?'':`<td>${interlocutor(c)}</td>`}
    <td>${c.asunto?`<b>${esc(c.asunto)}</b><div class="sub">`:'<div>'}${esc((c.tipo==='llamada'?c.txt:c.txt.split('\n').find(x=>x.trim())||'').slice(0,90))}</div></td>
    <td>${c.lineas.length>1?`<span class="grpb">${c.lineas.length} líneas</span>`:`<span class="code" style="font-size:11px">${c.lineas[0].replace('-','/')}</span>`}</td>
    <td><span class="pill ${/No atiende|Número erróneo|Error/.test(c.entrega)?'p-er':/Mensaje de voz|Pendiente/.test(c.entrega)?'p-wn':/Enviando|En cola/.test(c.entrega)?'p-ag':'p-ok'}">${esc(c.entrega)}</span></td>
    <td class="sub">${c.quien==='humano'?esc(c.autor||'Usuario'):c.quien==='solicitante'?esc(c.contacto.n):ACTOR[c.quien]}</td></tr>`).join('')}
  </tbody></table></div>`;
}
function rComms(el){
  const cs=COMMS.filter(c=>{
    if(FC.prov!==''&&String(c.prov)!==FC.prov)return false;
    if(FC.canal&&c.canal!==FC.canal)return false;
    if(FC.con&&c.con!==FC.con)return false;
    if(FC.tipo==='grp'&&c.lineas.length<2)return false;
    if(FC.tipo==='llamada'&&c.tipo!=='llamada')return false;
    if(FC.q){const q=FC.q.toLowerCase();if(!(c.id+' '+c.txt+' '+c.asunto+' '+c.lineas.join(' ')+' '+c.contacto.n).toLowerCase().includes(q))return false}
    return true}).sort((a,b)=>b.ts-a.ts);
  const canales=[...new Set(COMMS.map(c=>c.canal))].sort();
  el.innerHTML=`<div class="blk"><div class="flt">
    <input type="search" id="cq" placeholder="Buscar texto, OC, contacto, ID" value="${esc(FC.q)}" aria-label="Buscar">
    <select id="cp" aria-label="Proveedor"><option value="">Todos los proveedores</option>${PROV.map((p,i)=>`<option value="${i}"${FC.prov===String(i)?' selected':''}>${esc(p.nom)}</option>`).join('')}</select>
    <select id="cc" aria-label="Canal"><option value="">Todos los canales</option>${canales.map(x=>`<option${FC.canal===x?' selected':''}>${x}</option>`).join('')}</select>
    <select id="cn" aria-label="Interlocutor"><option value="">Todos los interlocutores</option>${[['proveedor','Proveedor'],['comprador','Comprador'],['usuario','Solicitante'],['jefe','Jefe de Compras'],['logistica','Logística']].map(([v,t])=>`<option value="${v}"${FC.con===v?' selected':''}>${t}</option>`).join('')}</select>
    <select id="ct" aria-label="Tipo"><option value="">Todos los tipos</option><option value="grp"${FC.tipo==='grp'?' selected':''}>Solo agrupadas</option><option value="llamada"${FC.tipo==='llamada'?' selected':''}>Solo llamados</option></select>
    <span class="sub" style="margin-left:auto">${cs.length} de ${COMMS.length}</span></div>
    ${commTable(cs)}</div>
  <div class="note">Cada comunicación guarda canal, dirección, contacto, texto completo, estado de entrega, ID del servicio de correo y las líneas que abarca. Las respuestas que llegan por mail quedan vinculadas al mensaje original por la referencia del asunto.</div>`;
  const bind=(id,k)=>$(id).addEventListener(id==='#cq'?'input':'change',e=>{FC[k]=e.target.value;const pos=e.target.selectionStart;rComms(el);if(id==='#cq'){const q=$('#cq');q.focus();q.setSelectionRange(pos,pos)}});
  bind('#cq','q');bind('#cp','prov');bind('#cc','canal');bind('#cn','con');bind('#ct','tipo');
}
function openComm(id){
  const c=getC(id);if(!c)return;
  const ls=c.lineas.map(getL).filter(Boolean);
  $('#drawerHost').innerHTML=`<div class="scrim" data-close></div>
  <div class="drawer" role="dialog" aria-modal="true" aria-labelledby="cmt">
   <div class="dr-h"><div><div class="sub">${c.tipo==='llamada'?'Llamado':'Mensaje'} · ${esc(c.canal)}</div><h2 id="cmt" class="mono">${c.id}</h2></div>${dirTag(c)}${c.lineas.length>1?`<span class="grpb">Agrupada · ${c.lineas.length} líneas</span>`:''}<button class="x" data-close aria-label="Cerrar">✕</button></div>
   <div class="dr-b">
    <div class="facts">
     <div><span>Fecha</span><b class="mono">${c.sim?esc(c.sim):fdl(c.ts)+' '+p2(c.ts.getHours())+':'+p2(c.ts.getMinutes())}</b></div>
     <div><span>${c.dir==='in'?'De':'Para'}</span><b>${c.con==='proveedor'?esc(c.contacto.n)+' · '+esc(P(c.prov).nom):c.con==='logistica'?esc(LOGI.n):esc(c.contacto.n)+(c.con==='usuario'?' · solicitante':c.con==='comprador'?' · comprador':'')}</b></div>
     <div><span>${c.dir==='in'?'Para':'De'}</span><b>${c.dir==='in'?'Activación de Compras':c.quien==='humano'?esc(c.autor||'Usuario'):c.quien==='agente'?'Agente IA':'Activación de Compras'}</b></div>
     <div><span>Canal</span><b>${esc(c.canal)}${c.con==='proveedor'&&c.canal==='Mail'?`<span class="sub mono" style="display:block;text-transform:none;letter-spacing:0;font-weight:400">${esc(c.contacto.mail||'')}</span>`:''}${c.canal==='Teléfono'||c.canal==='WhatsApp'?`<span class="sub mono" style="display:block;text-transform:none;letter-spacing:0;font-weight:400">${esc(c.contacto.tel||'')}</span>`:''}</b></div>
     <div><span>Estado</span><b>${esc(c.entrega)}</b></div>
     <div><span>Asunto</span><b>${esc(c.asunto||'—')}</b></div>
    </div>
    ${c.mail?`<div class="mailbox"><div><span class="lbl">Correo</span> ${mailPill(c)}</div><div><span class="lbl">Para</span> <span class="mono">${esc(c.mail.to)}</span></div><div><span class="lbl">Asunto enviado</span> <span class="mono">[${c.id}] ${esc(ROL[c.con]||'')} · ${esc(c.asunto||'')}</span></div>${c.mail.extId?`<div><span class="lbl">ID ${esc(MCFG.send.server)}</span> <span class="mono">${esc(c.mail.extId)}</span></div>`:''}${c.mail.at?`<div><span class="lbl">Enviado</span> <span class="mono">${fdt(c.mail.at)}</span></div>`:''}${c.mail.err?`<div style="color:var(--err)">${esc(c.mail.err)}</div>`:''}${['error','pendiente'].includes(c.mail.estado)?`<div><button class="go sm pri" data-resend="${c.id}">Reintentar envío</button></div>`:''}</div>`:''}
    ${c.mailIn?`<div class="mailbox"><div><span class="lbl">Recibido por</span> ${esc(c.mailIn.origen||'Mail')}</div>${c.mailIn.from?`<div><span class="lbl">De</span> <span class="mono">${esc(c.mailIn.from)}</span></div>`:''}${c.inb?`<div><span class="lbl">Interpretación</span> <button class="lk" data-v="bandeja">${c.inb}</button></div>`:''}</div>`:''}
    ${c.tipo==='llamada'?`<div class="callbox"><div class="r1"><span>Resultado <b>${esc(c.llamada.resultado)}</b></span><span>Duración <b class="mono">${esc(c.llamada.dur)}</b></span><span>Teléfono <b class="mono">${esc(c.llamada.tel)}</b></span><span>Grabación <b>${c.llamada.grab?'Disponible':'No'}</b></span></div>
      ${c.llamada.trans?`<div><div class="lbl" style="margin:6px 0 4px">Transcripción / notas</div><p style="margin:0;white-space:pre-line">${esc(c.llamada.trans)}</p></div>`:''}</div>`
    :`<div class="blk"><div class="lbl" style="margin-bottom:6px">Mensaje</div><p style="margin:0;white-space:pre-line;font-size:12.5px">${esc(c.txt)}</p></div>`}
    <div class="blk"><div class="blk-h"><h3>Líneas vinculadas</h3><span class="s">La comunicación figura en el historial de cada una</span></div>
     <div class="tw"><table><thead><tr><th>OC / Pos.</th><th>Material</th><th>Entrega</th><th>Resultado registrado</th><th>Estado actual</th></tr></thead><tbody>
     ${ls.sort(byLine).map(L=>`<tr class="clk" data-open="${L.id}"><td class="code">${L.oc}/${L.pos}</td><td>${esc(MAT[L.mat].d)}</td><td class="code">${fd(dOff(L.off))}</td><td>${esc(c.res[L.id]||'—')}</td><td>${pill(L.estado)}</td></tr>`).join('')}
     </tbody></table></div></div>
   </div></div>`;
}

/* proveedores, solped, alertas, retiros, ingesta, agentes */
let openPv=null;
function rProv(el){
  const rows=PROV.map((p,i)=>({p,i,s:provStats(i)})).sort((a,b)=>a.p.nom.localeCompare(b.p.nom));
  el.innerHTML=`<div class="blk"><div class="blk-h"><h3>Padrón de proveedores</h3><span class="s">Ordenado alfabéticamente · hacé clic para ver contactos</span></div>
  <div class="tw"><table class="tbl-wide"><thead><tr><th>Proveedor</th><th>CUIT</th><th>Rubro</th><th>Localidad</th><th>Canal preferido</th><th class="n">Líneas activas</th><th class="n">Comunic.</th><th class="n">Respuesta</th><th>Situación</th></tr></thead><tbody>
  ${rows.map(x=>`<tr class="clk" data-pvx="${x.i}"><td><b>${esc(x.p.nom)}</b></td><td class="code">${x.p.cuit}</td><td>${esc(x.p.rubro)}</td><td>${esc(x.p.ciudad)}</td><td>${x.p.canal}</td><td class="n">${x.s.act}</td><td class="n">${x.s.comms}</td><td class="n">${x.s.tasa==null?'–':x.s.tasa+'%'}</td>
    <td>${x.s.conflictivo?`<span class="pill p-er">Conflictivo${x.s.prob?' · '+x.s.prob:''}</span>${x.s.caidas||x.p.conflicto?`<div class="sub" style="color:var(--err)">${x.s.caidas?x.s.caidas+' línea(s) que no entregó':''}${x.p.conflicto?(x.s.caidas?' · ':'')+'desde '+fd(new Date(x.p.conflicto.ts)):''}</div>`:''}`:'<span class="pill p-ok">Normal</span>'}</td></tr>
    ${openPv===x.i?`<tr class="contacts"><td colspan="9"><div class="tw"><table><thead><tr><th>Contacto</th><th>Rol</th><th>Mail</th><th>Teléfono</th><th>WhatsApp</th><th>Orden de llamado</th></tr></thead><tbody>
      ${x.p.contactos.map((c,j)=>`<tr><td><b>${esc(c.n)}</b></td><td>${esc(c.rol)}</td><td class="mono">${esc(c.mail)}</td><td class="mono">${esc(c.tel)}</td><td>${c.wa?'<span class="pill p-ok">Sí</span>':'<span class="pill p-mu">No</span>'}</td><td>${j===0?'Principal':'Alternativo '+j}</td></tr>`).join('')}
      </tbody></table></div><div class="sub" style="margin-top:6px">${esc(x.p.dir)} · <button class="lk" data-gopv="${x.i}">Gestionar este proveedor</button></div></td></tr>`:''}`).join('')}
  </tbody></table></div></div>`;
}
document.addEventListener('click',e=>{const r=e.target.closest('tr[data-pvx]');if(r&&!e.target.closest('[data-gopv]')){const i=+r.dataset.pvx;openPv=openPv===i?null:i;rProv($('#v-proveedores'))}});

function informar(Ls,o){o=o||{};
  Object.values(groupBy(Ls,L=>L.solic.n)).forEach(ls=>{
    comm({sim:o.sim,quien:'agente',dir:'out',con:'usuario',prov:ls[0].prov,contacto:{n:ls[0].solic.n,a:ls[0].solic.a},canal:'Mail',asunto:'Diferencias entre tu SOLPED y la compra',txt:`Hola ${ls[0].solic.n}, lo comprado difiere de lo que pediste:\n${ls.map(L=>`• SOLPED ${L.solped} → ${L.oc}/${L.pos}: ${diffTxt(L).join('; ')}`).join('\n')}`,lineas:ls});
    ls.forEach(L=>INFORMED.add(L.id));
  });
}
function rSolped(el){
  const rows=LINES.filter(L=>L.diff&&diffs(L).length).sort(byLine);
  const pend=rows.filter(L=>!INFORMED.has(L.id));
  el.innerHTML=`<div class="blk"><div class="blk-h"><h3>Diferencias detectadas</h3><span class="s">Ordenadas por fecha de entrega</span>${pend.length?`<div class="r"><button class="go pri" data-infall>Informar pendientes (${pend.length}) · un mail por solicitante</button></div>`:''}</div>
  <div class="tw"><table class="tbl-wide"><thead><tr><th>Entrega</th><th>SOLPED</th><th>OC / Pos.</th><th>Campo</th><th>Pedido (SOLPED)</th><th>Comprado (OC)</th><th>Diferencia</th><th>Solicitante</th><th>Usuario</th></tr></thead><tbody>
  ${rows.map(L=>diffs(L).map((d,j)=>`<tr>
    ${j===0?`<td class="code" rowspan="${diffs(L).length}">${fd(dOff(L.off))}</td><td class="code" rowspan="${diffs(L).length}">${L.solped}</td><td rowspan="${diffs(L).length}"><button class="lk" data-open="${L.id}">${L.oc}/${L.pos}</button><div class="sub">${esc(MAT[L.mat].d)}</div></td>`:''}
    <td><b>${d.campo}</b></td><td class="mono">${esc(d.s)}</td><td class="mono">${esc(d.o)}</td><td class="mono" style="color:var(--err);font-weight:700">${esc(d.dif)}</td>
    ${j===0?`<td rowspan="${diffs(L).length}">${esc(L.solic.n)}<div class="sub">${esc(L.solic.a)}</div></td><td rowspan="${diffs(L).length}">${INFORMED.has(L.id)?'<span class="pill p-ok">Informado</span>':`<button class="go sm pri" data-inform="${L.id}">Informar</button>`}</td>`:''}
  </tr>`).join('')).join('')||'<tr><td colspan="9" class="empty">Sin diferencias.</td></tr>'}
  </tbody></table></div></div>`;
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-inform]');if(b){const L=getL(b.dataset.inform);informar([L]);toast('Aviso enviado a '+L.solic.n);renderAll();if(DR)openLine(DR);return}
  if(e.target.closest('[data-infall]')){const p=LINES.filter(L=>L.diff&&diffs(L).length&&!INFORMED.has(L.id));informar(p);toast('Avisos enviados');renderAll()}
});

function rAlertas(el){
  const al=alerts();
  el.innerHTML=`<div class="blk"><div class="blk-h"><h3>Alertas abiertas</h3><span class="s">${al.length} alertas · ${RESOLVED.size} resueltas en esta sesión</span></div>
  <div class="tw"><table class="tbl-wide"><thead><tr><th>Fecha</th><th>Severidad</th><th>Tipo</th><th>Línea</th><th>Proveedor</th><th>Detalle</th><th></th></tr></thead><tbody>
  ${al.map(a=>`<tr><td class="code">${fdt(a.ts)}</td><td><span class="pill ${a.c}">${a.sev}</span></td><td><b>${a.tipo}</b></td><td><button class="lk" data-open="${a.L.id}">${a.L.oc}/${a.L.pos}</button></td><td><button class="lk" data-gopv="${a.L.prov}" style="font-family:inherit">${esc(P(a.L.prov).nom)}</button></td><td>${esc(a.det)}</td><td><button class="go sm" data-resolve="${a.id}">Marcar resuelta</button></td></tr>`).join('')||'<tr><td colspan="7" class="empty">No hay alertas abiertas.</td></tr>'}
  </tbody></table></div></div>`;
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-resolve]');if(!b)return;RESOLVED.add(b.dataset.resolve);toast('Alerta resuelta');renderAll()});

function pedirRetiro(Ls,o){
  o=o||{};const out=[];
  Object.values(groupBy(Ls,l=>l.prov)).forEach(g=>{const r=newRetiro(g);g.forEach(l=>l.estado='retiro');
    comm({quien:'agente',dir:'out',con:'logistica',prov:g[0].prov,contacto:{n:'Operador logístico'},canal:'API logística',asunto:'Solicitud de retiro '+r.id,txt:retiroTxt(r,g),lineas:g,sim:o.sim});
    comm({quien:'agente',ag:'logistica',dir:'out',con:'logistica',prov:g[0].prov,contacto:{n:LOGI.n},canal:'Mail',asunto:'Solicitud de retiro '+r.id,txt:`Hola,\n\nPedimos el retiro de material:\n\n${retiroTxt(r,g)}\n\nPor favor confirmá fecha y ventana respondiendo este mail.`,lineas:g,sim:o.sim,razon:'Copia por mail de la solicitud enviada por API al operador logístico.'});
    g.forEach(l=>ev(l,`Retiro ${r.id} solicitado a logística por API y por mail.`,{quien:'agente',ag:'logistica',sim:o.sim,noAudit:true}));out.push(r)});
  return out;
}
let selR=new Set();
function rRetiros(el){
  const listas=LINES.filter(l=>l.estado==='lista').sort(byLine);
  const rs=RETIROS.slice().sort((a,b)=>a.fecha-b.fecha||a.id.localeCompare(b.id));
  el.innerHTML=`<div class="blk"><div class="blk-h"><h3>Listas para retiro</h3><span class="s">Se arma una solicitud por proveedor con todas sus líneas</span>
    <div class="r"><button class="go pri" id="reqR"${selR.size?'':' disabled'}>Solicitar retiro${selR.size?' ('+selR.size+')':''}</button></div></div>
    <div class="tw"><table class="tbl-wide"><thead><tr><th></th><th>Fecha</th><th>OC / Pos.</th><th>Proveedor</th><th>Material</th><th class="n">Cantidad</th><th>Lugar de retiro</th></tr></thead><tbody>
    ${listas.map(L=>`<tr><td><input type="checkbox" data-selr="${L.id}" id="sr-${L.id}"${selR.has(L.id)?' checked':''} aria-label="Seleccionar ${L.id}"></td><td class="code">${fd(dOff(L.off))}</td><td><button class="lk" data-open="${L.id}">${L.oc}/${L.pos}</button></td><td>${esc(P(L.prov).nom)}</td><td>${esc(MAT[L.mat].d)}</td><td class="n">${num(L.cant)} ${MAT[L.mat].um}</td><td>${esc(P(L.prov).dir)}</td></tr>`).join('')||'<tr><td colspan="7" class="empty">No hay líneas listas para retiro.</td></tr>'}
    </tbody></table></div></div>
  <div class="blk"><div class="blk-h"><h3>Retiros solicitados</h3><span class="s">Ordenados por fecha · el transporte queda a cargo del operador logístico</span></div>
    <div class="tw"><table class="tbl-wide"><thead><tr><th>Fecha</th><th>Retiro</th><th>Proveedor</th><th>Líneas</th><th>Ventana</th><th>Dirección</th><th>Estado</th><th></th></tr></thead><tbody>
    ${rs.map(r=>`<tr><td class="code">${fd(r.fecha)}</td><td class="code">${r.id}</td><td>${esc(P(r.prov).nom)}</td><td>${r.lineas.map(id=>`<button class="lk" data-open="${id}">${id.replace('-','/')}</button>`).join(', ')}</td><td class="mono">${r.ventana}</td><td>${esc(r.lugar)}</td>
      <td><span class="pill ${r.estado==='Realizado'?'p-mu':r.estado==='Confirmado'?'p-ok':'p-wn'}">${r.estado}</span></td>
      <td>${r.estado==='Solicitado'?`<button class="go sm" data-rconf="${r.id}">Registrar confirmación</button>`:r.estado==='Confirmado'?`<button class="go sm" data-rdone="${r.id}">Marcar realizado</button>`:''}</td></tr>`).join('')}
    </tbody></table></div></div>`;
  $('#reqR').addEventListener('click',()=>{const ls=[...selR].map(getL).filter(Boolean);const rs=pedirRetiro(ls);selR.clear();toast(rs.length+' solicitud(es) de retiro enviadas');renderAll()});
}
document.addEventListener('change',e=>{const c=e.target.closest('[data-selr]');if(!c)return;c.checked?selR.add(c.dataset.selr):selR.delete(c.dataset.selr);rRetiros($('#v-retiros'))});
function confRetiro(r,o){r.estado='Confirmado';const ls=r.lineas.map(getL).filter(Boolean);comm({quien:'logistica',dir:'in',con:'logistica',prov:r.prov,contacto:{n:'Operador logístico'},canal:'API logística',txt:`Retiro ${r.id} confirmado para el ${fd(r.fecha)}, ventana ${r.ventana}.`,lineas:ls,sim:o&&o.sim})}
document.addEventListener('click',e=>{
  const a=e.target.closest('[data-rconf]'),b=e.target.closest('[data-rdone]');
  if(a){const r=RETIROS.find(x=>x.id===a.dataset.rconf);confRetiro(r);r.lineas.map(getL).filter(Boolean).forEach(l=>ev(l,`${perfil()} registra la confirmación de logística del retiro ${r.id}.`,{quien:'humano',who:perfil()}));toast('Retiro '+r.id+' confirmado por logística');renderAll()}
  if(b){const r=RETIROS.find(x=>x.id===b.dataset.rdone);r.estado='Realizado';const ls=r.lineas.map(getL).filter(Boolean);ls.forEach(l=>l.estado='cerrada');comm({quien:'logistica',dir:'in',con:'logistica',prov:r.prov,contacto:{n:'Operador logístico'},canal:'API logística',txt:`Retiro ${r.id} realizado.`,lineas:ls});toast('Retiro '+r.id+' realizado');renderAll()}
});

function rIngesta(el){
  const im=IMPORTS.slice().sort((a,b)=>b.ts-a.ts);
  const nL=LINES.length,nC=COMMS.length,nR=RETIROS.length;
  el.innerHTML=`<div class="blk dbblk"><div class="blk-h"><h3>Base de datos ${nL?'<span class="pill p-ac">Con datos</span>':'<span class="pill p-mu">Vacía</span>'}</h3><span class="s">${num(nL)} líneas · ${num(nC)} comunicaciones · ${num(nR)} retiros · ${num(IMPORTS.length)} ingestas</span></div>
   <div class="dbrow"><p>Vaciá la base para empezar la ingesta desde cero, o cargá el juego de datos de ejemplo.</p>
    <label class="chk" style="display:flex;align-items:center;gap:6px;font-size:12.5px"><input type="checkbox" id="optScn"${CFG.showScn?' checked':''}> Mostrar «Escenarios de agentes» (modo demostración)</label><div class="dbbtns"><button class="go dbdel" id="dbBorrar"${nL||nC||nR||IMPORTS.length?'':' disabled'}>Borrar base</button><button class="go pri" id="dbDemo">Cargar datos ficticios</button></div></div></div>
  <div class="three">
   <div class="card"><h3>API del ERP <span class="pill p-ok">Conectada</span></h3><p>OC, contratos y SOLPED de SAP en línea. Sincroniza cada 15 minutos y ante cada liberación de OC.</p>
     <div class="sub">Última sincronización: ${(()=>{const a=im.find(x=>x.orig==='API');return a?fdt(a.ts):'sin registros'})()}</div><div class="row"><button class="go pri" id="syncApi">Sincronizar ahora</button></div></div>
   <div class="card"><h3>Interfaz de archivos <span class="pill p-ok">Activa</span></h3><p>CSV depositado por el ERP en una carpeta SFTP. Columnas: oc; pos; tipo; cuit; material; cantidad; fecha_entrega; solped.</p>
     <label class="go" for="fileIn" style="text-align:center">Importar archivo CSV</label><input type="file" id="fileIn" accept=".csv,.txt" hidden>
     <button class="go" id="fileDemo">Importar archivo de ejemplo</button></div>
   <div class="card"><h3>Carga manual <span class="pill p-mu">Siempre disponible</span></h3><p>Para clientes sin integración o líneas fuera de sistema. Queda registrado quién cargó y cuándo.</p></div>
  </div>
  <div class="blk"><div class="blk-h"><h3>Carga manual de línea</h3></div>
   <form class="fm" id="manForm">
    <label>Tipo<select id="mTipo"><option>OC</option><option>Contrato</option></select></label>
    <label>Número<input id="mOc" required inputmode="numeric" placeholder="4500013100"></label>
    <label>Posición<input id="mPos" type="number" min="10" step="10" value="10" required></label>
    <label>Proveedor<select id="mProv">${PROV.map((p,i)=>`<option value="${i}">${esc(p.nom)}</option>`).join('')}</select></label>
    <label>Material<select id="mMat">${MAT.map((m,i)=>`<option value="${i}">${m.c} · ${esc(m.d)}</option>`).join('')}</select></label>
    <label>Cantidad<input id="mCant" type="number" min="1" value="10" required></label>
    <label>Fecha de entrega<input id="mFecha" type="date" required value="${iso(dOff(7))}"></label>
    <label>SOLPED<input id="mSol" placeholder="1000048999"></label>
    <button class="go pri" type="submit">Agregar línea</button>
   </form></div>
  <div class="blk"><div class="blk-h"><h3>Historial de ingesta</h3><span class="s">Más reciente primero</span></div>
   <div class="tw"><table><thead><tr><th>Fecha</th><th>Origen</th><th>Detalle</th><th class="n">Líneas</th><th>Resultado</th></tr></thead><tbody>
   ${im.map(x=>`<tr><td class="code">${fdt(x.ts)}</td><td>${x.orig}</td><td>${esc(x.det)}</td><td class="n">${x.n}</td><td>${x.ok?'<span class="pill p-ok">OK</span>':'<span class="pill p-er">Con errores</span>'}</td></tr>`).join('')}
   </tbody></table></div></div>`;
  $('#optScn').onchange=e=>{CFG.showScn=e.target.checked;if(!CFG.showScn)scReset();audit({actor:'humano',who:perfil(),accion:`Escenarios de agentes: ${CFG.showScn?'visibles':'ocultos'}`,resultado:'Registrada'});toast(CFG.showScn?'Escenarios de agentes visibles':'Escenarios de agentes ocultos');renderAll()};
  armConfirm($('#dbBorrar'),'¿Confirmar? Se borra todo',()=>{dbReset();dbSave('vacia');audit({actor:'humano',who:perfil(),accion:'Base vaciada para una nueva ingesta',resultado:'Registrada'});toast('Base vacía: lista para una nueva ingesta');renderAll()});
  armConfirm($('#dbDemo'),nL?'¿Confirmar? Reemplaza lo actual':null,()=>{dbReset();init();dbSave('demo');toast(LINES.length+' líneas de datos ficticios cargadas');renderAll()});
  $('#syncApi').addEventListener('click',()=>{const Ls=addLines('API',2,{dif:true}),rt=Ls.filter(l=>l.estado==='retenida'),nd=rt.length;IMPORTS.push({ts:new Date(),orig:'API',det:'Sincronización ERP · OC y contratos'+(nd?` · ${nd} con diferencia SOLPED / OC (retenida)`:''),n:Ls.length,ok:true});toast(`${Ls.length} líneas nuevas desde el ERP${nd?` · ${rt.map(l=>l.oc+'/'+l.pos+' ('+MAT[l.mat].d+')').join(', ')} retenida por diferencia SOLPED / OC: se consultó al solicitante`:''}`);renderAll()});
  $('#fileDemo').addEventListener('click',()=>{const Ls=addLines('Interfaz',3);IMPORTS.push({ts:new Date(),orig:'Interfaz',det:`Archivo ordenes_${iso(HOY).replace(/-/g,'')}.csv (ejemplo)`,n:Ls.length,ok:true});toast(Ls.length+' líneas importadas');renderAll()});
  $('#fileIn').addEventListener('change',ev2=>{
    const f=ev2.target.files[0];if(!f)return;const rd=new FileReader();
    rd.onload=()=>{const rows=String(rd.result).split(/\r?\n/).filter(r=>r.trim()).slice(1);let ok=0,bad=0;
      rows.forEach(r=>{const c=r.split(/[;,]/).map(s=>s.trim());const pi=PROV.findIndex(p=>p.cuit===c[3]);const mi=MAT.findIndex(m=>m.c===c[4]);const dt=new Date(c[6]+'T00:00:00');
        if(c[0]&&pi>=0&&mi>=0&&!isNaN(dt)){pushLine({oc:c[0],pos:+c[1]||10,tipo:c[2]||'OC',prov:pi,mat:mi,cant:+c[5]||1,off:Math.round((dt-HOY)/864e5),origen:'Interfaz',solped:c[7]});ok++}else bad++});
      IMPORTS.push({ts:new Date(),orig:'Interfaz',det:`Archivo ${f.name}${bad?` · ${bad} fila(s) rechazada(s)`:''}`,n:ok,ok:!bad});toast(`${ok} líneas importadas, ${bad} rechazadas`);renderAll()};
    rd.readAsText(f);
  });
  $('#manForm').addEventListener('submit',e=>{e.preventDefault();
    const dt=new Date($('#mFecha').value+'T00:00:00');
    const L=pushLine({oc:$('#mOc').value.trim(),pos:+$('#mPos').value,tipo:$('#mTipo').value,prov:+$('#mProv').value,mat:+$('#mMat').value,cant:+$('#mCant').value,off:Math.round((dt-HOY)/864e5),origen:'Manual',solped:$('#mSol').value.trim()});
    IMPORTS.push({ts:new Date(),orig:'Manual',det:'Carga manual por '+perfil(),n:1,ok:true});toast('Línea '+L.oc+'/'+L.pos+' agregada');renderAll()});
}
let seqOC=13100;
function pushLine(o){
  const M=MAT[o.mat];
  const L={id:o.oc+'-'+o.pos,oc:o.oc,pos:o.pos,tipo:o.tipo,prov:o.prov,mat:o.mat,cant:o.cant,off:o.off,estado:'recibida',precio:M.p,
    solped:o.solped||('1000'+String(49000+LINES.length)),compr:(LINES.find(l=>l.oc===o.oc)||{}).compr||COMPR[LINES.length%3],solic:SOLIC[LINES.length%4],centro:CENTRO[LINES.length%4],origen:o.origen,crit:'Normal',
    sol:{cant:o.cant,off:o.off,precio:M.p},diff:false,hist:[],cambio:null,sinRespH:0};
  while(LINES.some(l=>l.id===L.id)){L.pos+=10;L.id=L.oc+'-'+L.pos}
  ev(L,`Línea recibida (${o.origen}). SOLPED ${L.solped} asociada.`,{sim:o.sim});
  LINES.push(L);F.flash=L.id;return L;
}
function armConfirm(b,ask,run){if(!b)return;const lbl=b.textContent;let arm=null;
  b.addEventListener('click',()=>{if(!ask||arm){clearTimeout(arm);arm=null;run();return}
    b.textContent=ask;b.classList.add('arm');arm=setTimeout(()=>{arm=null;b.textContent=lbl;b.classList.remove('arm')},4000)})}
function dbReset(){
  if(SC.play){clearInterval(SC.play);SC.play=null}SC.Ls=null;SC.i=0;SC.waiting=false;closeDr();
  PROV.forEach(p=>p.conflicto=null);LINES=[];RETIROS=[];COMMS=[];RESOLVED=new Set();INFORMED=new Set();IMPORTS=[];AUDIT=[];INBOX=[];seqR=1;seqC=1;seqA=1;seqI=1;seqOC=13100;F.flash=null;MAT.length=BASE_MAT;
}
function dbSave(m){try{localStorage.setItem('ac_db',m)}catch(e){}}
function dbMode(){try{return localStorage.getItem('ac_db')}catch(e){return null}}
function addLines(orig,n,o){o=o||{};const oc='4500'+String(seqOC++).padStart(6,'0'),pv=(seqOC*3)%8,Ls=[];
  const PM=[[0,5],[1],[2,9],[3,10],[4,11],[7],[8],[6]],QT={0:[4,6,12],1:[600,1200,1800],2:[150,300,420],3:[800,1500,2500],4:[10,20,30],5:[12,24],6:[20,40],7:[400,1200],8:[300,800],9:[1,2],10:[1,2],11:[10,20]};
  for(let i=0;i<n;i++){const k=seqOC+i,mi=PM[pv][i%PM[pv].length],qs=QT[mi];Ls.push(pushLine({oc,pos:10*(i+1),tipo:'OC',prov:pv,mat:mi,cant:qs[k%qs.length],off:4+(k%9),origen:orig}))}
  if(o.dif){const L=Ls[0],t=seqOC%3;
    if(t===0)L.sol.cant=Math.round(L.cant*1.25)||L.cant+1;else if(t===1)L.sol.off=L.off-4;else L.sol.precio=+(L.precio*0.9).toFixed(2);L.diff=true}
  controlIngesta(Ls);return Ls}
function controlIngesta(Ls){
  const dif=Ls.filter(L=>L.diff&&diffs(L).length);
  Ls.forEach(L=>ev(L,dif.includes(L)?'Diferencia SOLPED / OC al ingresar: '+diffTxt(L).join('; ')+'. La gestión queda retenida hasta que el solicitante confirme.':'Cruce SOLPED / OC al ingresar: sin diferencias.',{quien:'agente',ag:'control',razon:'Comparación automática de la OC contra la SOLPED en cada ingesta.'}));
  dif.forEach(L=>{L.estado='retenida'});
  if(dif.length)validarDiferencias(dif);
  return dif;
}

function rAgentes(el){
  el.innerHTML=`<div class="cards">${CFG.agentes.map((a,i)=>{const s=agStats(a.id);return `<div class="card"><h3>${esc(a.n)}</h3><p>${esc(a.d)}</p>
    <div class="row"><span class="lbl">Modo</span><div class="seg" role="group" aria-label="Modo de ${esc(a.n)}"><button class="${a.modo==='auto'?'on':''}" data-mode="${i}" data-m="auto">Autónomo</button><button class="${a.modo==='aprob'?'on':''}" data-mode="${i}" data-m="aprob">Con aprobación</button><button class="${a.modo==='off'?'on':''}" data-mode="${i}" data-m="off">Apagado</button></div></div>
    <label class="umb"><span class="lbl">Certeza mínima para actuar solo</span><span class="umr"><input type="range" min="50" max="100" step="1" value="${a.umbral}" data-umb="${i}" aria-label="Certeza mínima de ${esc(a.n)}"><b id="umv-${i}">${a.umbral}%</b></span>
      <span class="sub">${a.modo==='auto'?`Con certeza ≥ ${a.umbral}% actúa solo; por debajo, pide revisión.`:a.modo==='aprob'?'Todas sus decisiones pasan por aprobación.':'Apagado: no actúa.'}</span></label>
    <div class="agst"><div><b>${num(s.n)}</b><span>decisiones</span></div><div><b>${s.n?Math.round(s.auto/s.n*100):0}%</b><span>automáticas</span></div><div><b>${num(s.rev)}</b><span>a revisión</span></div><div><b>${s.prom==null?'–':s.prom+'%'}</b><span>certeza prom.</span></div></div>
    <div class="row"><span class="lbl">Canales</span>${a.canales.map(c=>`<span class="pill p-ag">${c}</span>`).join('')}<button class="lk" data-agaud="${a.id}" style="margin-left:auto;font-family:inherit">Ver decisiones</button></div></div>`}).join('')}</div>
  <div class="blk"><div class="blk-h"><h3>Integraciones</h3><span class="s">Correo saliente, bandeja de entrada e interpretación</span></div>${intPanel()}
   <form class="fm2" id="mcfg" style="margin-top:12px">
    <label>Remitente<input id="mFrom" value="${esc(MCFG.from)}" placeholder="Activación de Compras <activacion@terabound.com>"></label>
    <label>Responder a (bandeja que se lee)<input id="mReply" type="email" value="${esc(MCFG.replyTo)}" placeholder="tu casilla de Gmail"></label>
    <label>Conector de envío<input id="mSrv" value="${esc(MCFG.send.server)}"></label>
    <label>Herramienta de envío<input id="mTool" value="${esc(MCFG.send.tool)}" placeholder="send-email"></label>
    <label>Revisión automática<select id="mAuto"><option value="1"${MCFG.auto?' selected':''}>Sí</option><option value="0"${MCFG.auto?'':' selected'}>No</option></select></label>
    <label>Cada (minutos)<input id="mPoll" type="number" min="1" value="${MCFG.poll}"></label>
    <label>Búsqueda en la bandeja<input id="mQuery" value="${esc(MCFG.query)}"></label>
    <div style="align-self:end"><button class="go pri" type="submit">Guardar</button></div>
   </form></div>
  <div class="blk"><div class="blk-h"><h3>Casillas de destino</h3><span class="s">A dónde sale cada mail. Por defecto todas van a ${esc(MCFG.defMail)}.</span><div class="r"><input id="defMail" type="email" value="${esc(MCFG.defMail)}" aria-label="Casilla por defecto" style="width:220px"><button class="go sm" id="allDef">Usar en todas</button></div></div>
   <div class="tw"><table><thead><tr><th>Interlocutor</th><th>Contacto</th><th>Rol</th><th>Mail</th></tr></thead><tbody>
    ${PROV.map((p,i)=>({p,i})).sort((a,b)=>a.p.nom.localeCompare(b.p.nom)).map(({p,i})=>p.contactos.map((c,j)=>`<tr><td>${j?'':`<b>${esc(p.nom)}</b>`}</td><td>${esc(c.n)}</td><td>${esc(c.rol)}</td><td><input type="email" class="mailin" data-pm="${i}:${j}" value="${esc(c.mail)}" aria-label="Mail de ${esc(c.n)}"></td></tr>`).join('')).join('')}
    ${SOLIC.map((s,i)=>`<tr><td>${i?'':'<b>Solicitantes</b>'}</td><td>${esc(s.n)}</td><td>${esc(s.a)}</td><td><input type="email" class="mailin" data-sm="${i}" value="${esc(s.mail)}" aria-label="Mail de ${esc(s.n)}"></td></tr>`).join('')}
    ${COMPR.map((n,i)=>`<tr><td>${i?'':'<b>Compradores</b>'}</td><td>${esc(n)}</td><td>Comprador</td><td><input type="email" class="mailin" data-cm="${esc(n)}" value="${esc(COMPR_MAIL[n])}" aria-label="Mail de ${esc(n)}"></td></tr>`).join('')}
    <tr><td><b>Jefe de Compras</b></td><td>${esc(JEFE.n)}</td><td>Escalamiento de decisiones</td><td><input type="email" class="mailin" data-jm="1" value="${esc(JEFE.mail)}" aria-label="Mail del jefe de Compras"></td></tr>
    <tr><td><b>Logística</b></td><td>${esc(LOGI.n)}</td><td>Operador</td><td><input type="email" class="mailin" data-lm="1" value="${esc(LOGI.mail)}" aria-label="Mail de logística"></td></tr>
   </tbody></table></div></div>
  <div class="blk"><div class="blk-h"><h3>Reglas de agrupación</h3></div>
   <div class="tw"><table><thead><tr><th>Comunicación</th><th>Cómo agrupa</th><th>Qué queda en cada línea</th></tr></thead><tbody>
    <tr><td>Consulta al solicitante</td><td>Un mail por solicitante con todas sus líneas con cambio de fecha, cantidad o material</td><td>El mail, la respuesta y su interpretación</td></tr>
    <tr><td>Aviso de diferencias SOLPED / OC</td><td>Un mail por solicitante con todas sus SOLPED con diferencias</td><td>El mail completo</td></tr>
    <tr><td>Escalamiento</td><td>Un mail por comprador con todas las líneas afectadas</td><td>El mail completo</td></tr>
    <tr><td>Llamado telefónico</td><td>Un llamado por proveedor que recorre todas sus líneas pendientes</td><td>Duración, resultado, transcripción y el resultado de esa línea</td></tr>
    <tr><td>Primer contacto y recordatorios</td><td>Un mail por proveedor y contacto con todas las líneas en el mismo estado</td><td>El mail, la respuesta del proveedor y la interpretación para esa posición</td></tr>
    <tr><td>Solicitud de retiro</td><td>Una solicitud por proveedor y fecha, por API y por mail al operador logístico</td><td>La solicitud y la confirmación de logística</td></tr>
   </tbody></table></div></div>
  <div class="blk"><div class="blk-h"><h3>Plazos de escalamiento por falta de respuesta</h3><span class="s">Horas desde el primer contacto · se acortan a la mitad si la entrega es en menos de 5 días</span></div>
   <div class="cfg">
    <label>Recordatorio por el mismo canal<input type="number" min="1" data-t="0" id="t0" value="${CFG.t[0]}"></label>
    <label>Canal alternativo y alerta<input type="number" min="1" data-t="1" id="t1" value="${CFG.t[1]}"></label>
    <label>Llamado telefónico<input type="number" min="1" data-t="2" id="t2" value="${CFG.t[2]}"></label>
    <label>Escalamiento al comprador<input type="number" min="1" data-t="3" id="t3" value="${CFG.t[3]}"></label>
   </div></div>
  <div class="blk"><div class="blk-h"><h3>Plazos de decisión sobre cambios</h3><span class="s">Horas desde que se pidió la decisión a Compras o al solicitante</span></div>
   <div class="cfg">
    <label>Recordatorio al que no respondió<input type="number" min="1" data-td="0" value="${CFG.td[0]}"></label>
    <label>Escalar al jefe de Compras<input type="number" min="1" data-td="1" value="${CFG.td[1]}"></label>
   </div></div>`;
  $('#inbNow').onclick=()=>checkInbox(true);
  $('#mcfg').onsubmit=e=>{e.preventDefault();MCFG.from=$('#mFrom').value.trim()||MCFG.from;MCFG.replyTo=$('#mReply').value.trim();MCFG.send.server=$('#mSrv').value.trim()||'Resend';MCFG.send.tool=$('#mTool').value.trim();
    MCFG.auto=$('#mAuto').value==='1';MCFG.poll=Math.max(1,+$('#mPoll').value||2);MCFG.query=$('#mQuery').value.trim()||MCFG.query;MCFG.lastErr=null;
    audit({actor:'humano',who:perfil(),accion:'Configuración de correo actualizada',resultado:'Registrada',razon:`Remitente ${MCFG.from} · respuestas a ${MCFG.replyTo||'(remitente)'} · revisión ${MCFG.auto?'cada '+MCFG.poll+' min':'manual'}`});
    schedulePoll();save();toast('Configuración guardada');rAgentes(el)};
  $('#allDef').onclick=()=>{const m=$('#defMail').value.trim();if(!/^\S+@\S+\.\S+$/.test(m)){toast('Mail inválido');return}MCFG.defMail=m;PROV.forEach(p=>p.contactos.forEach(c=>c.mail=m));SOLIC.forEach(s=>s.mail=m);COMPR.forEach(n=>COMPR_MAIL[n]=m);LOGI.mail=m;JEFE.mail=m;
    audit({actor:'humano',who:perfil(),accion:'Todas las casillas de destino pasan a '+m,resultado:'Registrada'});save();toast('Todas las casillas usan '+m);rAgentes(el)};
  el.querySelectorAll('.mailin').forEach(inp=>inp.onchange=()=>{const v=inp.value.trim();if(!/^\S+@\S+\.\S+$/.test(v)){toast('Mail inválido');return}
    if(inp.dataset.pm){const [i,j]=inp.dataset.pm.split(':').map(Number);PROV[i].contactos[j].mail=v}else if(inp.dataset.sm)SOLIC[+inp.dataset.sm].mail=v;else if(inp.dataset.cm)COMPR_MAIL[inp.dataset.cm]=v;else if(inp.dataset.jm)JEFE.mail=v;else LOGI.mail=v;
    audit({actor:'humano',who:perfil(),accion:'Casilla actualizada: '+v,resultado:'Registrada'});save();toast('Casilla actualizada')});
}
document.addEventListener('change',e=>{const t=e.target.closest('[data-td]');if(!t)return;CFG.td[+t.dataset.td]=Math.max(1,+t.value||1);audit({actor:'humano',who:perfil(),accion:'Plazos de decisión: '+CFG.td.join(' / ')+' h',resultado:'Registrada'});save();toast('Plazo actualizado');checkDecisiones()});
document.addEventListener('input',e=>{const r=e.target.closest('[data-umb]');if(!r)return;const v=$('#umv-'+r.dataset.umb);if(v)v.textContent=r.value+'%'});
document.addEventListener('change',e=>{const r=e.target.closest('[data-umb]');if(!r)return;const a=CFG.agentes[+r.dataset.umb],old=a.umbral;a.umbral=+r.value;
  audit({actor:'humano',who:perfil(),ag:null,accion:`${a.n}: certeza mínima ${old}% → ${a.umbral}%`,resultado:'Registrada'});save();toast(`${a.n}: actúa solo con certeza ≥ ${a.umbral}%`);rAgentes($('#v-agentes'))});
document.addEventListener('click',e=>{const b=e.target.closest('[data-agaud]');if(b){FA={q:'',ag:b.dataset.agaud,res:'',cert:''};go('auditoria');window.scrollTo({top:0})}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-mode]');if(!b)return;const a=CFG.agentes[+b.dataset.mode];const old=a.modo;a.modo=b.dataset.m;audit({actor:'humano',who:perfil(),accion:`${a.n}: modo ${old} → ${a.modo}`,resultado:'Registrada'});toast(a.n+': '+({auto:'autónomo',aprob:'con aprobación',off:'apagado'}[a.modo]));rAgentes($('#v-agentes'))});
document.addEventListener('change',e=>{const t=e.target.closest('[data-t]');if(!t)return;CFG.t[+t.dataset.t]=Math.max(1,+t.value||1);audit({actor:'humano',who:perfil(),accion:'Plazos de escalamiento: '+CFG.t.join(' / ')+' h',resultado:'Registrada'});toast('Plazo actualizado');renderTabs()});

/* ---------- ficha de línea ---------- */
let DR=null;
function histItem(e,L){
  if(!e.com)return `<li class="msg${e.nuevo?' new':''}"><span class="av ${e.quien}">${AVI[e.quien]}</span><div class="bub"><div class="h"><b>${e.quien==='humano'?esc(e.who||'Usuario'):ACTOR[e.quien]}</b><span>${esc(e.canal)}</span><span class="mono">${tsTxt(e)}</span><span class="pill p-mu">Evento</span></div><p>${esc(e.txt)}</p></div></li>`;
  const c=getC(e.com);if(!c)return '';
  const others=c.lineas.filter(id=>id!==L.id);
  const who=c.quien==='proveedor'||c.quien==='solicitante'?c.contacto.n:c.quien==='humano'?(c.autor||'Usuario'):ACTOR[c.quien];
  const to=c.dir==='out'?(c.con==='proveedor'?c.contacto.n:c.con==='logistica'?'Operador logístico':c.contacto.n+' ('+c.con+')'):'';
  return `<li class="msg${e.nuevo?' new':''}"><span class="av ${c.quien}">${AVI[c.quien]}</span><div class="bub">
   <div class="h"><b>${esc(who)}</b>${dirTag(c)}<span>${esc(c.canal)}${to?' → '+esc(to):''}</span><span class="mono">${tsTxt(c)}</span><button class="lk" data-com="${c.id}">${c.id}</button>${c.lineas.length>1?`<span class="grpb">Agrupada · ${c.lineas.length} líneas</span>`:''}</div>
   ${c.tipo==='llamada'?`<div class="callbox"><div class="r1"><span>Resultado <b>${esc(c.llamada.resultado)}</b></span><span>Duración <b class="mono">${esc(c.llamada.dur)}</b></span><span>Tel. <b class="mono">${esc(c.llamada.tel)}</b></span></div>${c.llamada.trans?`<details><summary>Transcripción / notas</summary><p style="white-space:pre-line">${esc(c.llamada.trans)}</p></details>`:''}</div>`
    :`${c.asunto?`<p><b>${esc(c.asunto)}</b></p>`:''}<p>${esc(c.txt)}</p>`}
   ${c.res[L.id]?`<div class="resl">Resultado para esta línea: <span>${esc(c.res[L.id])}</span>${(()=>{const x=c.inb&&INBOX.find(i=>i.id===c.inb),r=x&&x.res.find(y=>y.id===L.id);return r?' '+certBar(r.certeza)+' '+decPill(r.dec):''})()}</div>`:''}${c.mail&&c.mail.estado!=='historico'?`<div class="otherl">${mailPill(c)} <span class="mono">${esc(c.mail.to)}</span></div>`:''}
   ${others.length?`<div class="otherl">También incluye: ${others.map(id=>`<button class="lk" data-open="${id}">${id.replace('-','/')}</button>`).join(' ')}</div>`:''}
  </div></li>`;
}
function openLine(id){
  const L=getL(id);if(!L)return;DR=id;CMP=null;
  const Pv=P(L.prov),M=MAT[L.mat],ds=diffs(L),c=Pv.contactos[0];
  const otras=LINES.filter(l=>l.prov===L.prov&&l.id!==L.id&&ACTIVAS.includes(l.estado));
  const acts=[];
  if(L.estado==='retenida'){acts.push(['liberar','Intervención manual: liberar la línea','hu']);if(!L.valid||L.valid.estado!=='pendiente')acts.push(['revalidar','Volver a consultar al solicitante',''])}
  if(L.estado==='recibida')acts.push(['start',`Iniciar gestión${LINES.filter(l=>l.prov===L.prov&&l.estado==='recibida').length>1?' (agrupa '+LINES.filter(l=>l.prov===L.prov&&l.estado==='recibida').length+' líneas)':''}`,'pri']);
  if(ACTIVAS.includes(L.estado)){acts.push(['msg','Mensaje agrupado','']);acts.push(['call','Registrar llamado','hu'])}
  if(ESPERA.includes(L.estado))acts.push(['remind','Recordatorio agrupado','']);
  if(['gestion','sinresp'].includes(L.estado))acts.push(['esc','Escalar al comprador','dan']);
  if(L.estado==='cambio'){if(hasOps(L))L.cambio.opciones.forEach(o=>acts.push(['acc:'+o.k,'Intervención manual: aceptar opción '+o.k,'hu']));else acts.push(['acc','Intervención manual: aceptar','hu']);acts.push(['rej','Intervención manual: rechazar','dan']);
    if(L.cambio&&needSol(L)&&(!L.consulta||['rechazada','consulta'].includes(L.consulta.estado)||L.consulta.cerrada))acts.push(['solq',L.consulta?'Volver a consultar al solicitante':'Consultar al solicitante',''])}
  if(L.consulta||L.compDec)acts.push(['solv','Ver la decisión y sus mails',''])
  if(L.estado==='confirmada')acts.push(['ready','Consultar material listo','pri']);
  if(L.estado==='lista')acts.push(['pick','Coordinar retiro con logística','pri']);
  if(L.estado==='retiro')acts.push(['done','Confirmar retiro realizado','']);
  const hist=L.hist.slice().sort((a,b)=>b.ts-a.ts);
  const nCom=L.hist.filter(e=>e.com).length;
  $('#drawerHost').innerHTML=`<div class="scrim" data-close></div>
  <div class="drawer" role="dialog" aria-modal="true" aria-labelledby="drt">
   <div class="dr-h"><div><div class="sub">${L.tipo} · SOLPED ${L.solped}</div><h2 id="drt" class="mono">${L.oc} / ${L.pos}</h2></div>${pill(L.estado)}${L.crit==='Alta'?'<span class="pill p-er">Criticidad alta</span>':''}<button class="x" data-close aria-label="Cerrar">✕</button></div>
   <div class="dr-b">
    ${L.estado==='cambio'&&L.cambio?`<div class="alertbox er"><div><b>El proveedor propone un cambio en ${esc(L.cambio.campo)}</b><br>${esc(L.cambio.de)} → <b>${esc(L.cambio.a)}</b>. El agente no lo acepta por su cuenta: pidió la decisión por mail.</div>
      ${L.cambio.tipo==='material'?(()=>{const N=MAT[L.cambio.mat],hom=(ALT[L.mat]||[]).includes(L.cambio.mat);return `<div class="tw"><table class="diff"><thead><tr><th></th><th>Pedido (OC)</th><th>Propuesto</th></tr></thead><tbody>
        <tr><td><b>Código</b></td><td class="mono">${M.c}</td><td class="mono">${esc(N.c)}</td></tr><tr><td><b>Descripción</b></td><td>${esc(M.d)}</td><td>${esc(N.d)}</td></tr>
        <tr><td><b>Precio unitario</b></td><td class="mono">${usd(L.precio)}</td><td class="mono">${usd(N.p)} <span class="sub">(${((N.p-L.precio)/L.precio*100>0?'+':'')}${((N.p-L.precio)/L.precio*100).toFixed(1)} %)</span></td></tr>
        <tr><td><b>Homologación</b></td><td colspan="2">${hom?'<span class="pill p-ok">Alternativo homologado en el maestro</span>':'<span class="pill p-wn">No homologado · requiere validación técnica</span>'}</td></tr></tbody></table></div>`})():''}
      <div class="decg"><div><span class="lbl">Compras · ${esc(L.compr)}</span> ${decPillO(L.compDec)}${L.compDec&&L.compDec.comentario?`<div class="sub">«${esc(L.compDec.comentario.slice(0,140))}»</div>`:''}</div>
        <div><span class="lbl">Solicitante · ${esc(L.solic.n)}</span> ${needSol(L)?decPillO(L.consulta):'<span class="pill p-mu">No aplica (cambio comercial)</span>'}${L.consulta&&L.consulta.comentario?`<div class="sub">«${esc(L.consulta.comentario.slice(0,140))}»</div>`:''}</div>
        <div class="sub">Regla: se acepta solo si ${needSol(L)?'aprueban los dos':'aprueba Compras'}; un rechazo prevalece. Todo se resuelve por mail.${L.pregunta?` Hay una pregunta abierta al proveedor (${L.pregunta.com}).`:''}</div></div></div>`:''}
    ${L.estado==='retenida'?`<div class="alertbox wn"><div><b>Gestión retenida: lo comprado difiere de la SOLPED.</b> ${esc(diffTxt(L).join('; '))}.<br>Solicitante ${esc(L.solic.n)}: ${L.valid?({pendiente:'se le pidió por mail que confirme si se avanza',rechazada:'no acepta lo comprado; se avisó a Compras',consulta:'consultó; se reenvió a Compras',aprobada:'confirmó'})[L.valid.estado]:'sin consultar'}${L.valid&&L.valid.comentario?` · «${esc(L.valid.comentario.slice(0,160))}»`:''}. No se contacta al proveedor hasta que confirme.</div></div>`:''}
    ${L.estado==='caida'?`<div class="alertbox er"><div><b>${esc(Pv.nom)} no va a entregar esta línea.</b>${L.caida&&L.caida.motivo?` «${esc(L.caida.motivo.slice(0,220))}»`:''}<br>La línea quedó caída y el proveedor marcado como conflictivo. Se avisó por mail a Compras (${esc(L.compr)}) y al solicitante (${esc(L.solic.n)}) para reasignar la compra.</div></div>`:''}
    ${['sinresp','escalada'].includes(L.estado)?`<div class="alertbox wn"><div><b>Sin respuesta hace ${L.sinRespH} h.</b> ${L.estado==='escalada'?'Escalado al comprador. Proveedor marcado como conflictivo.':'Próximo paso: '+(L.sinRespH>=CFG.t[2]?'escalamiento al comprador':'llamado telefónico')+'.'}</div></div>`:''}
    ${otras.length?`<div class="alertbox wn" style="background:var(--accC)"><div><b>${esc(Pv.nom)} tiene ${otras.length} línea(s) más pendientes.</b> Los mensajes y llamados de esta ficha las incluyen para contactar al proveedor una sola vez. <button class="lk" data-gopv="${L.prov}" style="font-family:inherit">Ver gestión por proveedor</button></div></div>`:''}
    <div class="facts">
     <div><span>Proveedor</span><b>${esc(Pv.nom)}</b></div>
     <div><span>Contacto</span><b>${esc(c.n)}</b><span class="sub mono" style="text-transform:none;letter-spacing:0;font-weight:400">${esc(c.tel)}</span></div>
     <div><span>Fecha de entrega</span><b class="mono">${fdl(dOff(L.off))}</b></div>
     <div><span>Material</span><b>${esc(M.d)}</b><span class="sub mono" style="text-transform:none;letter-spacing:0;font-weight:400">${M.c}</span></div>
     <div><span>Cantidad</span><b class="mono">${num(L.cant)} ${M.um}</b></div>
     <div><span>Precio unitario</span><b class="mono">${usd(L.precio)}</b></div>
     <div><span>Lugar de retiro</span><b>${esc(Pv.dir)}</b></div>
     <div><span>Destino</span><b>${esc(L.centro)}</b></div>
     <div><span>Comprador / Solicitante</span><b>${esc(L.compr)} · ${esc(L.solic.n)}</b></div>
    </div>
    <div class="blk"><div class="blk-h"><h3>SOLPED vs OC</h3>${ds.length?(INFORMED.has(L.id)?'<span class="pill p-ok">Usuario informado</span>':`<button class="go sm pri" data-inform="${L.id}">Informar al usuario</button>`):'<span class="pill p-ok">Sin diferencias</span>'}</div>
     <div class="tw"><table class="diff"><thead><tr><th>Campo</th><th>SOLPED</th><th>OC</th><th>Diferencia</th></tr></thead><tbody>
      ${[['Cantidad',`${num(L.sol.cant)} ${M.um}`,`${num(L.cant)} ${M.um}`],['Fecha de entrega',fdl(dOff(L.sol.off)),fdl(dOff(L.off))],['Precio unitario',usd(L.sol.precio),usd(L.precio)],['Material',MAT[L.matPrev!=null?L.matPrev:L.mat].c,M.c]].map(r=>{const d=ds.find(x=>x.campo===r[0]);return `<tr><td><b>${r[0]}</b></td><td class="mono">${esc(r[1])}</td><td class="mono">${esc(r[2])}</td><td class="${d?'d mono':'sub'}">${d?esc(d.dif):'igual'}</td></tr>`}).join('')}
     </tbody></table></div></div>
    ${acts.length?`<div><div class="lbl" style="margin-bottom:6px">Acciones · perfil ${esc(perfil())}</div><div class="acts">${acts.map(a=>`<button class="go ${a[2]}" data-act="${a[0]}">${a[1]}</button>`).join('')}</div></div>`:''}
    ${L.estado!=='recibida'&&L.estado!=='cerrada'?`<div class="blk"><div class="blk-h"><h3>Registrar una respuesta recibida</h3><span class="s">Por teléfono, WhatsApp o un mail que no entró por la bandeja: el agente la interpreta igual que un mail</span></div>
      <div class="fm2"><label>Quién responde<select id="rWho">${[['proveedor',P(L.prov).nom],['comprador','Compras · '+L.compr],['usuario','Solicitante · '+L.solic.n],['logistica','Operador logístico']].filter(([k])=>COMMS.some(c=>c.con===k&&c.dir==='out'&&c.lineas.includes(L.id))).map(([k,n])=>`<option value="${k}">${esc(n)}</option>`).join('')}</select></label></div>
      <textarea id="rTxt" style="min-height:90px;margin-top:8px" placeholder="Pegá el texto. Ej.: Por la ${L.oc}/${L.pos} no tenemos el ${esc(MAT[L.mat].d)}; podemos mandar el ${esc(MAT[(ALT[L.mat]||[L.mat])[0]].d)} para el ${fd(dOff(L.off))}."></textarea>
      <div class="acts" style="margin-top:8px"><button class="go pri" data-act="interp">Interpretar y registrar</button></div></div>`:''}
    ${(()=>{const ds=AUDIT.filter(a=>a.lineas.includes(L.id)&&(a.certeza!=null||a.actor==='humano')).sort((a,b)=>b.ts-a.ts).slice(0,6);return ds.length?`<div class="blk"><div class="blk-h"><h3>Decisiones sobre esta línea</h3><span class="s">Agentes y personas · más reciente primero</span><div class="r"><button class="go sm" data-audl="${L.id}">Ver trazabilidad completa</button></div></div>
      <div class="tw"><table><thead><tr><th>Fecha</th><th>Quién</th><th>Acción</th><th>Certeza</th><th>Resultado</th></tr></thead><tbody>${ds.map(a=>`<tr><td class="code">${a.sim?esc(a.sim):fdt(a.ts)}</td><td>${a.actor==='agente'?esc(agN(a.ag)):esc(a.who||ACTOR[a.actor]||a.actor)}</td><td>${esc(a.accion)}${a.razon?`<div class="sub">${esc(a.razon)}</div>`:''}</td><td>${certBar(a.certeza,a.umbral)}</td><td class="sub">${esc(a.resultado)}</td></tr>`).join('')}</tbody></table></div></div>`:''})()}
    <div><div class="lbl" style="margin-bottom:8px">Trazabilidad · ${nCom} comunicaciones y ${L.hist.length-nCom} eventos · más reciente primero</div>
     <ol class="tl">${hist.map(e=>histItem(e,L)).join('')}</ol></div>
   </div></div>`;
  L.hist.forEach(e=>e.nuevo=false);
  const x=$('.drawer .x');if(x)x.focus({preventScroll:true});
}
function closeDr(){DR=null;CMP=null;$('#drawerHost').innerHTML=''}
document.addEventListener('click',e=>{
  const t=e.target.closest('[data-v]');if(t&&!e.target.closest('[data-kf]')){go(t.dataset.v);window.scrollTo({top:0});return}
  const cm=e.target.closest('[data-com]');if(cm){openComm(cm.dataset.com);return}
  const o=e.target.closest('[data-open]');if(o){openLine(o.dataset.open);return}
  if(e.target.closest('[data-close]')){closeDr();return}
  const k=e.target.closest('[data-kf]');if(k){const v=k.dataset.kf;F={q:'',est:'',prov:'',p5:false};if(v==='tramite')F.est='__tramite';if(v==='p5')F.p5=true;if(v==='cambio')F.est='cambio';go('lineas');return}
  const b=e.target.closest('[data-est]');if(b){F={q:'',est:b.dataset.est,prov:'',p5:false};go('lineas');return}
  const gp=e.target.closest('[data-gopv]');if(gp&&DR){closeDr()}
});
document.addEventListener('click',e=>{const b=e.target.closest('[data-audl]');if(b){FA={q:b.dataset.audl,ag:'',res:'',cert:''};closeDr();go('auditoria');window.scrollTo({top:0})}});
document.addEventListener('keydown',e=>{if(e.key==='Escape')sbOpen(false);if(e.key==='Escape'&&(DR||CMP||$('#drawerHost').innerHTML))closeDr()});
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-act]');if(!b||!DR)return;
  const L=getL(DR),ip=L.prov,Pv=P(ip),c=Pv.contactos[0],M=MAT[L.mat];
  const pend=LINES.filter(l=>l.prov===ip&&ACTIVAS.includes(l.estado));
  if(b.dataset.act.startsWith('acc:')){aceptarCambio(L,{quien:'humano',opcion:b.dataset.act.slice(4)});toast('Opción '+b.dataset.act.slice(4)+' aceptada: se avisó por mail a todas las partes');renderAll();openLine(L.id);return}
  switch(b.dataset.act){
   case 'liberar':L.estado='recibida';if(L.valid)L.valid.cerrada=true;ev(L,`${perfil()} libera la línea retenida por diferencia SOLPED / OC.`,{quien:'humano',who:perfil()});toast('Línea liberada: ya se puede gestionar');break;
   case 'revalidar':validarDiferencias([L]);toast('Consulta enviada a '+L.solic.n);break;
   case 'start':{const rc=LINES.filter(l=>l.prov===ip&&l.estado==='recibida');const cm=sendContact(rc);toast(rc.length>1?`${cm.id}: el agente agrupó ${rc.length} líneas en un solo mensaje`:`${cm.id}: el agente contactó a ${c.n}`);break}
   case 'msg':openComposer(ip,pend.map(l=>l.id),'msg',L.id);return;
   case 'call':openComposer(ip,pend.map(l=>l.id),'call',L.id);return;
   case 'remind':{const es=LINES.filter(l=>l.prov===ip&&ESPERA.includes(l.estado));const cm=comm({quien:'agente',dir:'out',con:'proveedor',prov:ip,contacto:c,canal:Pv.canal,asunto:'Recordatorio',txt:msgRecord(es),lineas:es});toast(`${cm.id}: recordatorio para ${es.length} línea(s)`);break}
   case 'interp':{const who=$('#rWho')&&$('#rWho').value,txt=($('#rTxt')&&$('#rTxt').value||'').trim();if(!who||!txt){toast(who?'Pegá el texto de la respuesta':'Todavía no hay un mensaje enviado al que esta respuesta corresponda');return}
     const base=COMMS.filter(x=>x.con===who&&x.dir==='out'&&x.lineas.includes(L.id)).sort((a,b)=>b.ts-a.ts)[0];b.disabled=true;b.textContent='Interpretando…';
     processIncoming({text:txt,origen:'Carga manual · '+perfil(),canal:who==='proveedor'?'Teléfono / otro':'Mail',from:''},base).then(inb=>{if(inb){const r=inb.res.find(x=>x.id===L.id);toast(r?`${r.label} · certeza ${r.certeza}% · ${r.dec==='auto'?'aplicada':'a revisión'}`:'Respuesta registrada')}renderAll();openLine(L.id)});return}
   case 'solq':consultarSolicitante([L],{quien:'humano',autor:perfil()});toast('Consulta enviada a '+L.solic.n);break;
   case 'solv':SOLSEL=L.id;closeDr();go('solicitantes');window.scrollTo({top:0});return;
   case 'esc':L.estado='escalada';L.sinRespH=L.sinRespH||CFG.t[3];comm({quien:'humano',autor:perfil(),dir:'out',con:'comprador',prov:ip,contacto:{n:L.compr},canal:'Mail interno',asunto:'Escalamiento manual',txt:`Escalo la ${L.oc}/${L.pos} de ${Pv.nom}: no logramos confirmación.`,lineas:[L]});toast('Escalado al comprador');break;
   case 'acc':aceptarCambio(L,{quien:'humano'});toast('Cambio aceptado: se avisó por mail a todas las partes');break;
   case 'rej':rechazarCambio(L,{quien:'humano',por:'manual'});toast('Cambio rechazado: se avisó por mail a todas las partes');break;
   case 'ready':{const cf=LINES.filter(l=>l.prov===ip&&l.estado==='confirmada');const cm=comm({quien:'agente',ag:'seguimiento',dir:'out',con:'proveedor',prov:ip,contacto:c,canal:'Mail',asunto:`Consulta de material listo para retiro · ${cf.length} ${cf.length>1?'posiciones':'posición'}`,txt:msgListo(cf),lineas:cf});cf.forEach(l=>ev(l,`Consulta de material listo enviada (${cm.id}). Se espera la respuesta del proveedor.`,{quien:'agente',ag:'seguimiento',noAudit:true}));toast(`${cm.id}: consulta enviada a ${c.n} por ${cf.length} línea(s)`);break}
   case 'pick':{const ls=LINES.filter(l=>l.prov===ip&&l.estado==='lista');const rs=pedirRetiro(ls);toast(`Retiro ${rs[0].id} solicitado con ${ls.length} línea(s)`);break}
   case 'done':{const r=RETIROS.find(x=>x.id===L.retiro);const ls=r?r.lineas.map(getL).filter(Boolean):[L];if(r)r.estado='Realizado';ls.forEach(l=>l.estado='cerrada');comm({quien:'logistica',dir:'in',con:'logistica',prov:ip,contacto:{n:'Operador logístico'},canal:'API logística',txt:`Retiro ${L.retiro||''} realizado.`,lineas:ls});toast('Retiro realizado');break}
  }
  renderAll();openLine(L.id);
});

/* ---------- escenarios ---------- */
const SC={on:false,k:null,Ls:null,i:0,play:null,waiting:false};
function scDefs(){
  const t=CFG.t;
  const sm=s=>({sim:s});
  return {
   conf:{n:'Proveedor confirma',d:'Dos posiciones del mismo proveedor: un solo mensaje, una respuesta, un retiro.',tpl:{prov:1,items:[[1,1200],[1,400]],off:6},steps:[
    {tm:'00:00',a:'sistema',t:'Ingreso de 2 líneas',d:'La OC llega por API con dos posiciones del mismo proveedor.',run:Ls=>{}},
    {tm:'00:02',a:'agente',t:'Primer contacto agrupado',d:'Un solo mail con las dos posiciones. Queda en el historial de ambas.',run:Ls=>sendContact(Ls,sm('T+00:02'))},
    {tm:'03:10',a:'proveedor',t:'Respuesta del proveedor',d:'Confirma las dos en el mismo mensaje. El agente registra el resultado por línea.',run:Ls=>{comm({quien:'proveedor',dir:'in',con:'proveedor',prov:Ls[0].prov,contacto:P(Ls[0].prov).contactos[0],canal:'Mail',txt:msgConfirm(Ls),lineas:Ls,res:resMap(Ls,L=>'Confirma '+fd(dOff(L.off))),sim:'T+03:10'});Ls.forEach(L=>{L.estado='confirmada';ev(L,'Confirmación registrada.',{quien:'agente',sim:'T+03:11'})})}},
    {tm:'D-2',a:'agente',t:'Verificación de material',d:'Una consulta para las dos posiciones.',run:Ls=>{comm({quien:'agente',dir:'out',con:'proveedor',prov:Ls[0].prov,contacto:P(Ls[0].prov).contactos[0],canal:'Mail',txt:msgListo(Ls),lineas:Ls,sim:'D-2 09:00'});comm({quien:'proveedor',dir:'in',con:'proveedor',prov:Ls[0].prov,contacto:P(Ls[0].prov).contactos[0],canal:'Mail',txt:'Sí, todo listo en depósito.',lineas:Ls,res:resMap(Ls,()=>'Material listo'),sim:'D-2 10:42'});Ls.forEach(L=>L.estado='lista')}},
    {tm:'D-2',a:'agente',t:'Solicitud de retiro',d:'Una sola solicitud al operador logístico con ambas posiciones.',run:Ls=>pedirRetiro(Ls,sm('D-2 10:43'))},
    {tm:'D-1',a:'logistica',t:'Logística confirma',d:'La gestión con el proveedor termina acá.',run:Ls=>{const r=RETIROS.find(x=>x.id===Ls[0].retiro);if(r)confRetiro(r,sm('D-1 16:05'))}}
   ]},
   cambio:{n:'Respuesta mixta',d:'El proveedor confirma una posición y propone otra fecha para la otra.',tpl:{prov:2,items:[[9,2],[2,300]],off:10},steps:[
    {tm:'00:00',a:'sistema',t:'Ingreso de 2 líneas',d:'Bomba PCP y varillas en la misma OC.',run:Ls=>{}},
    {tm:'00:02',a:'agente',t:'Primer contacto agrupado',d:'Un mail con las dos posiciones.',run:Ls=>sendContact(Ls,sm('T+00:02'))},
    {tm:'05:40',a:'proveedor',t:'Respuesta con un cambio',d:'Confirma las varillas. La bomba se atrasa 8 días.',run:Ls=>{const [a,b]=Ls;comm({quien:'proveedor',dir:'in',con:'proveedor',prov:a.prov,contacto:P(a.prov).contactos[0],canal:'Mail',txt:`• ${b.oc}/${b.pos}: confirmado para el ${fd(dOff(b.off))}.\n• ${a.oc}/${a.pos}: no llegamos, podemos entregar el ${fd(dOff(a.off+8))} por demora del motor.`,lineas:Ls,res:{[b.id]:'Confirma '+fd(dOff(b.off)),[a.id]:'Propone fecha '+fd(dOff(a.off+8))},sim:'T+05:40'})}},
    {tm:'05:41',a:'agente',t:'Registra por línea y escala',d:'Una línea queda confirmada. La otra pasa a Cambio de condiciones y se escala al comprador.',run:Ls=>{const [a,b]=Ls;b.estado='confirmada';ev(b,'Confirmación registrada.',{quien:'agente',sim:'T+05:41'});a.estado='cambio';a.cambio={tipo:'fecha',campo:'Fecha de entrega',de:fdl(dOff(a.off)),a:fdl(dOff(a.off+8)),dias:8};escalarCambios([a],sm('T+05:41'));consultarSolicitante([a],sm('T+05:41'))}},
    {tm:'—',a:'humano',t:'Decisión del comprador',d:'El comprador decide sobre la línea con cambio.',human:[
      {l:'Aceptar nueva fecha',c:'hu',run:Ls=>{const a=Ls[0];ev(a,'Comprador acepta la nueva fecha '+a.cambio.a+'.',{quien:'humano',who:'Comprador',sim:'T+07:15'});a.off+=8;a.cambio=null;a.estado='confirmada';if(a.consulta)a.consulta.cerrada=true;if(a.compDec)a.compDec.cerrada=true;comm({quien:'agente',dir:'out',con:'proveedor',prov:a.prov,contacto:P(a.prov).contactos[0],canal:'Mail',txt:`Por la ${a.oc}/${a.pos}: aceptamos el ${fd(dOff(a.off))}.`,lineas:[a],sim:'T+07:16'});a.diff=true;informar([a],sm('T+07:16'))}},
      {l:'Rechazar y renegociar',c:'dan',run:Ls=>{const a=Ls[0];ev(a,'Comprador rechaza el cambio.',{quien:'humano',who:'Comprador',sim:'T+07:15'});comm({quien:'agente',dir:'out',con:'proveedor',prov:a.prov,contacto:P(a.prov).contactos[0],canal:'Mail',txt:`Por la ${a.oc}/${a.pos}: necesitamos mantener el ${fd(dOff(a.off))}. ¿Pueden adelantar con otro motor en stock?`,lineas:[a],sim:'T+07:16'});a.cambio=null;a.estado='gestion';if(a.consulta)a.consulta.cerrada=true;if(a.compDec)a.compDec.cerrada=true}}
    ]},
    {tm:'07:16',a:'agente',t:'Cierre del desvío',d:'Se comunica la decisión al proveedor y, si cambió la fecha, se avisa al usuario solicitante.',run:Ls=>{}}
   ]},
   sin:{n:'Proveedor no responde',d:`Recordatorio a las ${t[0]} h, WhatsApp a las ${t[1]} h, un llamado por todas las líneas a las ${t[2]} h y escalamiento a las ${t[3]} h.`,tpl:{prov:7,items:[[6,40],[6,12],[6,8]],off:12},steps:[
    {tm:'00:00',a:'sistema',t:'Ingreso de 3 líneas',d:'Tres posiciones del mismo proveedor llegan por interfaz.',run:Ls=>{}},
    {tm:'00:02',a:'agente',t:'Primer contacto agrupado',d:'Un mail por las tres posiciones.',run:Ls=>sendContact(Ls,sm('T+00:02'))},
    {tm:`+${t[0]} h`,a:'agente',t:'Recordatorio agrupado',d:'Mismo canal. Sin respuesta.',run:Ls=>{Ls.forEach(L=>L.sinRespH=t[0]);comm({quien:'agente',dir:'out',con:'proveedor',prov:Ls[0].prov,contacto:P(Ls[0].prov).contactos[0],canal:'Mail',asunto:'Recordatorio',txt:msgRecord(Ls),lineas:Ls,sim:`T+${t[0]}h`})}},
    {tm:`+${t[1]} h`,a:'agente',t:'WhatsApp y alerta',d:'Canal alternativo. Las líneas pasan a Sin respuesta.',run:Ls=>{Ls.forEach(L=>{L.estado='sinresp';L.sinRespH=t[1]});const c=P(Ls[0].prov).contactos[0];comm({quien:'agente',dir:'out',con:'proveedor',prov:Ls[0].prov,contacto:c,canal:'WhatsApp',txt:`${first(c.n)}, ¿podés confirmarnos estas ${Ls.length} posiciones?\n${Ls.map(lineShort).join('\n')}`,lineas:Ls,sim:`T+${t[1]}h`})}},
    {tm:`+${t[2]} h`,a:'agente',t:'Un llamado por las tres líneas',d:'El agente de voz llama al principal y al alternativo. Cada llamado queda cargado en las tres líneas.',run:Ls=>{Ls.forEach(L=>L.sinRespH=t[2]);P(Ls[0].prov).contactos.forEach((cc,k)=>callComm(Ls,{contacto:cc,resultado:k===0?'Mensaje de voz':'No atiende',dur:k===0?'00:41':'00:28',res:resMap(Ls,()=>'Sin contacto'),sim:`T+${t[2]}h`,trans:k===0?`Mensaje de voz: "Hola ${first(cc.n)}, te llamamos por ${Ls.length} posiciones de la OC ${Ls[0].oc}. Necesitamos confirmación."`:''}))}},
    {tm:`+${t[3]} h`,a:'agente',t:'Escalamiento al comprador',d:'Un solo mail al comprador con las tres líneas. Proveedor conflictivo.',run:Ls=>{Ls.forEach(L=>{L.sinRespH=t[3];L.estado='escalada'});comm({quien:'agente',dir:'out',con:'comprador',prov:Ls[0].prov,contacto:{n:Ls[0].compr},canal:'Mail interno',asunto:'Escalamiento por falta de respuesta',txt:`${P(Ls[0].prov).nom} no responde hace ${t[3]} h por:\n${Ls.map(lineTxt).join('\n')}`,lineas:Ls,sim:`T+${t[3]}h`})}}
   ]}
  };
}
function scOpen(){if(SC.Ls&&window.innerWidth>1100)openLine(SC.Ls[0].id)}
function scStart(k){
  scReset();
  const D=scDefs()[k];SC.k=k;
  const tp=D.tpl,oc='4500'+String(seqOC++).padStart(6,'0');
  SC.Ls=tp.items.map(([m,q],j)=>{const L=pushLine({oc,pos:10*(j+1),tipo:'OC',prov:tp.prov,mat:m,cant:q,off:tp.off,origen:k==='sin'?'Interfaz':'API',sim:'T+00:00'});L.scn=true;L.crit='Alta';L.compr=COMPR[0];return L});
  SC.i=1;renderAll();scOpen();
}
function scReset(){
  if(SC.play){clearInterval(SC.play);SC.play=null}
  if(SC.Ls){const ids=new Set(SC.Ls.map(l=>l.id));const oc=SC.Ls[0].oc;LINES=LINES.filter(l=>l.oc!==oc);COMMS=COMMS.filter(c=>!c.lineas.some(id=>ids.has(id)));RETIROS=RETIROS.filter(r=>!r.lineas.some(id=>ids.has(id)));closeDr()}
  SC.Ls=null;SC.i=0;SC.waiting=false;
}
function scStep(){
  const D=scDefs()[SC.k];if(!D||!SC.Ls)return;
  const s=D.steps[SC.i];if(!s){if(SC.play){clearInterval(SC.play);SC.play=null}return}
  if(s.human){SC.waiting=true;if(SC.play){clearInterval(SC.play);SC.play=null}renderAll();return}
  s.run(SC.Ls);SC.i++;renderAll();scOpen();
  if(SC.i>=D.steps.length&&SC.play){clearInterval(SC.play);SC.play=null;renderAll()}
}
function rSide(){
  const defs=scDefs(),D=SC.k?defs[SC.k]:null,side=$('#side');
  side.innerHTML=`<div class="scn-h"><h2>Escenarios de agentes</h2><p>Reproducí cómo trabajan los agentes sobre líneas nuevas del mismo proveedor. Cada paso queda en Comunicaciones y en el historial de cada línea.</p></div>
   <div class="scn-pick">${Object.entries(defs).map(([k,d])=>`<button data-scn="${k}" class="${SC.k===k?'on':''}"><b>${d.n}</b><span>${esc(d.d)}</span></button>`).join('')}</div>
   ${D&&SC.Ls?`<div class="scn-c"><button class="go pri" id="scNext"${SC.i>=D.steps.length||SC.waiting?' disabled':''}>Siguiente paso</button><button class="go" id="scPlay"${SC.i>=D.steps.length||SC.waiting?' disabled':''}>${SC.play?'Pausar':'Reproducir'}</button><button class="go" id="scRst">Reiniciar</button>
     <span style="margin-left:auto;display:flex;gap:6px">${SC.Ls.map(L=>`<button class="lk" data-open="${L.id}">/${L.pos}</button>`).join('')}</span></div>
   <ol class="steps">${D.steps.map((s,j)=>`<li class="st ${j<SC.i?'done':j===SC.i?'cur':'pend'}"><span class="tm">${esc(s.tm)}</span><div class="bd"><b>${esc(s.t)}</b><p>${esc(s.d)}</p>
     <div class="meta">${actorPill(s.a)}${j===SC.i&&s.human&&SC.waiting?s.human.map((o,q)=>`<button class="go sm ${o.c}" data-hopt="${q}">${o.l}</button>`).join(''):''}</div></div></li>`).join('')}</ol>
   ${SC.i>=D.steps.length?'<div class="scn-h" style="border-top:1px solid var(--line);border-bottom:0"><p><b>Escenario terminado.</b> Revisá la pestaña Comunicaciones o probá otro.</p></div>':''}`:'<div class="scn-h" style="border-bottom:0"><p class="sub">Elegí un escenario para empezar.</p></div>'}`;
  const nx=$('#scNext'),pl=$('#scPlay'),rs=$('#scRst');
  const tick2=()=>{if(SC.i<D.steps.length&&D.steps[SC.i].human){SC.waiting=true;if(SC.play){clearInterval(SC.play);SC.play=null}renderAll();return}scStep()};
  if(nx)nx.onclick=tick2;
  if(pl)pl.onclick=()=>{if(SC.play){clearInterval(SC.play);SC.play=null;renderAll()}else{SC.play=setInterval(tick2,1700);renderAll()}};
  if(rs)rs.onclick=()=>scStart(SC.k);
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-scn]');if(b){scStart(b.dataset.scn);return}
  const h=e.target.closest('[data-hopt]');if(h){const D=scDefs()[SC.k];D.steps[SC.i].human[+h.dataset.hopt].run(SC.Ls);SC.waiting=false;SC.i++;renderAll();scOpen()}
});
function applyScn(){const b=$('#scnbtn');if(!b)return;b.hidden=!CFG.showScn;if(!CFG.showScn&&SC.on){SC.on=false;$('#side').hidden=true;$('#grid').classList.remove('side-on');b.setAttribute('aria-pressed',false);b.textContent='Escenarios de agentes ▸'}}
$('#scnbtn').addEventListener('click',()=>{SC.on=!SC.on;$('#side').hidden=!SC.on;$('#grid').classList.toggle('side-on',SC.on);$('#scnbtn').setAttribute('aria-pressed',SC.on);$('#scnbtn').textContent=SC.on?'Escenarios de agentes ◂':'Escenarios de agentes ▸';if(SC.on)rSide()});

/* ---------- integraciones: correo saliente, bandeja de entrada, Claude ---------- */
const MCFG={from:'Activación de Compras <activacion@terabound.com>',replyTo:'',defMail:'admin@terabound.com',
  send:{server:'Resend',tool:''},inb:{server:'Gmail',search:'',get:''},auto:true,poll:2,query:'subject:COM newer_than:3d',lastCheck:null,lastErr:null};
const INT={cfg:{},ready:false,mcp:null,sample:null,servers:[],schemas:{},st:{send:'verificando',inb:'verificando',ia:'verificando'},busy:false,timer:null};
const SEEN=new Set(),THC={};
const CAND={send:['send-email','send_email','sendEmail'],search:['search_threads','search_messages','list_messages','list_threads','search_gmail_messages','search_emails'],get:['get_message','get_thread','read_message','read_thread','read_gmail_message','read_gmail_thread']};
const BADT=new Set();
const notFound=e=>e&&(['not_in_manifest','bad_request'].includes(e.code)||(e.code==='tool_error'&&/(unknown|not found|no such|invalid) tool|tool .*not (found|exist)/i.test(String(e.message||''))));
async function callAny(server,kind,cur,input,opts){
  const list=[cur,...CAND[kind]].filter((x,i,a)=>x&&a.indexOf(x)===i&&!BADT.has(server+'|'+x));
  let last=null;
  for(const tool of list){
    try{const inp=typeof input==='function'?await input(tool):input;const r=await INT.mcp.callTool(server,tool,inp,opts);return {r,tool}}
    catch(e){last=e;if(notFound(e)){BADT.add(server+'|'+tool);continue}throw e}
  }
  throw last||{code:'server_not_connected',message:'Sin herramienta disponible'};
}
const ERRTXT={needs_reauth:'Hay que reconectar el conector en claude.ai (Configuración › Conectores).',server_not_connected:'El conector no está conectado en tu cuenta de claude.ai.',
  not_in_manifest:'La página no tiene permiso para usar esta herramienta del conector.',approval_required:'Falta tu aprobación para usar el conector. Volvé a intentar y aceptá el permiso.',
  blocked_by_policy:'La política de la organización bloquea esta herramienta.',server_unavailable:'El servicio no respondió. Probá de nuevo en un momento.',
  selection_required:'Tenés más de un conector con ese nombre: elegí cuál usar en claude.ai.',tool_error:'El servicio rechazó el pedido.',not_granted:'Esta vista no tiene acceso a los conectores.'};
const errTxt=e=>{const c=e&&e.code;return (ERRTXT[c]||'Error al usar el conector.')+(c==='tool_error'&&e.message?' '+String(e.message).slice(0,160):'')};
const stPill=s=>{const ok=/^(lista|conectad|activa|Claude)/i.test(s),bad=/(no conectado|reconectar|error|no autorizado)/i.test(s);return `<span class="pill ${ok?'p-ok':bad?'p-er':'p-mu'}">${esc(s)}</span>`};

async function intInitA(){
  const W=window.claude;
  if(!(W&&typeof W.use==='function')){INT.st={send:'no disponible',inb:'no disponible',ia:'reglas locales'};INT.ready=true;rerender();return}
  const [m,s]=await Promise.all([W.use('mcp').catch(()=>null),W.use('sample').catch(()=>null)]);
  INT.mcp=m;INT.sample=s;INT.st.ia=s?'Claude':'reglas locales';
  if(m){
    try{const r=await m.listTools();INT.servers=r.servers||[]}catch(e){INT.servers=[]}
    const sv=n=>INT.servers.find(x=>x.server===n);
    const rs=sv(MCFG.send.server),gm=sv(MCFG.inb.server);
    if(rs&&rs.tools&&rs.tools.length){
      MCFG.send.tool='send-email';if(!rs.tools.some(t=>t.name===MCFG.send.tool))MCFG.send.tool=CAND.send.find(n=>rs.tools.some(t=>t.name===n))||(rs.tools.find(t=>/send/i.test(t.name))||{}).name||'';
      INT.st.send=rs.authStatus==='needs_reauth'?'reconectar':MCFG.send.tool?'lista':'sin herramienta de envío';
    }else INT.st.send='no conectado';
    if(gm&&gm.tools&&gm.tools.length){
      const nm=gm.tools.map(t=>t.name);
      MCFG.inb.search='search_threads';MCFG.inb.get='get_thread';
      if(!nm.includes(MCFG.inb.search))MCFG.inb.search=CAND.search.find(n=>nm.includes(n))||nm.find(n=>/search.*(message|mail|thread)|(message|thread).*search|^search$/i.test(n))||nm.find(n=>/list.*(message|thread)/i.test(n))||'';
      if(!nm.includes(MCFG.inb.get))MCFG.inb.get=CAND.get.find(n=>nm.includes(n))||nm.find(n=>/^(get|read)_?message$/i.test(n))||nm.find(n=>/(get|read).*message/i.test(n))||nm.find(n=>/(get|read).*thread/i.test(n))||'';
      INT.st.inb=gm.authStatus==='needs_reauth'?'reconectar':MCFG.inb.search?'lista':'sin herramienta de búsqueda';
    }else INT.st.inb='no conectado';
  }else{INT.st.send='no disponible';INT.st.inb='no disponible'}
  INT.ready=true;save();rerender();schedulePoll();
}
function schedulePollA(){clearInterval(INT.timer);INT.timer=null;if(MCFG.auto&&INT.mcp&&MCFG.inb.search)INT.timer=setInterval(()=>checkInbox(false),Math.max(1,MCFG.poll)*60e3)}

async function schemaOf(server,tool){
  const k=server+'|'+tool;if(k in INT.schemas)return INT.schemas[k];
  let sc=null;try{const d=await INT.mcp.describeTool(server,tool);sc=d&&d.inputSchema}catch(e){sc=null}
  INT.schemas[k]=sc;return sc;
}
async function argMap(server,tool,vals,aliases){
  const sc=await schemaOf(server,tool);
  const clean=Object.fromEntries(Object.entries(vals).filter(([,v])=>v!=null&&v!==''));
  if(!sc||!sc.properties)return clean;
  const Pp=sc.properties,out={};
  for(const [k,v] of Object.entries(clean)){
    const key=(aliases[k]||[k]).find(a=>a in Pp);if(!key)continue;
    const ty=Pp[key]&&Pp[key].type;
    out[key]=ty==='array'&&!Array.isArray(v)?[v]:ty==='string'&&Array.isArray(v)?v.join(','):v;
  }
  return out;
}

/* envío real */
function mailBody(c){
  const rol=ROL[c.con]||'DESTINATARIO',nom=c.con==='proveedor'?`${c.contacto.n} · ${P(c.prov).nom}`:c.con==='logistica'?LOGI.n:c.con==='jefe'?JEFE.n:c.contacto.n;
  return {text:`PARA: ${rol} — ${nom}\n\n${c.txt}\n\n—\nActivación de Compras · Terabound\nReferencia ${c.id}. Respondé este mail indicando la posición: la respuesta se registra en la plataforma.`,
    html:`<div style="font-family:Arial,sans-serif;font-size:14px;color:#021B33;line-height:1.5"><div style="margin:0 0 14px"><span style="display:inline-block;background:${({PROVEEDOR:'#47601F',COMPRADOR:'#003A5F',SOLICITANTE:'#8A5A00','JEFE DE COMPRAS':'#B42318','LOGÍSTICA':'#026A91'})[rol]||'#5A6C7E'};color:#fff;font-weight:700;font-size:12px;letter-spacing:.06em;padding:4px 10px;border-radius:4px">PARA: ${esc(rol)}</span> <span style="color:#5A6C7E;font-size:13px">${esc(nom)}</span></div>${esc(c.txt).replace(/\n/g,'<br>')}<hr style="border:0;border-top:1px solid #D2DDE5;margin:18px 0 10px"><div style="font-size:12px;color:#5A6C7E">Activación de Compras · Terabound<br>Referencia <b>${c.id}</b>. Respondé este mail indicando la posición: la respuesta se registra en la plataforma.</div></div>`};
}
async function sendMailA(c,manual){
  if(!c.mail)return;
  if(!INT.ready){setTimeout(()=>sendMail(c,manual),800);return}
  if(!INT.mcp||!MCFG.send.tool){c.mail.estado='pendiente';c.mail.err=INT.mcp?'No hay herramienta de envío en el conector de correo.':'El conector de correo no está disponible en esta vista.';c.entrega='Pendiente de envío';save();rerender();toast(c.id+': el mail no se envió. '+c.mail.err);return}
  c.mail.estado='enviando';c.entrega='Enviando';rerender();
  const b=mailBody(c);
  try{
    const to=String(c.mail.to).split(/[,;]/).map(s=>s.trim()).filter(Boolean);
    const input={to,from:MCFG.from,subject:`[${c.id}] ${ROL[c.con]||''} · ${c.asunto||'Activación de compras'}`,text:b.text,html:b.html,context:'Purchasing expediting app notifying a '+({proveedor:'supplier',usuario:'requester',comprador:'buyer',logistica:'logistics operator'}[c.con]||'contact'),
      idempotencyKey:c.id+'-'+(+c.ts)+'-'+(c.mail.try=(c.mail.try||0)+1)};
    if(MCFG.replyTo)input.replyTo=MCFG.replyTo.split(/[,;]/).map(s=>s.trim()).filter(Boolean);
    const r=await INT.mcp.callTool(MCFG.send.server,MCFG.send.tool||'send-email',input);
    const p=r&&r.payload;let id='';
    if(p&&typeof p==='object')id=p.id||(p.data&&p.data.id)||'';
    if(!id){const s=typeof p==='string'?p:JSON.stringify(p||'');const m=s.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i);id=m?m[0]:''}
    c.mail.estado='enviado';c.mail.extId=id;c.mail.at=new Date();c.mail.err=null;c.entrega='Enviado';
    audit({actor:'sistema',ag:null,accion:`Mail enviado a ${c.mail.to} · ${c.id}`,lineas:c.lineas,resultado:'Entregado al servicio de correo',razon:id?'ID de envío '+id:'',com:c.id});
    if(manual)toast(`${c.id}: mail enviado a ${c.mail.to}`);
  }catch(e){
    c.mail.estado='error';c.mail.err=errTxt(e);c.mail.code=e&&e.code;c.entrega='Error de envío';
    audit({actor:'sistema',accion:`Falló el envío del mail ${c.id}`,lineas:c.lineas,resultado:'Error',razon:c.mail.err,com:c.id});
    toast(`${c.id}: no se pudo enviar el mail. ${c.mail.err}`);
  }
  save();rerender();
}

/* lectura de bandeja */
function findArr(o,d){d=d||0;if(!o||d>4)return null;if(Array.isArray(o))return o.length&&typeof o[0]==='object'?o:null;
  if(typeof o==='object'){for(const k of ['messages','threads','results','items','data','emails']){if(Array.isArray(o[k]))return o[k]}for(const v of Object.values(o)){const r=findArr(v,d+1);if(r)return r}}return null}
function flat(o,out,pre,d){out=out||[];d=d||0;if(o==null||d>7)return out;if(typeof o==='string'){out.push([pre||'',o]);return out}
  if(Array.isArray(o)){o.forEach(v=>flat(v,out,pre,d+1));return out}
  if(typeof o==='object'){if(o.name&&o.value&&typeof o.value==='string'){out.push([String(o.name).toLowerCase(),o.value]);return out}for(const [k,v] of Object.entries(o))flat(v,out,k.toLowerCase(),d+1)}return out}
function b64(s){try{const t=s.replace(/-/g,'+').replace(/_/g,'/');const bin=atob(t);return decodeURIComponent(escape(bin))}catch(e){return null}}
function parseMsg(o){
  const f=flat(o);const pick=re=>{const x=f.find(([k])=>re.test(k));return x?x[1]:''};
  const subject=pick(/^subject$/),from=pick(/^from$|sender/),date=pick(/^date$|internaldate|received|timestamp/);
  let body='';
  const cands=f.filter(([k,v])=>/body|text|plain|content|snippet|data/.test(k)&&v.length>3).map(([k,v])=>{if(k==='data'&&/^[A-Za-z0-9_-]+={0,2}$/.test(v)){const d=b64(v);return d||''}return v}).filter(v=>!/^<!doctype|^<html/i.test(v.trim()));
  body=cands.sort((a,b)=>b.length-a.length)[0]||'';
  if(/<[a-z][\s\S]*>/i.test(body)){const dv=document.createElement('div');dv.innerHTML=body.replace(/<br\s*\/?>/gi,'\n');body=dv.textContent||''}
  let ts=date?new Date(/^\d+$/.test(date)?+date:date):null;if(!ts||isNaN(ts))ts=new Date();
  return {subject,from,ts,body:cleanReply(body)};
}
function cleanReply(t){
  t=String(t).replace(/\r/g,'').replace(/\n\s*(El|On)\s[^\n]*(\n[^\n]*)?(escribi[óo]|wrote)\s*:[\s\S]*$/i,'');
  const L=t.split('\n');const out=[];
  for(const l of L){if(/^\s*>/.test(l))break;if(/^(On|El)\s.+(wrote|escribió):?\s*$/i.test(l.trim()))break;if(/^-{2,}\s*(Original|Mensaje original)/i.test(l))break;if(/^(De|From):\s/i.test(l.trim())&&out.length)break;if(/^—\s*$/.test(l.trim()))break;out.push(l)}
  return out.join('\n').trim();
}
async function checkInboxA(manual){
  if(INT.busy)return;
  if(!INT.mcp||!MCFG.inb.search){if(manual)toast(INT.mcp?'Para leer respuestas conectá Gmail en claude.ai y volvé a abrir la página.':'Esta vista no tiene acceso a los conectores de correo, así que no puede leer la bandeja.');return}
  INT.busy=true;rerender();let nuevas=0;
  try{
    const r=await INT.mcp.callTool(MCFG.inb.server,MCFG.inb.search||'search_threads',{query:MCFG.query,pageSize:25,view:'THREAD_VIEW_SUMMARY'},{cache:false});
    const ths=(r.payload&&Array.isArray(r.payload.threads))?r.payload.threads:(findArr(r.payload)||[]);
    for(const th of ths){
      const tid=th.id||th.threadId;if(!tid)continue;

      let msgs=[];
      try{const g=await INT.mcp.callTool(MCFG.inb.server,MCFG.inb.get||'get_thread',{threadId:tid,messageFormat:'PLAIN_TEXT'},{cache:false});msgs=(g.payload&&g.payload.messages)||findArr(g.payload)||[]}catch(e){if(e&&e.code!=='tool_error')throw e;continue}
      for(const mm of msgs){
        const id=mm.id;if(!id||SEEN.has(id))continue;SEEN.add(id);
        const subject=String(mm.subject||''),from=String(mm.sender||mm.from||'');
        let ts=new Date(mm.date||mm.internalDate||Date.now());if(isNaN(ts))ts=new Date();
        const body=cleanReply(String(mm.plaintextBody||mm.snippet||''));
        const ref=(subject.match(/COM-\d{5}/)||body.match(/COM-\d{5}/)||[])[0];const c=ref&&getC(ref);
        if(!c||c.dir!=='out'||!body)continue;
        if(/activacion@terabound\.com/i.test(from))continue;
        if(ts<c.ts)continue;
        if(INBOX.some(x=>x.extId===id))continue;
        await processIncoming({text:body,from,subject,ts,extId:id,origen:'Gmail'},c);nuevas++;
      }
    }
    MCFG.lastCheck=new Date();MCFG.lastErr=null;
    if(manual||nuevas)toast(nuevas?`${nuevas} respuesta(s) nueva(s) procesada(s)`:'Sin respuestas nuevas en la bandeja');
  }catch(e){MCFG.lastErr=errTxt(e);if(manual)toast('No se pudo leer la bandeja. '+MCFG.lastErr)}
  INT.busy=false;save();rerender();
}

/* interpretación */
const ACC_L={confirma:'Confirma',cambia_fecha:'Cambia fecha',cambia_cantidad:'Cambia cantidad',propone_material:'Propone otro material',cambia_precio:'Cambia precio',material_listo:'Material listo',no_entrega:'No entrega (se cae la línea)',sin_novedad:'Sin novedad',no_menciona:'No la menciona',
  aprueba:'Aprueba',rechaza:'Rechaza',consulta:'Consulta / pide más datos',retiro_confirmado:'Retiro confirmado',retiro_realizado:'Retiro realizado'};
function lineCtx(L){const M=MAT[L.mat];return {id:L.id,oc_pos:`${L.oc}/${L.pos}`,material:`${M.c} ${M.d}`,cantidad:`${L.cant} ${M.um}`,fecha_entrega:iso(dOff(L.off)),precio_usd:L.precio,cambio_en_curso:L.cambio?(hasOps(L)?L.cambio.opciones.map(o=>`Opción ${o.k}: ${opTxt(L,o)}`).join(' | '):`${L.cambio.campo}: ${L.cambio.de} → ${L.cambio.a}`):null}}
function interpPrompt(kind,text,Ls){
  const cat=MAT.map(m=>`${m.c} | ${m.d} | ${m.um}`).join('\n');
  const base=`Sos el agente de interpretación de un sistema de activación de compras (expediting) de una empresa petrolera argentina. Hoy es ${iso(new Date())}.
Recibimos este mail como respuesta a un mensaje nuestro. Interpretalo línea por línea.

LÍNEAS DEL MENSAJE ORIGINAL (JSON):
${JSON.stringify(Ls.map(lineCtx))}

MAIL RECIBIDO:
"""${text.slice(0,4000)}"""
`;
  if(kind==='usuario'||kind==='comprador')return base+`
Quien responde es ${kind==='usuario'?'el usuario solicitante interno':'el comprador (o el jefe de Compras) del cliente'}. Se le consultó si aprueba un cambio propuesto por el proveedor. Si hace una pregunta o pide más información en lugar de decidir, la acción es "consulta" y en "comentario" va la pregunta textual.
Si el cambio en curso tiene alternativas (Opción A, B…), indicá en "opcion" la letra que elige (o null si no la indica).
Devolvé SOLO JSON: {"resumen":string,"lineas":[{"id":string,"accion":"aprueba"|"rechaza"|"consulta","opcion":string|null,"comentario":string,"certeza":0-100,"razon":string}]}
Una entrada por cada línea. certeza = qué tan seguro estás de la interpretación (100 = explícito e inequívoco). razon: explicación breve en español citando el texto.`;
  if(kind==='logistica')return base+`
Quien responde es el operador logístico sobre una solicitud de retiro.
Devolvé SOLO JSON: {"resumen":string,"lineas":[{"id":string,"accion":"retiro_confirmado"|"retiro_realizado"|"sin_novedad","fecha":"YYYY-MM-DD"|null,"certeza":0-100,"razon":string}]}`;
  return base+`
Quien responde es el proveedor. Para cada línea decidí una acción:
- confirma: confirma fecha y cantidad pactadas.
- cambia_fecha: propone otra fecha (devolvé "fecha" YYYY-MM-DD).
- cambia_cantidad: entrega otra cantidad o parcial (devolvé "cantidad" = cantidad que entrega en la fecha; si es parcial e indica cuándo entrega el resto, devolvé "fecha_resto" YYYY-MM-DD, si no null).
- propone_material: ofrece otro material/modelo/equivalente (devolvé "material_codigo" si coincide con el catálogo, si no null, y "material_desc").
- cambia_precio: informa otro precio unitario (devolvé "precio" en USD).
- material_listo: el material ya está listo para retiro.
- no_entrega: el proveedor dice que NO va a entregar (desiste, cancela, "imposible", "no vamos a entregar") y no ofrece alternativa concreta. Usalo aunque el tono sea indirecto o de queja.
- sin_novedad: la menciona sin cambios ni confirmación.
- no_menciona: no dice nada de esa línea.
Si el mail habla en general sin distinguir posiciones, aplicalo a todas.
Si para una misma línea el proveedor ofrece alternativas (por ejemplo otro material en la fecha pactada, o el mismo material más tarde), devolvé una entrada por cada alternativa con el mismo id.
CATÁLOGO DE MATERIALES (código | descripción | unidad):
${cat}
Devolvé SOLO JSON: {"resumen":string,"lineas":[{"id":string,"accion":string,"fecha":string|null,"cantidad":number|null,"fecha_resto":string|null,"material_codigo":string|null,"material_desc":string|null,"precio":number|null,"certeza":0-100,"razon":string}]}
certeza = qué tan seguro estás (100 = explícito e inequívoco; bajá la certeza si el texto es ambiguo, condicional o si inferís la posición). razon: breve, en español, citando el texto.`;
}
function parseFecha(s){if(!s)return null;let m=String(s).match(/(\d{4})-(\d{2})-(\d{2})/);if(m)return new Date(+m[1],+m[2]-1,+m[3]);
  m=String(s).match(/(\d{1,2})[\/.-](\d{1,2})(?:[\/.-](\d{2,4}))?/);if(m){let y=m[3]?+m[3]:HOY.getFullYear();if(y<100)y+=2000;const d=new Date(y,+m[2]-1,+m[1]);if(!m[3]&&d<dOff(-60))d.setFullYear(y+1);return d}return null}
const offOf=d=>Math.round((d-HOY)/864e5);
function heur(kind,text,Ls){
  const t=text.toLowerCase();
  const seg=L=>{const re=new RegExp(`(${L.oc}\\s*/\\s*${L.pos}|pos(ición|icion|\\.)?\\s*${L.pos}\\b|/${L.pos}\\b)`,'i');const parts=text.split(/\n|(?<=\.)\s/).filter(p=>re.test(p));return parts.length?{s:parts.join(' ').toLowerCase(),esp:true}:{s:t,esp:false}};
  const out=Ls.map(L=>{
    const {s,esp}=seg(L);let a,cert=esp||Ls.length===1?80:66,x={};
    if(kind==='usuario'||kind==='comprador'){
      if(/(no (lo )?acept|rechaz|no (nos )?sirve|no podemos|no estoy de acuerdo)/.test(s))a='rechaza';
      else if(/(acepto|aceptamos|apruebo|aprobamos|aprobado|de acuerdo|conforme|\bok\b|sí|si,|avancen|adelante)/.test(s))a='aprueba';else{a='consulta';cert=55}
      x.comentario=text.slice(0,200);const om=s.match(/opci[oó]n\s*([a-c])\b/i)||s.match(/aprueb\w*\s+(?:la\s+)?([a-c])\b/i);if(om)x.opcion=om[1].toUpperCase();
    }else if(kind==='logistica'){a=/realizad|retirad|entregad/.test(s)?'retiro_realizado':/confirm|agendad|programad/.test(s)?'retiro_confirmado':'sin_novedad'}
    else{
      const code=(s.match(/\b(\d{6})\b/)||[])[1];const fe=parseFecha(s.match(/(?<![\d\/])\d{1,2}[\/.-]\d{1,2}(?:[\/.-]\d{2,4})?(?![\d\/])|\d{4}-\d{2}-\d{2}/)?.[0]);
      if(/(no (vamos a|podemos|podremos|vamos) entregar|no entregaremos|no lo vamos a entregar|desist|cancelamos|anulamos|no (lo )?(vamos a|podemos) cumplir)/.test(s)&&!/(podemos entregar el|entregamos el|en su lugar|equivalente)/.test(s)){a='no_entrega';cert+=4}
      else if(/(equivalente|alternativ|reemplaz|en su lugar|otro modelo|otro material|en vez de|sustitu)/.test(s)){a='propone_material';const mi=code?MAT.findIndex(m=>m.c===code):-1;x.material_codigo=mi>=0?code:((ALT[L.mat]||[])[0]!=null?MAT[ALT[L.mat][0]].c:null);x.material_desc=mi>=0?MAT[mi].d:null;cert-=(mi>=0?0:14)}
      else if(/(listo|disponible para retiro|pueden retirar|ya está en depósito)/.test(s)){a='material_listo'}
      else if(fe&&offOf(fe)!==L.off&&/(entreg|fecha|llegamos|demora|atras|podemos)/.test(s)){a='cambia_fecha';x.fecha=iso(fe)}
      else if(/(parcial|solo tenemos|sólo tenemos|tenemos \d+|cantidad)/.test(s)){a='cambia_cantidad';const n=(s.match(/(\d[\d.]*)\s*(un|m\b|unidades|metros|par)/)||s.match(/tenemos\s+(\d+)/)||[])[1];x.cantidad=n?+String(n).replace(/\./g,''):Math.max(1,Math.floor(L.cant/2));if(!n)cert-=15}
      else if(/(precio|actualizaci|aumento|lista de precios)/.test(s)){a='cambia_precio';const n=(s.match(/usd\s*([\d.,]+)/)||[])[1];x.precio=n?+n.replace(/\./g,'').replace(',','.'):+(L.precio*1.05).toFixed(2);if(!n)cert-=15}
      else if(/(confirm|ok\b|de acuerdo|perfecto|sin problema|llegamos)/.test(s))a='confirma';
      else{a='sin_novedad';cert=50}
    }
    return Object.assign({id:L.id,accion:a,certeza:Math.max(35,Math.min(92,cert)),razon:`Reglas locales: palabras clave${esp?' en el párrafo de la posición':' en el mail completo'}.`},x);
  });
  return {resumen:'Interpretación por reglas locales.',lineas:out,motor:'Reglas'};
}
async function interpretA(kind,text,Ls){
  if(INT.sample&&typeof INT.sample.json==='function'){
    try{
      const v=await INT.sample.json(interpPrompt(kind,text,Ls),{modelTier:'default'});
      if(v&&Array.isArray(v.lineas)){
        const ok=v.lineas.filter(x=>x&&Ls.some(L=>L.id===x.id)).map(x=>Object.assign({},x,{certeza:Math.max(0,Math.min(100,+x.certeza||0))}));
        Ls.forEach(L=>{if(!ok.some(x=>x.id===L.id))ok.push({id:L.id,accion:(kind==='usuario'||kind==='comprador')?'consulta':'no_menciona',certeza:50,razon:'Claude no devolvió esta línea.'})});
        INT.st.ia='Claude';return {resumen:String(v.resumen||''),lineas:ok,motor:'Claude'};
      }
    }catch(e){INT.st.ia=e&&e.code==='not_granted'?'no autorizado':'reglas locales (Claude no respondió)'}
  }
  return heur(kind,text,Ls);
}
function agDecide(agId,cert){const a=CFG.agentes.find(x=>x.id===agId);if(!a||a.modo==='off')return 'revision';return a.modo==='auto'&&cert>=a.umbral?'auto':'revision'}
function resLabel(r){const b=ACC_L[r.accion]||r.accion;if(r.accion==='cambia_fecha'&&r.fecha){const d=parseFecha(r.fecha);return b+(d?' al '+fd(d):'')}
  if(r.accion==='cambia_cantidad'&&r.cantidad!=null)return b+' a '+num(+r.cantidad);if(r.accion==='propone_material')return b+': '+(r.material_codigo||'')+' '+(r.material_desc||'');if(r.accion==='cambia_precio'&&r.precio)return b+' a '+usd(+r.precio);return b}

/* procesar una respuesta (bandeja, portal o carga manual) */
async function processIncoming(m,c,o){
  o=o||{};
  const Ls=c.lineas.map(getL).filter(Boolean);if(!Ls.length)return null;
  const kind=c.con==='usuario'?'usuario':c.con==='logistica'?'logistica':(c.con==='comprador'||c.con==='jefe')?'comprador':'proveedor';
  const t0=performance.now();
  const it=o.forced||await interpret(kind,m.text,Ls);
  if(kind==='usuario'||kind==='comprador'){const byId={};(it.lineas||[]).forEach(r=>{const p=byId[r.id];if(!p||(+r.certeza||0)>(+p.certeza||0))byId[r.id]=r});it.lineas=Object.values(byId)}
  const ms=Math.round(performance.now()-t0);if(!o.forced)UCL=false;
  const inb={id:'IN-'+String(seqI++).padStart(5,'0'),ts:m.ts||new Date(),recv:new Date(),extId:m.extId||null,from:m.from||'',subject:m.subject||('Re: '+(c.asunto||'')),text:m.text,ref:c.id,con:kind,prov:c.prov,lineas:c.lineas.slice(),
    origen:m.origen||'Carga manual',motor:it.motor,ms,resumen:it.resumen||'',res:it.lineas.map(r=>({id:r.id,accion:r.accion,label:resLabel(r),certeza:Math.round(r.certeza),razon:r.razon||'',dec:null,raw:r}))};
  INBOX.push(inb);
  const quien=kind==='usuario'?'solicitante':kind==='logistica'?'logistica':kind==='comprador'?'humano':'proveedor';
  const cin=comm({quien,autor:kind==='comprador'?c.contacto.n:null,dir:'in',con:c.con,prov:c.prov,contacto:c.contacto,canal:m.canal||'Mail',asunto:(m.subject||'Re: '+(c.asunto||'')).replace(/^\s*/,''),txt:m.text,lineas:Ls,
    res:inb.res.reduce((m,r)=>{m[r.id]=m[r.id]?m[r.id]+' · o bien · '+r.label:r.label;return m},{}),inb:inb.id,mailIn:{from:m.from,extId:m.extId,origen:inb.origen},noAudit:true});
  inb.com=cin.id;
  const chg=[],cons=[];
  inb.res.forEach(r=>{
    const L=getL(r.id);if(!L)return;
    const dec=o.forced?'auto':agDecide('interprete',r.certeza);
    const a=audit({ts:new Date(),ag:'interprete',accion:`Interpretó respuesta de ${quien==='proveedor'?P(c.prov).nom:quien==='solicitante'?'el solicitante '+c.contacto.n:quien==='logistica'?'logística':c.contacto.n}: ${r.label}`,lineas:[r.id],
      certeza:r.certeza,resultado:o.forced?'Registrada por el usuario':dec==='auto'?'Aplicada automáticamente':'Enviada a revisión',razon:r.razon,entrada:m.text.slice(0,300),motor:it.motor,com:cin.id,
      who:o.forced?perfil():null,actor:o.forced?'humano':'agente',pend:dec==='auto'?null:{inb:inb.id,line:r.id}});
    r.audit=a.id;
    if(dec==='auto'){r.dec='auto';applyInterp(kind,L,r.raw,cin.id,chg,cons)}else{r.dec='pend';ev(L,`Respuesta recibida (${cin.id}) con certeza ${r.certeza}%: queda para revisión humana.`,{quien:'agente',ag:'interprete',cert:r.certeza,noAudit:true})}
  });
  afterApply(chg,cons);
  save();rerender();
  return inb;
}
function afterApply(chg,cons){
  if(chg.length)escalarCambios(uniqL(chg));
  const q=uniqL(cons).filter(L=>L.cambio&&needSol(L)&&!(L.consulta&&L.consulta.estado==='pendiente'&&!L.consulta.cerrada));
  if(q.length&&CFG.agentes.find(a=>a.id==='solicitante').modo!=='off')consultarSolicitante(q,{});
}
function applyInterp(kind,L,r,cid,chg,cons){
  const M=MAT[L.mat];
  if(kind==='usuario'){if(L.estado==='retenida'&&L.valid&&!L.valid.cerrada)return applyValidacion(L,r,cid);return applyDecision('sol',L,r,cid)}
  if(kind==='comprador'){const cc=getC(cid),jf=cc&&cc.con==='jefe';return applyDecision(jf&&L.jefe?L.jefe.rol:'comp',L,jf?Object.assign({},r,{comentario:'Decidió el jefe de Compras. '+(r.comentario||'')}):r,cid)}
  if(kind==='logistica'){const R=RETIROS.find(x=>x.id===L.retiro);if(!R)return;if(r.accion==='retiro_confirmado'&&R.estado==='Solicitado'){R.estado='Confirmado';ev(L,`Logística confirma el retiro ${R.id} (${cid}).`,{quien:'agente',ag:'logistica',noAudit:true})}
    if(r.accion==='retiro_realizado'){R.estado='Realizado';L.estado='cerrada';ev(L,`Logística informa retiro ${R.id} realizado (${cid}).`,{quien:'agente',ag:'logistica',noAudit:true})}return}
  const nA=x=>ev(L,x,{quien:'agente',ag:'interprete',noAudit:true});
  if(L.pregunta){responderPregunta(L,cid);if(['sin_novedad','no_menciona','confirma'].includes(r.accion))return}
  switch(r.accion){
    case 'confirma':if(PEND_CONF.includes(L.estado)&&L.estado!=='cambio'){L.estado='confirmada';nA(`Confirmación registrada desde ${cid}.`)}break;
    case 'material_listo':if(['confirmada','gestion','sinresp','escalada'].includes(L.estado)){L.estado='lista';nA(`Material listo según ${cid}.`)}break;
    case 'cambia_fecha':{const d=parseFecha(r.fecha);const n=d?offOf(d):L.off+5;if(n===L.off){nA(`El proveedor menciona la fecha pactada (${cid}).`);break}
      setCambio(L,{tipo:'fecha',campo:'Fecha de entrega',de:fdl(dOff(L.off)),a:fdl(dOff(n)),dias:n-L.off,com:cid});L.estado='cambio';nA(`Cambio propuesto: fecha ${fdl(dOff(L.off))} → ${fdl(dOff(n))}.`);chg.push(L);cons.push(L);break}
    case 'cambia_cantidad':{const n=Math.max(1,Math.round(+r.cantidad||Math.floor(L.cant/2)));if(n===L.cant){nA('Cantidad sin cambios.');break}const fr=parseFecha(r.fecha_resto),ro=fr?offOf(fr):null,rt=ro!=null?'el '+fdl(dOff(ro)):'con fecha a confirmar';
      setCambio(L,n<L.cant?{tipo:'cantidad',campo:'Cantidad',de:`${num(L.cant)} ${M.um}`,a:`${num(n)} ahora + ${num(L.cant-n)} ${rt}`,parcial:n,restoOff:ro,com:cid}:{tipo:'cantidad',campo:'Cantidad',de:`${num(L.cant)} ${M.um}`,a:`${num(n)} ${M.um}`,cant:n,com:cid});
      L.estado='cambio';nA(`Cambio propuesto: cantidad ${num(L.cant)} ${M.um} → ${n<L.cant?num(n)+' ahora + '+num(L.cant-n)+' '+rt:num(n)+' '+M.um}.`);chg.push(L);cons.push(L);break}
    case 'cambia_precio':{const np=+(+r.precio||L.precio*1.05).toFixed(2);setCambio(L,{tipo:'precio',campo:'Precio unitario',de:usd(L.precio),a:usd(np),precio:np,com:cid});L.estado='cambio';nA(`Cambio propuesto: precio ${usd(L.precio)} → ${usd(np)}.`);chg.push(L);break}
    case 'propone_material':{let mi=r.material_codigo?MAT.findIndex(m=>m.c===String(r.material_codigo)):-1;
      if(mi<0){const d=String(r.material_desc||'Material alternativo propuesto por el proveedor').slice(0,90);mi=MAT.findIndex(m=>m.d.toLowerCase()===d.toLowerCase());
        if(mi<0){MAT.push({c:'NUEVO-'+String(MAT.length-BASE_MAT+1).padStart(3,'0'),d,um:M.um,p:+(+r.precio||M.p).toFixed(2),nuevo:true});mi=MAT.length-1}}
      if(mi===L.mat){nA('El proveedor menciona el mismo material.');break}
      const N=MAT[mi];setCambio(L,{tipo:'material',campo:'Material',de:`${M.c} · ${M.d}`,a:`${N.c} · ${N.d}`,mat:mi,precio:N.p,com:cid});L.estado='cambio';
      nA(`El proveedor propone otro material: ${N.c} ${N.d}${N.nuevo?' (sin código en el maestro)':''}.`);
      ev(L,`Control técnico-comercial del material propuesto: precio ${usd(M.p)} → ${usd(N.p)} (${((N.p-M.p)/M.p*100).toFixed(1)} %). ${ALT[L.mat]&&ALT[L.mat].includes(mi)?'Figura como alternativo homologado en el maestro.':'No figura como alternativo homologado: requiere validación técnica.'}`,{quien:'agente',ag:'control',cert:ALT[L.mat]&&ALT[L.mat].includes(mi)?96:72,razon:'Comparación contra el maestro de materiales y equivalencias.'});
      chg.push(L);cons.push(L);break}
    case 'no_entrega':lineaCaida(L,cid);break;
    default:nA(`Respuesta registrada sin cambios para esta línea (${cid}).`);
  }
}
function origTxt(L){const M=MAT[L.mat];return `${M.c} ${M.d} · ${num(L.cant)} ${M.um} · entrega ${fdl(dOff(L.off))}`}
function opTxt(L,o){return o.tipo==='material'?`${o.campo}: ${o.de} → ${o.a} (misma fecha y cantidad)`:o.tipo==='fecha'?`${o.campo}: ${o.de} → ${o.a} (mismo material)`:`${o.campo}: ${o.de} → ${o.a}`}
function setCambio(L,nc){
  const cur=L.cambio;
  if(cur&&cur.com&&cur.com===nc.com){
    const ops=cur.tipo==='opciones'?cur.opciones.slice():[Object.assign({k:'A'},cur)];
    if(ops.some(o=>o.tipo===nc.tipo&&o.a===nc.a))return;
    ops.push(Object.assign({k:String.fromCharCode(65+ops.length)},nc));
    L.cambio={tipo:'opciones',campo:'Alternativas del proveedor',de:origTxt(L),a:ops.map(o=>`${o.k}) ${opTxt(L,o)}`).join(' · '),opciones:ops,com:nc.com};
    ev(L,`El proveedor ofrece ${ops.length} alternativas: ${ops.map(o=>o.k+') '+opTxt(L,o)).join(' · ')}.`,{quien:'agente',ag:'interprete',noAudit:true});
  }else L.cambio=nc;
}
/* revisión humana */
function reviewItems(){return AUDIT.filter(a=>a.pend&&!a.pend.done).sort((a,b)=>b.ts-a.ts)}
function resolveReview(aid,ok,acc,extra){
  const a=AUDIT.find(x=>x.id===aid);if(!a||!a.pend||a.pend.done)return;
  const inb=INBOX.find(x=>x.id===a.pend.inb),r=inb&&(inb.res.find(x=>x.audit===a.id)||inb.res.find(x=>x.id===a.pend.line)),L=getL(a.pend.line);
  a.pend.done=true;a.pend.by=perfil();a.pend.at=new Date();
  if(!ok){a.resultado='Descartada por '+perfil();if(r)r.dec='descartada';if(L)ev(L,`${perfil()} descartó la interpretación (${a.id}).`,{quien:'humano',who:perfil()});save();return}
  const raw=Object.assign({},r?r.raw:{},acc?{accion:acc}:{},extra||{});
  a.resultado=(acc&&r&&acc!==r.accion?'Corregida':'Aprobada')+' por '+perfil();
  if(r){r.dec=acc&&acc!==r.accion?'corregida':'aprobada';if(acc){r.accion=acc;r.label=resLabel(raw);const cc=inb&&inb.com&&getC(inb.com);if(cc)cc.res[r.id]=r.label}}
  audit({actor:'humano',who:perfil(),accion:`${a.resultado}: ${r?r.label:''}`,lineas:a.lineas,resultado:'Aplicada',razon:`Revisión de ${a.id} (certeza ${a.certeza}%).`,com:a.com});
  if(L){const chg=[],cons=[];applyInterp(inb?inb.con:'proveedor',L,raw,a.com||'',chg,cons);afterApply(chg,cons)}
  save();
}


/* ---------- una sola pestaña activa (evita mails duplicados) ---------- */
const TAB=(()=>{let x=null;try{x=sessionStorage.getItem('ac_tab')}catch(e){}if(!x){x=Math.random().toString(36).slice(2,10);try{sessionStorage.setItem('ac_tab',x)}catch(e){}}return x})(),LKEY='ac_leader';let LEADER=false,lockT=null;
function lockRead(){try{return JSON.parse(localStorage.getItem(LKEY)||'null')}catch(e){return null}}
function lockWrite(){try{localStorage.setItem(LKEY,JSON.stringify({id:TAB,ts:Date.now()}))}catch(e){}}
function lockTick(){const l=lockRead();
  if(!l||l.id===TAB||Date.now()-l.ts>15000){lockWrite();if(!LEADER){LEADER=true;hideLock()}}
  else if(LEADER){LEADER=false;showLock()}else showLock()}
function showLock(){if($('#lockOv'))return;const d=document.createElement('div');d.id='lockOv';d.className='lockov';
  d.innerHTML='<div class="lockbox"><h2>La aplicación está abierta en otra pestaña o ventana</h2><p>Para no procesar dos veces las mismas respuestas ni mandar mails duplicados, solo una puede estar activa a la vez.</p><button class="go pri" id="lockTake">Usar esta pestaña</button></div>';
  document.body.appendChild(d);$('#lockTake').onclick=()=>{try{sessionStorage.setItem('ac_take','1')}catch(e){}lockWrite();location.reload()}}
function hideLock(){const d=$('#lockOv');if(d)d.remove()}
function startLock(){let tk=null;try{tk=sessionStorage.getItem('ac_take');sessionStorage.removeItem('ac_take')}catch(e){}if(tk)lockWrite();lockTick();lockT=setInterval(lockTick,5000);window.addEventListener('storage',e=>{if(e.key===LKEY)lockTick()});window.addEventListener('beforeunload',()=>{let tk=null;try{tk=sessionStorage.getItem('ac_take')}catch(e){}if(tk)return;const l=lockRead();if(l&&l.id===TAB)try{localStorage.removeItem(LKEY)}catch(e){}})}

/* ---------- modo de ejecución: artefacto (conectores de claude.ai) o servidor (Vercel, rutas /api) ---------- */
let SERVER=false;
async function detectServer(){try{const r=await fetch('/api/config',{cache:'no-store'});if(r.status===401){location.href='/login';return true}if(!r.ok)return false;const j=await r.json();return !!(j&&j.server)}catch(e){return false}}
function intInit(){return SERVER?intInitS():intInitA()}
function schedulePoll(){return SERVER?schedulePollS():schedulePollA()}
function sendMail(c,m){return SERVER?sendMailS(c,m):sendMailA(c,m)}
function checkInbox(m){if(!LEADER)return;return SERVER?checkInboxS(m):checkInboxA(m)}
function interpret(k,t,Ls){return SERVER?interpretS(k,t,Ls):interpretA(k,t,Ls)}
function saveNow(){if(!LEADER)return;return SERVER?saveNowS():saveNowA()}
const errTxtS=e=>(e&&e.message)?String(e.message).slice(0,240):'Error de comunicación con el servidor.';
let lastSaved='',saving=false;
async function api(path,o){
  o=o||{};const r=await fetch(path,{method:o.method||'GET',headers:o.body!==undefined?{'content-type':'application/json'}:{},body:o.body!==undefined?(typeof o.body==='string'?o.body:JSON.stringify(o.body)):undefined,cache:'no-store'});
  if(r.status===401){location.href='/login';throw {code:'auth',message:'Sesión vencida'}}
  const j=await r.json().catch(()=>({}));if(!r.ok)throw {code:j.code||('http_'+r.status),message:j.error||r.statusText};return j;
}

async function intInitS(){
  MCFG.send.server='Resend';MCFG.send.tool='API del servidor';MCFG.inb.server='Resend (recepción)';
  try{const c=await api('/api/config');INT.cfg=c;INT.mcp=true;
    if(!MCFG.from)MCFG.from=c.from||'';if(!MCFG.replyTo)MCFG.replyTo=c.replyTo||'';
    INT.st.send=c.mail?'lista':'sin RESEND_API_KEY';INT.st.inb=c.inbound?'lista':'sin recepción configurada';INT.st.ia=c.ia?'Claude':'reglas locales';
  }catch(e){INT.st={send:'error',inb:'error',ia:'reglas locales'}}
  INT.ready=true;save();rerender();schedulePoll();
}

function schedulePollS(){clearInterval(INT.timer);INT.timer=null;if(MCFG.auto&&INT.cfg.inbound)INT.timer=setInterval(()=>checkInbox(false),Math.max(1,MCFG.poll)*60e3)}

async function sendMailS(c,manual){
  if(!c.mail)return;
  if(!INT.ready){setTimeout(()=>sendMail(c,manual),800);return}
  if(!INT.cfg.mail){c.mail.estado='pendiente';c.mail.err='El servidor no tiene configurado el envío (RESEND_API_KEY).';c.entrega='Pendiente de envío';save();rerender();toast(c.id+': el mail no se envió. '+c.mail.err);return}
  c.mail.estado='enviando';c.entrega='Enviando';rerender();
  const b=mailBody(c);
  try{
    const r=await api('/api/mail/send',{method:'POST',body:{to:String(c.mail.to).split(/[,;]/).map(s=>s.trim()).filter(Boolean),from:MCFG.from||undefined,replyTo:MCFG.replyTo||undefined,
      subject:`[${c.id}] ${ROL[c.con]||''} · ${c.asunto||'Activación de compras'}`,text:b.text,html:b.html,idempotencyKey:c.id+'-'+(+new Date(c.ts))+'-'+(c.mail.try=(c.mail.try||0)+1)}});
    c.mail.estado='enviado';c.mail.extId=r.id||'';c.mail.at=new Date();c.mail.err=null;c.entrega='Enviado';
    audit({actor:'sistema',accion:`Mail enviado a ${c.mail.to} · ${c.id}`,lineas:c.lineas,resultado:'Entregado al servicio de correo',razon:r.id?'ID de envío '+r.id:'',com:c.id});
    if(manual)toast(`${c.id}: mail enviado a ${c.mail.to}`);
  }catch(e){
    c.mail.estado='error';c.mail.err=errTxtS(e);c.mail.code=e&&e.code;c.entrega='Error de envío';
    audit({actor:'sistema',accion:`Falló el envío del mail ${c.id}`,lineas:c.lineas,resultado:'Error',razon:c.mail.err,com:c.id});
    toast(`${c.id}: no se pudo enviar el mail. ${c.mail.err}`);
  }
  save();rerender();
}

async function checkInboxS(manual){
  if(INT.busy)return;
  if(!INT.cfg.inbound){if(manual)toast('El servidor no tiene configurada la recepción de mails.');return}
  INT.busy=true;rerender();let nuevas=0;
  try{
    const r=await api('/api/inbox');
    const ems=(r.emails||[]).slice().sort((a,b)=>new Date(a.date)-new Date(b.date));
    for(const mm of ems){
      const id=mm.id;if(!id||SEEN.has(id))continue;SEEN.add(id);
      const subject=String(mm.subject||''),from=String(mm.from||'');
      let ts=new Date(mm.date||Date.now());if(isNaN(ts))ts=new Date();
      const body=cleanReply(String(mm.text||''));
      const ref=(subject.match(/COM-\d{5}/)||body.match(/COM-\d{5}/)||[])[0];const c=ref&&getC(ref);
      if(!c||c.dir!=='out'||!body)continue;
      if(ts<new Date(c.ts))continue;
      if(INBOX.some(x=>x.extId===id))continue;
      try{const cl=await fetch('/api/inbox/claim',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({id})});if(cl.status===409)continue}catch(e){}
      await processIncoming({text:body,from,subject,ts,extId:id,origen:'Mail'},c);nuevas++;
    }
    MCFG.lastCheck=new Date();MCFG.lastErr=null;
    if(manual||nuevas)toast(nuevas?`${nuevas} respuesta(s) nueva(s) procesada(s)`:'Sin respuestas nuevas');
  }catch(e){MCFG.lastErr=errTxtS(e);if(manual)toast('No se pudieron leer las respuestas. '+MCFG.lastErr)}
  INT.busy=false;save();rerender();
}

function saveNowS(){try{
  const st={v:3,hoy:iso(HOY),LINES,COMMS,RETIROS,IMPORTS,AUDIT,INBOX,RESOLVED:[...RESOLVED],INFORMED:[...INFORMED],SEEN:[...SEEN],seq:{seqR,seqC,seqA,seqI,seqOC},
    MATX:MAT.slice(BASE_MAT),CFG,MCFG,PROVM:PROV.map(p=>p.contactos.map(c=>c.mail)),SOLM:SOLIC.map(s=>s.mail),COMPR_MAIL,LOGI,JEFE,PROVC:PROV.map(p=>p.conflicto||null),modo:dbMode()};
  const s=JSON.stringify(st);if(s===lastSaved)return;
  try{localStorage.setItem(SKEY,s)}catch(e){}
  if(saving){save();return}saving=true;
  fetch('/api/state',{method:'PUT',headers:{'content-type':'application/json'},body:s}).then(r=>{if(r.ok)lastSaved=s}).catch(()=>{}).finally(()=>{saving=false});
}catch(e){}}
function loadState(raw){
  let st=null;try{st=JSON.parse(raw||'null',(k,v)=>(['ts','fecha','contactAt','at','recv','resp','lastCheck'].includes(k)&&typeof v==='string'&&/^\d{4}-\d{2}-\d{2}T/.test(v))?new Date(v):v)}catch(e){st=null}
  if(!st||st.v!==3)return false;
  const dd=Math.round((HOY-new Date(st.hoy+'T00:00:00'))/864e5);
  LINES=st.LINES||[];COMMS=st.COMMS||[];RETIROS=st.RETIROS||[];IMPORTS=st.IMPORTS||[];AUDIT=st.AUDIT||[];INBOX=st.INBOX||[];
  RESOLVED=new Set(st.RESOLVED||[]);INFORMED=new Set(st.INFORMED||[]);(st.SEEN||[]).forEach(x=>SEEN.add(x));
  ({seqR,seqC,seqA,seqI,seqOC}=Object.assign({seqR:1,seqC:1,seqA:1,seqI:1,seqOC:13100},st.seq||{}));
  (st.MATX||[]).forEach(m=>MAT.push(m));
  if(dd)LINES.forEach(L=>{L.off-=dd;L.sol.off-=dd});
  LINES.forEach(L=>{const s=SOLIC.find(x=>x.n===L.solic.n);if(s)L.solic=s});
  if(st.CFG){CFG.t=st.CFG.t||CFG.t;CFG.td=st.CFG.td||CFG.td;CFG.showScn=!!st.CFG.showScn;(st.CFG.agentes||[]).forEach(a=>{const b=CFG.agentes.find(x=>x.id===a.id);if(b){b.modo=a.modo;if(a.umbral!=null)b.umbral=a.umbral}})}
  if(st.MCFG){const k=st.MCFG;Object.assign(MCFG,{lastErr:null,from:k.from||MCFG.from,replyTo:k.replyTo||'',defMail:k.defMail||MCFG.defMail,auto:k.auto!==false,poll:k.poll||1,lastCheck:k.lastCheck||null});
    }
  if(st.PROVM)st.PROVM.forEach((ms,i)=>ms.forEach((m,j)=>{if(PROV[i]&&PROV[i].contactos[j]&&m)PROV[i].contactos[j].mail=m}));
  if(st.PROVC)st.PROVC.forEach((c,i)=>{if(PROV[i])PROV[i].conflicto=c||null});
  if(st.SOLM)st.SOLM.forEach((m,i)=>{if(SOLIC[i]&&m)SOLIC[i].mail=m});
  if(st.COMPR_MAIL)Object.assign(COMPR_MAIL,st.COMPR_MAIL);if(st.LOGI&&st.LOGI.mail)LOGI.mail=st.LOGI.mail;if(st.JEFE&&st.JEFE.mail)JEFE.mail=st.JEFE.mail;
  COMMS.forEach(c=>{if(c.mail&&['en cola','enviando'].includes(c.mail.estado)){c.mail.estado='pendiente';c.entrega='Pendiente de envío'}});
  return true;
}

async function interpretS(kind,text,Ls){
  if(INT.cfg.ia){
    try{
      const r=await api('/api/interpret',{method:'POST',body:{prompt:interpPrompt(kind,text,Ls)}});const v=r.json;
      if(v&&Array.isArray(v.lineas)){
        const ok=v.lineas.filter(x=>x&&Ls.some(L=>L.id===x.id)).map(x=>Object.assign({},x,{certeza:Math.max(0,Math.min(100,+x.certeza||0))}));
        Ls.forEach(L=>{if(!ok.some(x=>x.id===L.id))ok.push({id:L.id,accion:(kind==='usuario'||kind==='comprador')?'consulta':'no_menciona',certeza:50,razon:'Claude no devolvió esta línea.'})});
        INT.st.ia='Claude';return {resumen:String(v.resumen||''),lineas:ok,motor:'Claude'};
      }
    }catch(e){INT.st.ia='reglas locales (Claude no respondió)'}
  }
  return heur(kind,text,Ls);
}

/* persistencia */
const SKEY='ac_state_v3';let svT=null;
function save(){clearTimeout(svT);svT=setTimeout(saveNow,SERVER?1200:250)}
function saveNowA(){try{
  const st={v:3,hoy:iso(HOY),LINES,COMMS,RETIROS,IMPORTS,AUDIT,INBOX,RESOLVED:[...RESOLVED],INFORMED:[...INFORMED],SEEN:[...SEEN],seq:{seqR,seqC,seqA,seqI,seqOC},
    MATX:MAT.slice(BASE_MAT),CFG,MCFG,PROVM:PROV.map(p=>p.contactos.map(c=>c.mail)),SOLM:SOLIC.map(s=>s.mail),COMPR_MAIL,LOGI,JEFE,PROVC:PROV.map(p=>p.conflicto||null)};
  localStorage.setItem(SKEY,JSON.stringify(st));
}catch(e){}}
function loadState(raw){
  let st=null;try{st=JSON.parse((raw===undefined?localStorage.getItem(SKEY):raw)||'null',(k,v)=>(['ts','fecha','contactAt','at','recv','resp','lastCheck'].includes(k)&&typeof v==='string'&&/^\d{4}-\d{2}-\d{2}T/.test(v))?new Date(v):v)}catch(e){st=null}
  if(!st||st.v!==3)return false;
  const dd=Math.round((HOY-new Date(st.hoy+'T00:00:00'))/864e5);
  LINES=st.LINES||[];COMMS=st.COMMS||[];RETIROS=st.RETIROS||[];IMPORTS=st.IMPORTS||[];AUDIT=st.AUDIT||[];INBOX=st.INBOX||[];
  RESOLVED=new Set(st.RESOLVED||[]);INFORMED=new Set(st.INFORMED||[]);(st.SEEN||[]).forEach(x=>SEEN.add(x));
  ({seqR,seqC,seqA,seqI,seqOC}=Object.assign({seqR:1,seqC:1,seqA:1,seqI:1,seqOC:13100},st.seq||{}));
  (st.MATX||[]).forEach(m=>MAT.push(m));
  if(dd)LINES.forEach(L=>{L.off-=dd;L.sol.off-=dd});
  LINES.forEach(L=>{const s=SOLIC.find(x=>x.n===L.solic.n);if(s)L.solic=s});
  if(st.CFG){CFG.t=st.CFG.t||CFG.t;CFG.td=st.CFG.td||CFG.td;CFG.showScn=!!st.CFG.showScn;(st.CFG.agentes||[]).forEach(a=>{const b=CFG.agentes.find(x=>x.id===a.id);if(b){b.modo=a.modo;if(a.umbral!=null)b.umbral=a.umbral}})}
  if(st.MCFG){const k=st.MCFG;Object.assign(MCFG,{lastErr:null,from:k.from||MCFG.from,replyTo:k.replyTo||'',defMail:k.defMail||MCFG.defMail,auto:k.auto!==false,poll:k.poll||2,query:(k.query&&!/newer_than:7d$|-in:sent/.test(k.query))?k.query:MCFG.query,lastCheck:k.lastCheck||null});
    if(k.send&&k.send.tool)MCFG.send.tool=k.send.tool;if(k.inb){if(k.inb.search)MCFG.inb.search=k.inb.search;if(k.inb.get)MCFG.inb.get=k.inb.get}}
  if(st.PROVM)st.PROVM.forEach((ms,i)=>ms.forEach((m,j)=>{if(PROV[i]&&PROV[i].contactos[j]&&m)PROV[i].contactos[j].mail=m}));
  if(st.PROVC)st.PROVC.forEach((c,i)=>{if(PROV[i])PROV[i].conflicto=c||null});
  if(st.SOLM)st.SOLM.forEach((m,i)=>{if(SOLIC[i]&&m)SOLIC[i].mail=m});
  if(st.COMPR_MAIL)Object.assign(COMPR_MAIL,st.COMPR_MAIL);if(st.LOGI&&st.LOGI.mail)LOGI.mail=st.LOGI.mail;if(st.JEFE&&st.JEFE.mail)JEFE.mail=st.JEFE.mail;
  COMMS.forEach(c=>{if(c.mail&&['en cola','enviando'].includes(c.mail.estado)){c.mail.estado='pendiente';c.entrega='Pendiente de envío'}});
  return true;
}
let rrT=null;
function rerender(){clearTimeout(rrT);rrT=setTimeout(()=>{renderAll();if(DR&&!document.activeElement?.closest?.('.drawer textarea,.drawer input,.drawer select'))openLine(DR);renderIntSt()},60)}
function renderIntSt(){const h=$('#intst');if(!h)return;
  const dot=s=>/^(lista|Claude)/i.test(s)?'ok':/(no conectado|reconectar|error|no autorizado)/i.test(s)?'bad':'mu';
  h.innerHTML=`<button class="ist" data-v="bandeja" title="Correo saliente: ${esc(INT.st.send)}"><i class="${dot(INT.st.send)}"></i>Correo</button><button class="ist" data-v="bandeja" title="Bandeja de entrada: ${esc(INT.st.inb)}"><i class="${INT.busy?'spin':dot(INT.st.inb)}"></i>Bandeja</button><button class="ist" data-v="agentes" title="Interpretación: ${esc(INT.st.ia)}"><i class="${dot(INT.st.ia)}"></i>IA</button>`}

/* ---------- vistas nuevas: bandeja, solicitantes, trazabilidad ---------- */
const certBar=(v,u)=>v==null?'<span class="sub">—</span>':`<span class="cert ${u!=null&&v<u?'lo':v>=90?'hi':'md'}" title="Certeza ${v}%${u!=null?' · umbral '+u+'%':''}"><i style="width:${v}%"></i><b>${v}%</b></span>`;
const decPill=d=>({auto:'<span class="pill p-ok">Aplicada sola</span>',pend:'<span class="pill p-wn">En revisión</span>',aprobada:'<span class="pill p-hu">Aprobada</span>',corregida:'<span class="pill p-hu">Corregida</span>',descartada:'<span class="pill p-mu">Descartada</span>'})[d]||'<span class="pill p-mu">—</span>';
const lnk=id=>`<button class="lk" data-open="${id}">${id.replace('-','/')}</button>`;
const ACC_PROV=['confirma','cambia_fecha','cambia_cantidad','propone_material','cambia_precio','material_listo','no_entrega','sin_novedad'];
const ACC_SOL=['aprueba','rechaza','consulta'];

function intPanel(){
  return `<div class="three">
   <div class="card"><h3>Correo saliente ${stPill(INT.st.send)}</h3><p>Los mails a proveedores, solicitantes, compradores y logística salen por ${esc(MCFG.send.server)} desde <span class="mono">${esc(MCFG.from)}</span>.</p>
     <div class="sub">Herramienta: <span class="mono">${esc(MCFG.send.tool||'—')}</span> · Respuestas a: <span class="mono">${esc(MCFG.replyTo||'(remitente)')}</span></div>
     <div class="sub">${COMMS.filter(c=>c.mail&&c.mail.estado==='enviado').length} enviados · ${COMMS.filter(c=>c.mail&&['error','pendiente'].includes(c.mail.estado)).length} con error o pendientes</div></div>
   <div class="card"><h3>Bandeja de entrada ${stPill(INT.busy?'revisando…':INT.st.inb)}</h3><p>Lee las respuestas en ${esc(MCFG.inb.server)}, las vincula por la referencia <span class="mono">COM-#####</span> del asunto y las pasa al agente de interpretación.</p>
     <div class="sub">Última revisión: ${MCFG.lastCheck?fdt(MCFG.lastCheck):'nunca'}${MCFG.auto?` · automática cada ${MCFG.poll} min`:' · manual'}${MCFG.lastErr?` · <span style="color:var(--err)">${esc(MCFG.lastErr)}</span>`:''}</div>
     <div class="row"><button class="go pri" id="inbNow"${INT.busy?' disabled':''}>Revisar bandeja ahora</button></div></div>
   <div class="card"><h3>Interpretación ${stPill(INT.st.ia)}</h3><p>Cada respuesta se interpreta línea por línea con un nivel de certeza. Si supera el umbral del agente se aplica sola; si no, queda en revisión.</p>
     <div class="sub">Umbral actual del agente de interpretación: <b>${CFG.agentes.find(a=>a.id==='interprete').umbral}%</b> · <button class="lk" data-v="agentes" style="font-family:inherit">cambiar</button></div></div>
  </div>`;
}
function apBlock(){const ap=COMMS.filter(c=>c.mail&&c.mail.estado==='aprobacion').sort((a,b)=>b.ts-a.ts);
  return `<div class="blk"><div class="blk-h"><h3>Mails pendientes de aprobación</h3><span class="s">Acciones automáticas de agentes en modo «Con aprobación» o apagados · más reciente primero</span></div>
   <div class="tw"><table class="tbl-wide"><thead><tr><th>Fecha</th><th>ID</th><th>Agente</th><th>Para</th><th>Asunto</th><th></th></tr></thead><tbody>
   ${ap.map(c=>`<tr><td class="code">${fdt(c.ts)}</td><td><button class="lk" data-com="${c.id}">${c.id}</button></td><td>${esc(agN(c.ag||agOf(c)))}${c.mail.motivo==='off'?'<div class="sub">apagado</div>':''}</td><td>${esc(conTxt(c))}<div class="sub mono">${esc(c.mail.to)}</div></td><td>${esc(c.asunto||'')}</td><td><div class="row" style="flex-wrap:nowrap"><button class="go sm hu" data-apok="${c.id}">Aprobar y enviar</button><button class="go sm" data-apno="${c.id}">Descartar</button></div></td></tr>`).join('')||'<tr><td colspan="6" class="empty">No hay mails esperando aprobación.</td></tr>'}
   </tbody></table></div></div>`}
const RVD={};
function rvSel(a,r){const d=RVD[a.id];return d&&d.acc?d.acc:(r?r.accion:'')}
function rvVal(a,r,k){const d=RVD[a.id]||{};if(d[k]!=null)return d[k];const w=r&&r.raw?r.raw[k]:null;return w==null?'':w}
function rvFields(a,r){const s=rvSel(a,r),L=getL(a.pend.line),g=(f,h)=>`<div class="rvx" data-rvx="${a.id}" data-for="${f}"${s===f?'':' hidden'} style="margin-top:6px">${h}</div>`,i=(k,t,l,x)=>`<label class="sub" style="display:block;margin-bottom:4px">${l}<input type="${t}" data-rvf="${a.id}:${k}" value="${esc(rvVal(a,r,k))}" ${x||''} style="display:block;width:150px"></label>`;
  return g('cambia_fecha',i('fecha','date','Fecha nueva'))+g('cambia_cantidad',i('cantidad','number','Cantidad que entrega en fecha','min="1"')+i('fecha_resto','date','Fecha del resto'))+g('cambia_precio',i('precio','number','Precio unitario nuevo (USD)','min="0" step="0.01"'))+g('propone_material',`<label class="sub" style="display:block">Material propuesto<select data-rvf="${a.id}:material_codigo" style="display:block;max-width:220px">${MAT.map((m,j)=>L&&j===L.mat?'':`<option value="${m.c}"${String(rvVal(a,r,'material_codigo'))===m.c?' selected':''}>${m.c} · ${esc(m.d)}</option>`).join('')}</select></label>`)}
function rvExtra(id,acc){const v=k=>{const e=document.querySelector(`[data-rvf="${id}:${k}"]`);return e?String(e.value).trim():''};
  if(!document.querySelector(`[data-rvx="${id}"]`))return {};
  const a=AUDIT.find(q=>q.id===id),L=a&&a.pend&&getL(a.pend.line),x={},miss=()=>{toast('Completá los datos del cambio antes de aplicar');return null};
  if(acc==='cambia_fecha'){if(!v('fecha'))return miss();x.fecha=v('fecha')}
  else if(acc==='cambia_cantidad'){x.cantidad=+v('cantidad');if(!(x.cantidad>=1))return miss();if(L&&x.cantidad<L.cant){if(!v('fecha_resto'))return miss();x.fecha_resto=v('fecha_resto')}}
  else if(acc==='cambia_precio'){x.precio=+v('precio');if(!(x.precio>0))return miss()}
  else if(acc==='propone_material'){if(!v('material_codigo'))return miss();x.material_codigo=v('material_codigo')}
  return x}
document.addEventListener('change',e=>{const s=e.target.closest('[data-rvacc]');if(s){const id=s.dataset.rvacc;(RVD[id]=RVD[id]||{}).acc=s.value;document.querySelectorAll(`[data-rvx="${id}"]`).forEach(g=>{g.hidden=g.dataset.for!==s.value});return}
  const f=e.target.closest('[data-rvf]');if(f){const p=f.dataset.rvf.split(':');(RVD[p[0]]=RVD[p[0]]||{})[p[1]]=f.value}});
document.addEventListener('input',e=>{const f=e.target.closest('[data-rvf]');if(f){const p=f.dataset.rvf.split(':');(RVD[p[0]]=RVD[p[0]]||{})[p[1]]=f.value}});
function rBandeja(el){
  const rv=reviewItems();
  const ib=INBOX.slice().sort((a,b)=>b.ts-a.ts);
  const sent=COMMS.filter(c=>c.mail&&c.mail.estado!=='historico').sort((a,b)=>b.ts-a.ts).slice(0,12);
  el.innerHTML=`${intPanel()}
  ${apBlock()}
  <div class="blk"><div class="blk-h"><h3>Pendientes de revisión</h3><span class="s">Interpretaciones por debajo del umbral · más reciente primero</span></div>
   <div class="tw"><table class="tbl-wide"><thead><tr><th>Fecha</th><th>Decisión</th><th>Línea</th><th>Interpretación</th><th>Certeza</th><th>Por qué</th><th>Corregir</th><th></th></tr></thead><tbody>
   ${rv.map(a=>{const inb=INBOX.find(x=>x.id===a.pend.inb),r=inb&&(inb.res.find(x=>x.audit===a.id)||inb.res.find(x=>x.id===a.pend.line));const opts=inb&&(inb.con==='usuario'||inb.con==='comprador')?ACC_SOL:ACC_PROV;
     return `<tr><td class="code">${fdt(a.ts)}</td><td class="code">${a.id}</td><td>${lnk(a.pend.line)}<div class="sub">${inb?esc(inb.con==='usuario'?'Solicitante':inb.con==='logistica'?'Logística':inb.con==='comprador'?'Comprador':P(inb.prov).nom):''}</div></td>
     <td><b>${esc(r?r.label:a.accion)}</b>${inb?`<div class="sub">«${esc(inb.text.slice(0,110))}${inb.text.length>110?'…':''}»</div>`:''}</td><td>${certBar(a.certeza,a.umbral)}</td><td class="sub" style="max-width:260px">${esc(a.razon)}</td>
     <td><select data-rvacc="${a.id}" aria-label="Acción corregida">${opts.map(x=>`<option value="${x}"${rvSel(a,r)===x?' selected':''}>${ACC_L[x]}</option>`).join('')}</select>${opts===ACC_PROV?rvFields(a,r):''}</td>
     <td><div class="row" style="flex-wrap:nowrap"><button class="go sm hu" data-rvok="${a.id}">Aplicar</button><button class="go sm" data-rvno="${a.id}">Descartar</button></div></td></tr>`}).join('')||'<tr><td colspan="8" class="empty">No hay interpretaciones esperando revisión.</td></tr>'}
   </tbody></table></div></div>
  <div class="blk"><div class="blk-h"><h3>Respuestas recibidas</h3><span class="s">${ib.length} mensajes · más reciente primero</span></div>
   <div class="tw"><table class="tbl-wide"><thead><tr><th>Fecha</th><th>ID</th><th>Origen</th><th>De</th><th>Referencia</th><th>Interpretación por línea</th><th>Motor</th></tr></thead><tbody>
   ${ib.map(x=>`<tr><td class="code">${fdt(x.ts)}</td><td class="code">${x.id}</td><td>${esc(x.origen)}</td><td>${esc(x.con==='usuario'?'Solicitante':x.con==='logistica'?'Logística':x.con==='comprador'?'Comprador':P(x.prov).nom)}<div class="sub mono">${esc(x.from||'')}</div></td>
     <td><button class="lk" data-com="${x.ref}">${x.ref}</button>${x.com?` → <button class="lk" data-com="${x.com}">${x.com}</button>`:''}</td>
     <td>${x.res.map(r=>`<div class="ilr">${lnk(r.id)} <b>${esc(r.label)}</b> ${certBar(r.certeza)} ${decPill(r.dec)}</div>`).join('')}${x.resumen?`<div class="sub">${esc(x.resumen)}</div>`:''}</td>
     <td><span class="pill ${x.motor==='Claude'?'p-ag':x.motor==='Reglas'?'p-mu':'p-hu'}">${esc(x.motor)}</span>${x.ms?`<div class="sub">${x.ms} ms</div>`:''}</td></tr>`).join('')||'<tr><td colspan="7" class="empty">Todavía no llegaron respuestas. Cuando un proveedor responda un mail, aparece acá.</td></tr>'}
   </tbody></table></div></div>
  <div class="blk"><div class="blk-h"><h3>Mails enviados</h3><span class="s">Últimos 12 · más reciente primero</span><div class="r"><button class="go sm" data-v="comms">Ver todas las comunicaciones</button></div></div>
   <div class="tw"><table class="tbl-wide"><thead><tr><th>Fecha</th><th>ID</th><th>Para</th><th>Asunto</th><th>Estado</th><th></th></tr></thead><tbody>
   ${sent.map(c=>`<tr><td class="code">${fdt(c.ts)}</td><td><button class="lk" data-com="${c.id}">${c.id}</button></td><td>${esc(conTxt(c))}<div class="sub mono">${esc(c.mail.to)}</div></td><td>${esc(c.asunto||'')}</td><td>${mailPill(c)}${c.mail.err?`<div class="sub" style="color:var(--err)">${esc(c.mail.err)}</div>`:''}</td>
     <td>${['error','pendiente'].includes(c.mail.estado)?`<button class="go sm" data-resend="${c.id}">Reintentar</button>`:''}</td></tr>`).join('')||'<tr><td colspan="6" class="empty">Todavía no se envió ningún mail desde esta sesión.</td></tr>'}
   </tbody></table></div></div>`;
  $('#inbNow').onclick=()=>checkInbox(true);
}
const mailPill=c=>{const s=c.mail&&c.mail.estado;return s==='enviado'?`<span class="pill p-ok">Enviado</span>`:s==='historico'?'<span class="pill p-mu">Histórico</span>':s==='error'?'<span class="pill p-er">Error</span>':s==='pendiente'?'<span class="pill p-wn">Pendiente</span>':s==='aprobacion'?'<span class="pill p-hu">Espera aprobación</span>':s==='descartado'?'<span class="pill p-mu">Descartado</span>':s==='simulado'?'<span class="pill p-mu">Simulado</span>':'<span class="pill p-ag">Enviando…</span>'};
document.addEventListener('click',e=>{
  const ok=e.target.closest('[data-rvok]'),no=e.target.closest('[data-rvno]'),rs=e.target.closest('[data-resend]');
  const apk=e.target.closest('[data-apok]'),apn=e.target.closest('[data-apno]');if(apk||apn){const c=getC((apk||apn).dataset.apok||(apk||apn).dataset.apno);if(!c||!c.mail||c.mail.estado!=='aprobacion')return;if(apk){c.mail.estado='en cola';c.entrega='En cola';audit({actor:'humano',who:perfil(),accion:'Aprobó el envío de '+c.id,lineas:c.lineas,resultado:'Aprobada',com:c.id});sendMail(c,true)}else{c.mail.estado='descartado';c.entrega='Descartado';audit({actor:'humano',who:perfil(),accion:'Descartó el envío de '+c.id,lineas:c.lineas,resultado:'Descartada',com:c.id})}save();renderAll();return}
  if(ok){const id=ok.dataset.rvok,s=document.querySelector(`[data-rvacc="${id}"]`),acc=s&&s.value,x=rvExtra(id,acc);if(x===null)return;resolveReview(id,true,acc,x);delete RVD[id];toast('Interpretación aplicada');renderAll();return}
  if(no){resolveReview(no.dataset.rvno,false);toast('Interpretación descartada');renderAll();return}
  if(rs){const c=getC(rs.dataset.resend);if(c)sendMail(c,true);return}
});

/* canal con solicitantes */
let SOLSEL=null;
function rSolic(el){
  const ls=LINES.filter(L=>L.consulta||L.compDec).sort((a,b)=>{const ta=Math.max(+new Date((a.compDec||a.consulta).ts),a.consulta?+new Date(a.consulta.ts):0),tb=Math.max(+new Date((b.compDec||b.consulta).ts),b.consulta?+new Date(b.consulta.ts):0);return (!!b.cambio-!!a.cambio)||tb-ta});
  if(SOLSEL&&!ls.some(L=>L.id===SOLSEL))SOLSEL=null;if(!SOLSEL&&ls.length)SOLSEL=ls[0].id;
  const L=SOLSEL&&getL(SOLSEL);
  const t0=L?Math.min(...[L.compDec,L.consulta].filter(Boolean).map(d=>+new Date(d.ts)))-6e4:0;
  const th=L?COMMS.filter(c=>c.lineas.includes(L.id)&&+c.ts>=t0&&c.canal!=='API logística').sort((a,b)=>a.ts-b.ts):[];
  const est=x=>x.cambio?'<span class="pill p-wn">Abierto</span>':'<span class="pill p-mu">Resuelto</span>';
  el.innerHTML=`<div class="split">
   <div class="plist">${ls.map(x=>`<button class="pbtn${x.id===SOLSEL?' on':''}" data-solsel="${x.id}"><b>${x.oc}/${x.pos} · ${esc(P(x.prov).nom)}</b><span class="sub">${esc((x.consulta||{}).campo||(x.cambio&&x.cambio.campo)||'Cambio')}</span><span class="row">${est(x)} <span class="sub">Compras</span>${decPillO(x.compDec)}${x.consulta?` <span class="sub">Solic.</span>${decPillO(x.consulta)}`:''}</span></button>`).join('')||'<div class="empty">No hay cambios a decidir. Aparecen cuando un proveedor propone otra fecha, cantidad, precio o material.</div>'}</div>
   <div class="main">${L?`
    <div class="blk"><div class="blk-h"><h3>${L.oc}/${L.pos} · ${esc(MAT[L.mat].d)}</h3><span class="s">${esc(P(L.prov).nom)} · SOLPED ${L.solped}</span><div class="r">${est(L)}<button class="go sm" data-open="${L.id}">Abrir línea</button></div></div>
     ${L.cambio?`<div class="alertbox wn"><div><b>Propuesta del proveedor:</b> ${esc(L.cambio.campo)} ${esc(L.cambio.de)} → <b>${esc(L.cambio.a)}</b></div></div>`:''}
     <div class="facts"><div><span>Compras · ${esc(L.compr)}</span><b>${decPillO(L.compDec)}</b><span class="sub">${L.compDec&&L.compDec.comentario?'«'+esc(L.compDec.comentario.slice(0,120))+'»':L.compDec?'Pedido '+fdt(new Date(L.compDec.ts)):''}</span></div>
      <div><span>Solicitante · ${esc(L.solic.n)}</span><b>${L.consulta?decPillO(L.consulta):'<span class="pill p-mu">No aplica</span>'}</b><span class="sub">${L.consulta&&L.consulta.comentario?'«'+esc(L.consulta.comentario.slice(0,120))+'»':L.consulta?'Pedido '+fdt(new Date(L.consulta.ts)):'Cambio comercial: decide Compras'}</span></div>
      <div><span>Regla</span><b>${L.consulta?'Aprueban los dos o se rechaza':'Decide Compras'}</b><span class="sub">Recordatorio a las ${CFG.td[0]} h · jefe de Compras a las ${CFG.td[1]} h</span></div></div></div>
    <div class="blk"><div class="blk-h"><h3>Mails del circuito</h3><span class="s">${th.length} mensajes · en orden cronológico</span></div>
     <ol class="tl chat">${th.map(c=>`<li class="msg ${c.dir}"><span class="av ${c.quien}">${AVI[c.quien]}</span><div class="bub"><div class="h"><span class="pill rol">${c.dir==='out'?'PARA: ':'DE: '}${esc(ROL[c.con]||'')}</span><b>${esc(c.quien==='agente'?agN(c.ag||agOf(c)):c.quien==='solicitante'?L.solic.n:c.quien==='humano'?(c.autor||c.contacto.n):c.quien==='proveedor'?c.contacto.n:ACTOR[c.quien])}</b>${dirTag(c)}<span class="mono">${fdt(c.ts)}</span><button class="lk" data-com="${c.id}">${c.id}</button>${c.mail?mailPill(c):''}</div>${c.asunto?`<p><b>${esc(c.asunto)}</b></p>`:''}<p>${esc(c.txt)}</p>${c.res[L.id]?(()=>{const x=c.inb&&INBOX.find(i=>i.id===c.inb),r=x&&x.res.find(y=>y.id===L.id);return `<div class="resl">Interpretación: <span>${esc(c.res[L.id])}</span>${r?' '+certBar(r.certeza)+' '+decPill(r.dec):''}</div>`})():''}</div></li>`).join('')}</ol></div>
    ${L.cambio?`<details class="blk"><summary><b>Registrar una respuesta recibida por otro medio</b> <span class="sub">Excepcional: solo si alguien respondió por teléfono o WhatsApp en lugar de por mail</span></summary>
      <div class="fm2" style="margin-top:10px"><label>Quién responde<select id="spWho"><option value="comp">Compras · ${esc(L.compr)}</option>${L.consulta?`<option value="sol">Solicitante · ${esc(L.solic.n)}</option>`:''}</select></label></div>
      <textarea id="spTxt" style="min-height:70px;margin-top:8px" placeholder="Lo que dijo, textual"></textarea>
      <div class="acts" style="margin-top:8px"><button class="go hu" data-spans="aprueba">Aprueba</button><button class="go dan" data-spans="rechaza">Rechaza</button><button class="go" data-spans="consulta">Pregunta al proveedor</button></div></details>`:''}`:'<div class="empty">Elegí un cambio.</div>'}</div></div>`;
  if(!L)return;
  el.querySelectorAll('[data-spans]').forEach(b=>b.onclick=()=>{
    const acc=b.dataset.spans,who=$('#spWho').value,txt=$('#spTxt').value.trim()||({aprueba:'Aprueba.',rechaza:'Rechaza.',consulta:'Necesita más información.'})[acc];
    const con=who==='sol'?'usuario':'comprador';
    const c=COMMS.filter(x=>x.con===con&&x.dir==='out'&&x.lineas.includes(L.id)).sort((a,b)=>b.ts-a.ts)[0];if(!c){toast('No hay un mail previo a esa persona');return}
    processIncoming({text:txt,from:'',subject:'Re: '+c.asunto,origen:'Registro manual · '+perfil(),canal:'Teléfono / otro'},c,{forced:{motor:'Manual',resumen:'Respuesta registrada a mano.',lineas:c.lineas.map(id=>({id,accion:id===L.id?acc:'consulta',comentario:txt,certeza:100,razon:'Registrada por '+perfil()+'.'}))}}).then(()=>{toast('Respuesta registrada');renderAll()});
  });
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-solsel]');if(b){SOLSEL=b.dataset.solsel;rSolic($('#v-solicitantes'))}});

/* trazabilidad */
let FA={q:'',ag:'',res:'',cert:''};
function rAudit(el){
  const rows=AUDIT.filter(a=>{
    if(FA.ag){if(FA.ag==='__humano'){if(a.actor!=='humano'&&a.actor!=='solicitante')return false}else if(FA.ag==='__sistema'){if(a.actor!=='sistema')return false}else if(a.ag!==FA.ag)return false}
    if(FA.res==='rev'&&!(a.pend))return false;if(FA.res==='auto'&&!/automáticamente/.test(a.resultado))return false;
    if(FA.cert==='bajo'&&!(a.certeza!=null&&a.umbral!=null&&a.certeza<a.umbral))return false;if(FA.cert==='con'&&a.certeza==null)return false;
    if(FA.q){const q=FA.q.toLowerCase();if(!(a.id+' '+a.accion+' '+a.razon+' '+a.lineas.join(' ')+' '+(a.who||'')+' '+(a.com||'')).toLowerCase().includes(q))return false}
    return true}).sort((a,b)=>b.ts-a.ts);
  const sh=rows.slice(0,300);
  el.innerHTML=`<div class="blk"><div class="flt">
    <input type="search" id="aq" placeholder="Buscar acción, línea, DEC, COM" value="${esc(FA.q)}" aria-label="Buscar">
    <select id="aag" aria-label="Quién"><option value="">Todos los actores</option>${CFG.agentes.map(a=>`<option value="${a.id}"${FA.ag===a.id?' selected':''}>${esc(a.n)}</option>`).join('')}<option value="__humano"${FA.ag==='__humano'?' selected':''}>Personas (usuarios y solicitantes)</option><option value="__sistema"${FA.ag==='__sistema'?' selected':''}>Sistema</option></select>
    <select id="ares" aria-label="Resultado"><option value="">Todos los resultados</option><option value="auto"${FA.res==='auto'?' selected':''}>Ejecutadas automáticamente</option><option value="rev"${FA.res==='rev'?' selected':''}>Pasaron por revisión</option></select>
    <select id="acert" aria-label="Certeza"><option value="">Cualquier certeza</option><option value="con"${FA.cert==='con'?' selected':''}>Con certeza calculada</option><option value="bajo"${FA.cert==='bajo'?' selected':''}>Por debajo del umbral</option></select>
    <span class="sub" style="margin-left:auto">${rows.length} de ${AUDIT.length} registros${rows.length>300?' · se muestran 300':''}</span></div>
   <div class="tw"><table class="tbl-wide"><thead><tr><th>Fecha</th><th>ID</th><th>Quién</th><th>Acción</th><th>Líneas</th><th>Certeza</th><th>Modo</th><th>Resultado</th><th>Fundamento</th></tr></thead><tbody>
   ${sh.map(a=>`<tr><td class="code">${a.sim?esc(a.sim):fdt(a.ts)}</td><td class="code">${a.id}</td>
     <td>${a.actor==='agente'?`<span class="pill p-ag">${esc(agN(a.ag))}</span>`:a.actor==='humano'?`<span class="pill p-hu">${esc(a.who||'Usuario')}</span>`:a.actor==='solicitante'?'<span class="pill p-hu">Solicitante</span>':a.actor==='proveedor'?'<span class="pill p-pv">Proveedor</span>':a.actor==='logistica'?'<span class="pill p-ac">Logística</span>':'<span class="pill p-sy">Sistema</span>'}</td>
     <td>${esc(a.accion)}${a.com?` <button class="lk" data-com="${a.com}">${a.com}</button>`:''}</td>
     <td>${a.lineas.slice(0,3).map(lnk).join(' ')}${a.lineas.length>3?` <span class="sub">+${a.lineas.length-3}</span>`:''}</td>
     <td>${certBar(a.certeza,a.umbral)}${a.umbral!=null&&a.certeza!=null?`<div class="sub">umbral ${a.umbral}%</div>`:''}</td>
     <td class="sub">${a.actor==='agente'?({auto:'Autónomo',aprob:'Con aprobación',off:'Apagado'}[a.modo]||'—'):'Manual'}</td>
     <td>${/automáticamente/.test(a.resultado)?`<span class="pill p-ok">${esc(a.resultado)}</span>`:/revisión/.test(a.resultado)?`<span class="pill p-wn">${esc(a.resultado)}</span>`:/Error|Descartada/.test(a.resultado)?`<span class="pill p-er">${esc(a.resultado)}</span>`:`<span class="pill p-mu">${esc(a.resultado)}</span>`}${a.pend&&a.pend.done?`<div class="sub">${esc(a.pend.by||'')} · ${a.pend.at?fdt(a.pend.at):''}</div>`:''}</td>
     <td class="sub" style="max-width:300px">${esc(a.razon)}${a.motor?` · motor ${esc(a.motor)}`:''}${a.entrada?`<details><summary>Texto analizado</summary><p style="white-space:pre-line;margin:4px 0 0">${esc(a.entrada)}</p></details>`:''}</td></tr>`).join('')||'<tr><td colspan="9" class="empty">Sin registros con estos filtros.</td></tr>'}
   </tbody></table></div></div>
  <div class="note">Cada decisión de un agente queda con su certeza, el umbral vigente en ese momento, el modo de trabajo, el texto que analizó y el fundamento. Las acciones de personas quedan con nombre de perfil y hora. Ningún registro se edita ni se borra.</div>`;
  const bind=(id,k,evn)=>$(id).addEventListener(evn,e=>{FA[k]=e.target.value;const pos=e.target.selectionStart;rAudit(el);if(id==='#aq'){const q=$('#aq');q.focus();q.setSelectionRange(pos,pos)}});
  bind('#aq','q','input');bind('#aag','ag','change');bind('#ares','res','change');bind('#acert','cert','change');
}
function agStats(id){const r=AUDIT.filter(a=>a.ag===id&&a.actor==='agente');const c=r.filter(a=>a.certeza!=null);
  return {n:r.length,auto:r.filter(a=>/automáticamente/.test(a.resultado)).length,rev:r.filter(a=>a.pend).length,prom:c.length?Math.round(c.reduce((s,a)=>s+a.certeza,0)/c.length):null}}

/* ---------- decisión de cambios: comprador + solicitante, todo por mail ---------- */
const ROL={proveedor:'PROVEEDOR',usuario:'SOLICITANTE',comprador:'COMPRADOR',logistica:'LOGÍSTICA',jefe:'JEFE DE COMPRAS'};
const needSol=L=>!!(L.cambio&&(['fecha','cantidad','material'].includes(L.cambio.tipo)||(L.cambio.tipo==='opciones'&&L.cambio.opciones.some(o=>['fecha','cantidad','material'].includes(o.tipo)))));
const hasOps=L=>!!(L.cambio&&L.cambio.tipo==='opciones');
const uniqL=Ls=>Ls.filter((L,i,a)=>a.findIndex(x=>x.id===L.id)===i);
function propTxt(L,ind){ind=ind||'  ';return hasOps(L)?`${ind}El proveedor ofrece ${L.cambio.opciones.length} alternativas (elegí una):\n${L.cambio.opciones.map(o=>`${ind}  Opción ${o.k}: ${opTxt(L,o)}`).join('\n')}`:`${ind}Propuesta: ${L.cambio.campo} ${L.cambio.de} → ${L.cambio.a}`}
const askTxt=Ls=>uniqL(Ls).some(hasOps)?`Respondé este mail con APRUEBO ${uniqL(Ls).find(hasOps).cambio.opciones.map(o=>o.k).join(', APRUEBO ')} o RECHAZO${uniqL(Ls).length>1?' para cada posición':''}`:`Respondé este mail con APRUEBO o RECHAZO${uniqL(Ls).length>1?' para cada posición':''}`;
const decTxt=s=>({pendiente:'esperando respuesta',aprobada:'aprobó',rechazada:'rechazó',consulta:'pidió más información'})[s]||'—';
const decPillO=d=>d?decPillS(d.estado)+(d.opcion?` <span class="pill p-ac">Opción ${d.opcion}</span>`:''):decPillS(null);
const decPillS=s=>({pendiente:'<span class="pill p-wn">Esperando</span>',aprobada:'<span class="pill p-ok">Aprobó</span>',rechazada:'<span class="pill p-er">Rechazó</span>',consulta:'<span class="pill p-ac">Preguntó</span>'})[s]||'<span class="pill p-mu">No aplica</span>';
const cambioLn=L=>`• ${L.oc}/${L.pos} · ${MAT[L.mat].c} ${MAT[L.mat].d} · ${num(L.cant)} ${MAT[L.mat].um} · entrega ${fd(dOff(L.off))}\n${propTxt(L)}`;
const ctoSol=L=>({n:L.solic.n,a:L.solic.a,mail:L.solic.mail});

function escalarCambios(Ls,o){
  o=o||{};
  Object.entries(groupBy(uniqL(Ls).filter(L=>L.cambio),L=>L.compr)).forEach(([cp,ls])=>{
    const c=comm({ts:o.ts,sim:o.sim,quien:'agente',ag:'escala',dir:'out',con:'comprador',prov:ls[0].prov,contacto:{n:cp},canal:'Mail interno',
      asunto:`Cambio de condiciones a decidir · ${ls.length>1?ls.length+' líneas':ls[0].oc+'/'+ls[0].pos}`,
      txt:`Hola ${first(cp)},\n\n${P(ls[0].prov).nom} propone cambios que el agente no puede aceptar por su cuenta:\n${ls.map(L=>cambioLn(L)+(needSol(L)?`\n  Solicitante ${L.solic.n}: se le consulta en paralelo.`:'\n  Cambio comercial: decide solo Compras.')).join('\n')}\n\n${askTxt(ls)} y, si querés, un comentario. Si tenés una pregunta para el proveedor, escribila y se la hacemos llegar.\n\nRegla: el cambio se acepta solo si lo aprueban Compras${ls.some(needSol)?' y el solicitante':''}. Si cualquiera lo rechaza, se le pide al proveedor mantener lo pactado.`,
      lineas:ls,razon:'El agente nunca acepta un cambio en nombre del cliente: pide la decisión al comprador.'});
    ls.forEach(L=>{L.compDec={estado:'pendiente',ts:c.ts,com:c.id,rec:0,seed:SEEDING}});
  });
}
function consultarSolicitante(Ls,o){
  o=o||{};const out=[];
  Object.values(groupBy(uniqL(Ls).filter(L=>L.cambio),L=>L.solic.n)).forEach(ls=>{
    const s=ls[0].solic,mat=ls.some(L=>L.cambio.tipo==='material'||(hasOps(L)&&L.cambio.opciones.some(o=>o.tipo==='material')));
    const c=comm({ts:o.ts,sim:o.sim,quien:o.quien||'agente',autor:o.autor,ag:'solicitante',dir:'out',con:'usuario',prov:ls[0].prov,contacto:ctoSol(ls[0]),canal:'Mail',
      asunto:`Cambio a validar en tu pedido · ${ls.length>1?ls.length+' líneas':'SOLPED '+ls[0].solped}`,
      txt:o.txt||`Hola ${first(s.n)},\n\nEl proveedor propone ${ls.length>1?'cambios':'un cambio'} sobre material que pediste:\n${ls.map(L=>`• SOLPED ${L.solped} → ${L.tipo} ${L.oc}/${L.pos} (${P(L.prov).nom})\n  Hoy: ${MAT[L.mat].c} ${MAT[L.mat].d} · ${num(L.cant)} ${MAT[L.mat].um} · entrega ${fd(dOff(L.off))}\n${propTxt(L)}`).join('\n')}\n\n${mat?'Si elegís un material distinto, necesitamos tu validación técnica.\n':''}${askTxt(ls)} y, si querés, un comentario. Si tenés una pregunta para el proveedor, escribila y se la hacemos llegar.\n\nRegla: el cambio se acepta solo si lo aprueban vos y Compras.`,
      lineas:ls,razon:'El cambio afecta fecha, cantidad o material de lo que pidió el solicitante.'});
    ls.forEach(L=>{L.consulta={estado:'pendiente',ts:c.ts,com:c.id,campo:L.cambio.campo,rec:0,seed:SEEDING};ev(L,`Consulta enviada al solicitante ${s.n} (${c.id}).`,{quien:'agente',ag:'solicitante',ts:c.ts,noAudit:true})});
    out.push(c);
  });
  return out;
}
function applyDecision(rol,L,r,cid){
  const k=rol==='sol'?'consulta':'compDec',who=rol==='sol'?`Solicitante ${L.solic.n}`:`Comprador ${L.compr}`;
  if(!L[k])L[k]={estado:'pendiente',ts:new Date(),rec:0};
  const est=r.accion==='aprueba'?'aprobada':r.accion==='rechaza'?'rechazada':'consulta';
  const op=r.opcion?String(r.opcion).trim().toUpperCase().slice(0,1):null;
  Object.assign(L[k],{estado:est,resp:r.ts||new Date(),comentario:r.comentario||'',opcion:hasOps(L)&&op&&L.cambio.opciones.some(o=>o.k===op)?op:null});
  ev(L,`${who}: ${est==='aprobada'?'aprueba':est==='rechazada'?'rechaza':'pregunta sobre'} el cambio${L.cambio?(hasOps(L)?(L[k].opcion?' (opción '+L[k].opcion+')':' (sin indicar opción)'):' de '+L.cambio.campo.toLowerCase()):''}${r.comentario?` · «${String(r.comentario).slice(0,160)}»`:''} (${cid}).`,{quien:rol==='sol'?'solicitante':'humano',who:rol==='sol'?null:L.compr,ts:r.ts,noAudit:true});
  if(!L.cambio)return;
  if(est==='consulta'){preguntarProveedor(L,rol,r.comentario||'',r.ts);return}
  resolverCambio(L,{ts:r.ts,ultimo:rol});
}
function pendRev(L,con){return AUDIT.some(a=>a.pend&&!a.pend.done&&a.pend.line===L.id&&(INBOX.find(x=>x.id===a.pend.inb)||{}).con===con)}
function resolverCambio(L,o){
  o=o||{};if(!L.cambio)return;
  const ns=needSol(L),s=L.consulta&&L.consulta.estado,cp=L.compDec&&L.compDec.estado;
  if(cp==='rechazada'||(ns&&s==='rechazada'))return rechazarCambio(L,{quien:'agente',ts:o.ts,por:cp==='rechazada'?'comprador':'solicitante'});
  if(cp==='aprobada'&&(!ns||s==='aprobada')){
    if(!hasOps(L))return aceptarCambio(L,{quien:'agente',ts:o.ts});
    const oc=L.compDec&&L.compDec.opcion,os=ns&&L.consulta?L.consulta.opcion:null;
    const pick=!ns?oc:(oc&&os?(oc===os?oc:null):(oc||os));
    if(pick)return aceptarCambio(L,{quien:'agente',ts:o.ts,opcion:pick});
    const opsT=L.cambio.opciones.map(x=>`  Opción ${x.k}: ${opTxt(L,x)}`).join('\n');
    if(oc&&os&&oc!==os){
      comm({ts:o.ts,quien:'agente',ag:'escala',dir:'out',con:'comprador',prov:L.prov,contacto:{n:L.compr},canal:'Mail interno',asunto:`Elegir una alternativa · ${L.oc}/${L.pos}`,txt:`Hola ${first(L.compr)},\n\nVos elegiste la opción ${oc} y el solicitante ${L.solic.n} la opción ${os}${L.consulta.comentario?` («${L.consulta.comentario.slice(0,140)}»)`:''}:\n${opsT}\n\nPara avanzar tienen que coincidir. Respondé este mail con APRUEBO y la opción que va (por ejemplo APRUEBO ${os}). Se la confirmamos al solicitante.`,lineas:[L],razon:'Compras y el solicitante eligieron alternativas distintas.'});
      L.compDec.estado='pendiente';L.compDec.opcion=null;
      ev(L,`Compras eligió la opción ${oc} y el solicitante la ${os}: se pide a Compras que defina.`,{quien:'agente',ag:'escala',ts:o.ts,razon:'Las elecciones no coinciden.'});return;
    }
    comm({ts:o.ts,quien:'agente',ag:'escala',dir:'out',con:'comprador',prov:L.prov,contacto:{n:L.compr},canal:'Mail interno',asunto:`¿Qué alternativa va? · ${L.oc}/${L.pos}`,txt:`Hola ${first(L.compr)},\n\nEl cambio está aprobado pero nadie indicó qué alternativa:\n${opsT}\n\nRespondé este mail con APRUEBO ${L.cambio.opciones.map(x=>x.k).join(' o APRUEBO ')}.`,lineas:[L],razon:'Falta indicar la alternativa elegida.'});
    L.compDec.estado='pendiente';return;
  }
  if(!o.ultimo)return;
  const faltaComp=cp!=='aprobada',faltaSol=ns&&s!=='aprobada';
  if(faltaComp&&o.ultimo==='sol'&&!pendRev(L,'comprador')&&!(L.compDec&&L.compDec.falta&&L.compDec.estado==='pendiente')){const c=comm({ts:o.ts,quien:'agente',ag:'escala',dir:'out',con:'comprador',prov:L.prov,contacto:{n:L.compr},canal:'Mail interno',asunto:`Falta tu decisión · ${L.oc}/${L.pos}`,
      txt:`Hola ${first(L.compr)},\n\nEl solicitante ${L.solic.n} ya aprobó este cambio${L.consulta.comentario?` («${L.consulta.comentario.slice(0,160)}»)`:''}:\n${cambioLn(L)}\n\nFalta tu decisión. ${askTxt([L])}.`,lineas:[L],razon:'Una de las dos partes ya aprobó: se pide la decisión pendiente.'});
    L.compDec=Object.assign(L.compDec||{},{estado:'pendiente',com:c.id,ts:c.ts,rec:0,seed:SEEDING,falta:true})}
  if(faltaSol&&o.ultimo==='comp'&&!pendRev(L,'usuario')&&!(L.consulta&&L.consulta.falta&&L.consulta.estado==='pendiente')){const c=comm({ts:o.ts,quien:'agente',ag:'solicitante',dir:'out',con:'usuario',prov:L.prov,contacto:ctoSol(L),canal:'Mail',asunto:`Falta tu validación · SOLPED ${L.solped}`,
      txt:`Hola ${first(L.solic.n)},\n\nCompras ya aprobó este cambio sobre lo que pediste:\n${cambioLn(L)}\n\nFalta tu validación. ${askTxt([L])}.`,lineas:[L],razon:'Una de las dos partes ya aprobó: se pide la decisión pendiente.'});
    L.consulta=Object.assign(L.consulta||{campo:L.cambio.campo},{estado:'pendiente',com:c.id,ts:c.ts,rec:0,seed:SEEDING,falta:true})}
}
function aceptarCambio(L,o){
  o=o||{};let cb=L.cambio;if(!cb)return;const Pv=P(L.prov),c=Pv.contactos[0],hum=o.quien==='humano';
  if(cb.tipo==='opciones'){const op=cb.opciones.find(x=>x.k===o.opcion)||cb.opciones[0];ev(L,`Se elige la opción ${op.k}: ${opTxt(L,op)}.`,{quien:hum?'humano':'agente',who:hum?perfil():null,ag:'escala',ts:o.ts,noAudit:hum});L.cambio=cb=Object.assign({},op,{com:cb.com,opcion:op.k})}
  ev(L,hum?`${perfil()} acepta el cambio en ${cb.campo} por intervención manual: ${cb.a}.`:`Cambio aceptado: aprobaron Compras${needSol(L)?' y el solicitante':''}. ${cb.campo}: ${cb.a}.`,hum?{quien:'humano',who:perfil()}:{quien:'agente',ag:'escala',ts:o.ts,razon:'Regla de decisión: todas las partes requeridas aprobaron.'});
  if(cb.tipo==='material'&&cb.mat!=null){L.matPrev=L.mat;L.mat=cb.mat;ev(L,`Material actualizado en la línea: ${cb.de} → ${cb.a}. Requiere modificar la posición de la OC en el ERP.`,{quien:'sistema',ts:o.ts})}
  if(cb.cant)L.cant=cb.cant;if(cb.dias)L.off+=cb.dias;if(cb.precio)L.precio=cb.precio;
  if(cb.parcial){const rest=L.cant-cb.parcial;L.cant=cb.parcial;pushLine({oc:L.oc,pos:L.pos+1,tipo:L.tipo,prov:L.prov,mat:L.mat,cant:rest,off:cb.restoOff!=null?cb.restoOff:L.off+15,origen:'Cambio aceptado',solped:L.solped})}
  comm({ts:o.ts,quien:'agente',ag:'escala',dir:'out',con:'proveedor',prov:L.prov,contacto:c,canal:'Mail',asunto:`Cambio aceptado · ${L.oc}/${L.pos}`,txt:`Hola ${first(c.n)},\n\nPor la ${L.oc}/${L.pos} aceptamos la nueva condición:\n• ${cb.campo}: ${cb.a}\n\nQuedamos a la espera del material en esas condiciones.`,lineas:[L],razon:'Se comunica la decisión al proveedor.'});
  if(L.consulta)comm({ts:o.ts,quien:'agente',ag:'solicitante',dir:'out',con:'usuario',prov:L.prov,contacto:ctoSol(L),canal:'Mail',asunto:`Cambio confirmado · ${L.oc}/${L.pos}`,txt:`Hola ${first(L.solic.n)},\n\nSe aceptó el cambio en la ${L.oc}/${L.pos} (SOLPED ${L.solped}):\n• ${cb.campo}: ${cb.de} → ${cb.a}\n\nNo hace falta que hagas nada. Te avisamos cuando esté listo para retiro.`,lineas:[L],razon:'Cierre del circuito con el solicitante.'});
  if(L.compDec)comm({ts:o.ts,quien:'agente',ag:'escala',dir:'out',con:'comprador',prov:L.prov,contacto:{n:L.compr},canal:'Mail interno',asunto:`Cambio aceptado · ${L.oc}/${L.pos}`,txt:`Hola ${first(L.compr)},\n\nSe aceptó el cambio en la ${L.oc}/${L.pos}:\n• ${cb.campo}: ${cb.de} → ${cb.a}\n${cb.tipo==='material'?'\nAcción pendiente en el ERP: modificar el material de la posición de la OC.\n':cb.precio||cb.cant||cb.parcial?'\nAcción pendiente en el ERP: actualizar la posición de la OC.\n':''}\nYa se le avisó al proveedor${L.consulta?' y al solicitante':''}.`,lineas:[L],razon:'Cierre del circuito con Compras.'});
  L.cambio=null;if(L.consulta)L.consulta.cerrada=true;if(L.compDec)L.compDec.cerrada=true;L.pregunta=null;L.estado='confirmada';
  if(diffs(L).length){L.diff=true;INFORMED.add(L.id)}
}
function rechazarCambio(L,o){
  o=o||{};const cb=L.cambio;if(!cb)return;const Pv=P(L.prov),c=Pv.contactos[0],M=MAT[L.mat],hum=o.quien==='humano';
  const por=hum?perfil():o.por==='comprador'?`Compras (${L.compr})`:`el solicitante (${L.solic.n})`;
  const com=o.por==='comprador'?(L.compDec&&L.compDec.comentario):(L.consulta&&L.consulta.comentario);
  ev(L,hum?`${perfil()} rechaza el cambio en ${cb.campo} por intervención manual.`:`Cambio rechazado por ${por}. Se pide al proveedor mantener lo pactado.`,hum?{quien:'humano',who:perfil()}:{quien:'agente',ag:'escala',ts:o.ts,razon:'Regla de decisión: un rechazo de cualquiera de las partes prevalece.'});
  comm({ts:o.ts,quien:'agente',ag:'escala',dir:'out',con:'proveedor',prov:L.prov,contacto:c,canal:'Mail',asunto:`Cambio no aceptado · ${L.oc}/${L.pos}`,txt:`Hola ${first(c.n)},\n\nPor la ${L.oc}/${L.pos} no podemos aceptar ${cb.campo.toLowerCase()} ${cb.a}. Necesitamos mantener lo pactado: ${M.c} ${M.d}, ${num(L.cant)} ${M.um}, entrega ${fd(dOff(L.off))}, ${usd(L.precio)}.\n\n¿Podés confirmarlo o proponer otra alternativa?`,lineas:[L],razon:'Se comunica el rechazo al proveedor y se renegocia.'});
  if(L.consulta)comm({ts:o.ts,quien:'agente',ag:'solicitante',dir:'out',con:'usuario',prov:L.prov,contacto:ctoSol(L),canal:'Mail',asunto:`Cambio rechazado · ${L.oc}/${L.pos}`,txt:`Hola ${first(L.solic.n)},\n\nEl cambio propuesto en la ${L.oc}/${L.pos} (${cb.campo}: ${cb.de} → ${cb.a}) fue rechazado por ${o.por==='solicitante'?'vos':por}${com&&o.por!=='solicitante'?` («${com.slice(0,160)}»)`:''}. Le pedimos al proveedor mantener lo pactado y te avisamos novedades.`,lineas:[L],razon:'Cierre del circuito con el solicitante.'});
  if(L.compDec)comm({ts:o.ts,quien:'agente',ag:'escala',dir:'out',con:'comprador',prov:L.prov,contacto:{n:L.compr},canal:'Mail interno',asunto:`Cambio rechazado · ${L.oc}/${L.pos}`,txt:`Hola ${first(L.compr)},\n\nEl cambio en la ${L.oc}/${L.pos} (${cb.campo}: ${cb.de} → ${cb.a}) fue rechazado por ${o.por==='comprador'?'vos':por}${com&&o.por!=='comprador'?` («${com.slice(0,160)}»)`:''}. Ya le pedimos al proveedor mantener lo pactado; el agente sigue la renegociación.`,lineas:[L],razon:'Cierre del circuito con Compras.'});
  L.cambio=null;if(L.consulta)L.consulta.cerrada=true;if(L.compDec)L.compDec.cerrada=true;L.pregunta=null;L.estado='gestion';
}
function preguntarProveedor(L,rol,q,ts){
  const c=P(L.prov).contactos[0],r=rol==='sol'?'el solicitante':'Compras';
  const cm=comm({ts,quien:'agente',ag:'escala',dir:'out',con:'proveedor',prov:L.prov,contacto:c,canal:'Mail',asunto:`Consulta sobre tu propuesta · ${L.oc}/${L.pos}`,
    txt:`Hola ${first(c.n)},\n\nSobre tu propuesta para la ${L.oc}/${L.pos} (${L.cambio.campo}: ${L.cambio.a}), ${r} pregunta:\n«${q||'¿Podés ampliar la información de la propuesta?'}»\n\n¿Nos respondés? Se lo hacemos llegar.`,lineas:[L],razon:`Pregunta de ${r} reenviada al proveedor.`});
  L.pregunta={rol,ts:cm.ts,com:cm.id,q};
}
function responderPregunta(L,cid){
  const q=L.pregunta;if(!q)return;const cin=getC(cid),txt=cin?cin.txt:'';L.pregunta=null;
  if(q.rol==='sol'){const c=comm({quien:'agente',ag:'solicitante',dir:'out',con:'usuario',prov:L.prov,contacto:ctoSol(L),canal:'Mail',asunto:`Respuesta del proveedor · SOLPED ${L.solped}`,
      txt:`Hola ${first(L.solic.n)},\n\nRespuesta de ${P(L.prov).nom} a tu pregunta («${q.q.slice(0,160)}»):\n«${txt.slice(0,600)}»\n\nCambio propuesto:\n${cambioLn(L)}\n\n¿Lo aprobás? ${askTxt([L])}.`,lineas:[L],razon:'Se reenvía la respuesta del proveedor a quien preguntó.'});
    Object.assign(L.consulta,{estado:'pendiente',com:c.id,ts:c.ts,rec:0,seed:SEEDING})}
  else{const c=comm({quien:'agente',ag:'escala',dir:'out',con:'comprador',prov:L.prov,contacto:{n:L.compr},canal:'Mail interno',asunto:`Respuesta del proveedor · ${L.oc}/${L.pos}`,
      txt:`Hola ${first(L.compr)},\n\nRespuesta de ${P(L.prov).nom} a tu pregunta («${q.q.slice(0,160)}»):\n«${txt.slice(0,600)}»\n\nCambio propuesto:\n${cambioLn(L)}\n\n¿Lo aprobás? ${askTxt([L])}.`,lineas:[L],razon:'Se reenvía la respuesta del proveedor a quien preguntó.'});
    Object.assign(L.compDec,{estado:'pendiente',com:c.id,ts:c.ts,rec:0,seed:SEEDING})}
}
function lineaCaida(L,cid){
  const Pv=P(L.prov),M=MAT[L.mat],cin=getC(cid),mot=cleanReply(cin?cin.txt:'').replace(/\s+/g,' ').trim().slice(0,300);
  const prev=L.estado;L.estado='caida';L.caida={ts:new Date(),com:cid,motivo:mot,prev};
  if(L.cambio){L.cambio=null;if(L.consulta)L.consulta.cerrada=true;if(L.compDec)L.compDec.cerrada=true}
  const nuevo=!Pv.conflicto;Pv.conflicto=Pv.conflicto||{ts:new Date(),motivo:'No entrega',com:cid};
  ev(L,`${Pv.nom} informa que no va a entregar (${cid}). La línea se cae.`,{quien:'agente',ag:'interprete',noAudit:true});
  ev(L,`${Pv.nom} queda marcado como proveedor conflictivo${nuevo?'':' (ya lo estaba)'}: incumplimiento de entrega.`,{quien:'agente',ag:'escala',razon:'Regla: un proveedor que desiste de una entrega pactada pasa a conflictivo.'});
  comm({quien:'agente',ag:'escala',dir:'out',con:'comprador',prov:L.prov,contacto:{n:L.compr},canal:'Mail interno',asunto:`Proveedor no entrega · ${L.oc}/${L.pos}`,
    txt:`Hola ${first(L.compr)},\n\n${Pv.nom} informó que no va a entregar:\n• ${L.oc}/${L.pos} · ${M.c} ${M.d} · ${num(L.cant)} ${M.um} · entrega pactada ${fd(dOff(L.off))}\n\nLo que dijo: «${mot}»\n\nLa línea quedó caída y el proveedor marcado como conflictivo. Hace falta reasignar la compra a otro proveedor o cancelar la posición en el ERP.\n\nEl agente ya le dejó constancia al proveedor y le pidió una alternativa; si la ofrece, te llega para decidir.`,lineas:[L],razon:'Incumplimiento del proveedor: Compras debe reasignar la compra.'});
  comm({quien:'agente',ag:'solicitante',dir:'out',con:'usuario',prov:L.prov,contacto:ctoSol(L),canal:'Mail',asunto:`Tu pedido no se va a entregar en fecha · SOLPED ${L.solped}`,
    txt:`Hola ${first(L.solic.n)},\n\nEl proveedor ${Pv.nom} informó que no va a entregar lo que pediste:\n• SOLPED ${L.solped} → ${L.oc}/${L.pos} · ${M.d} · ${num(L.cant)} ${M.um} · entrega pactada ${fd(dOff(L.off))}\n\nCompras (${L.compr}) ya está avisado para conseguir otro proveedor. Te mantenemos al tanto.`,lineas:[L],razon:'El solicitante debe saber que su pedido no llega.'});
  comm({quien:'agente',ag:'escala',dir:'out',con:'proveedor',prov:L.prov,contacto:Pv.contactos[0],canal:'Mail',asunto:`Registramos la no entrega · ${L.oc}/${L.pos}`,
    txt:`Hola ${first(Pv.contactos[0].n)},\n\nTomamos nota de que no van a entregar la ${L.oc}/${L.pos} (${M.d}, ${num(L.cant)} ${M.um}, entrega pactada ${fd(dOff(L.off))}). Queda registrado como incumplimiento de la orden de compra y se informó a Compras.\n\nSi pueden ofrecer otra fecha o una alternativa, respondan este mail.`,lineas:[L],razon:'Se deja constancia formal del incumplimiento ante el proveedor.'});
}
/* diferencias SOLPED / OC al ingresar: el solicitante confirma si se avanza */
function difLn(L){return `• SOLPED ${L.solped} → ${L.tipo} ${L.oc}/${L.pos} (${P(L.prov).nom}) · ${MAT[L.mat].c} ${MAT[L.mat].d}\n${diffs(L).map(d=>`  ${d.campo}: pediste ${d.s} · se compró ${d.o} (${d.dif})`).join('\n')}`}
function validarDiferencias(Ls,o){
  o=o||{};
  Object.values(groupBy(uniqL(Ls),L=>L.solic.n)).forEach(ls=>{
    const s=ls[0].solic;
    const c=comm({ts:o.ts,quien:'agente',ag:'control',dir:'out',con:'usuario',prov:ls[0].prov,contacto:ctoSol(ls[0]),canal:'Mail',
      asunto:`Lo comprado difiere de tu pedido · ${ls.length>1?ls.length+' líneas':'SOLPED '+ls[0].solped}`,
      txt:`Hola ${first(s.n)},\n\nIngresó desde el ERP una compra asociada a tu pedido, pero lo comprado no coincide con lo que pediste:\n${ls.map(difLn).join('\n')}\n\nAntes de coordinar la entrega con el proveedor necesitamos que confirmes si avanzamos con lo comprado.\nRespondé este mail con APRUEBO para avanzar o RECHAZO para que Compras lo revise. Si tenés una duda, escribila y se la pasamos a Compras.`,
      lineas:ls,razon:'Diferencia entre la SOLPED y la OC detectada en la ingesta: el solicitante confirma antes de gestionar.'});
    ls.forEach(L=>{L.valid={estado:'pendiente',ts:c.ts,com:c.id,rec:0,seed:SEEDING};INFORMED.add(L.id);ev(L,`Se pidió al solicitante ${s.n} que confirme si se avanza con lo comprado (${c.id}).`,{quien:'agente',ag:'control',ts:c.ts,noAudit:true})});
  });
}
function applyValidacion(L,r,cid){
  const v=L.valid||(L.valid={estado:'pendiente',ts:new Date(),rec:0});
  const est=r.accion==='aprueba'?'aprobada':r.accion==='rechaza'?'rechazada':'consulta';
  Object.assign(v,{estado:est,resp:new Date(),comentario:r.comentario||''});
  ev(L,`Solicitante ${L.solic.n}: ${est==='aprobada'?'confirma que se avance con lo comprado':est==='rechazada'?'no acepta lo comprado':'consulta antes de decidir'}${r.comentario?` · «${String(r.comentario).slice(0,160)}»`:''} (${cid}).`,{quien:'solicitante',noAudit:true});
  if(est==='aprobada'){
    L.estado='recibida';v.cerrada=true;
    ev(L,'Línea liberada: se puede gestionar con el proveedor.',{quien:'agente',ag:'control',razon:'El solicitante confirmó la diferencia SOLPED / OC.'});
    const ag=CFG.agentes.find(a=>a.id==='contacto');
    if(ag&&ag.modo==='auto'){const rc=LINES.filter(l=>l.prov===L.prov&&l.estado==='recibida');const cm=sendContact(rc);ev(L,`El agente de contacto inició la gestión con el proveedor (${cm.id}).`,{quien:'agente',ag:'contacto',noAudit:true})}
  }else if(est==='rechazada'){
    comm({quien:'agente',ag:'control',dir:'out',con:'comprador',prov:L.prov,contacto:{n:L.compr},canal:'Mail interno',asunto:`El solicitante no acepta lo comprado · ${L.oc}/${L.pos}`,
      txt:`Hola ${first(L.compr)},\n\nEl solicitante ${L.solic.n} no acepta lo comprado respecto de su pedido:\n${difLn(L)}${r.comentario?`\n\nComentario: «${r.comentario}»`:''}\n\nLa línea quedó retenida: no se contacta al proveedor hasta que se corrija la OC o se acuerde con el solicitante.`,lineas:[L],razon:'Rechazo del solicitante ante una diferencia SOLPED / OC.'});
  }else{
    comm({quien:'agente',ag:'control',dir:'out',con:'comprador',prov:L.prov,contacto:{n:L.compr},canal:'Mail interno',asunto:`Consulta del solicitante sobre lo comprado · ${L.oc}/${L.pos}`,
      txt:`Hola ${first(L.compr)},\n\nEl solicitante ${L.solic.n} tiene una duda sobre la diferencia entre su pedido y lo comprado:\n${difLn(L)}\n\nPregunta: «${r.comentario||'—'}»\n\nRespondele directamente. La línea sigue retenida hasta que confirme.`,lineas:[L],razon:'Duda del solicitante reenviada a Compras.'});
    v.estado='pendiente';
  }
}
/* recordatorios y escalamiento al jefe de compras */
function checkDecisiones(){
  if(!LEADER)return;
  const now=Date.now();let n=0;
  LINES.filter(L=>L.estado==='retenida'&&L.valid&&L.valid.estado==='pendiente'&&!L.valid.seed).forEach(L=>{const d=L.valid,h=(now-new Date(d.ts))/3600e3;
    if(h>=CFG.td[0]&&(d.rec||0)<1){d.rec=1;n++;const c=comm({quien:'agente',ag:'control',dir:'out',con:'usuario',prov:L.prov,contacto:ctoSol(L),canal:'Mail',asunto:`Recordatorio: confirmá si avanzamos · SOLPED ${L.solped}`,txt:`Hola ${first(L.solic.n)},\n\nSeguimos esperando tu confirmación sobre:\n${difLn(L)}\n\nRespondé este mail con APRUEBO para avanzar o RECHAZO para que Compras lo revise.`,lineas:[L],razon:`Sin respuesta en ${CFG.td[0]} h.`});d.com=c.id}
    if(h>=CFG.td[1]&&(d.rec||0)<2){d.rec=2;n++;comm({quien:'agente',ag:'control',dir:'out',con:'comprador',prov:L.prov,contacto:{n:L.compr},canal:'Mail interno',asunto:`Línea retenida sin respuesta del solicitante · ${L.oc}/${L.pos}`,txt:`Hola ${first(L.compr)},\n\nEl solicitante ${L.solic.n} no respondió en ${CFG.td[1]} h si avanzamos con lo comprado:\n${difLn(L)}\nEntrega pactada: ${fd(dOff(L.off))}.\n\nLa línea sigue retenida. Contactalo o liberala desde la plataforma.`,lineas:[L],razon:`Sin respuesta del solicitante en ${CFG.td[1]} h.`})}
  });
  LINES.filter(L=>L.cambio&&!L.scn).forEach(L=>{
    [['compDec','comp'],['consulta','sol']].forEach(([k,rol])=>{
      const d=L[k];if(!d||d.estado!=='pendiente'||d.seed||d.cerrada)return;if(rol==='sol'&&!needSol(L))return;
      const h=(now-new Date(d.ts))/3600e3;
      if(h>=CFG.td[0]&&(d.rec||0)<1){d.rec=1;n++;
        const c=rol==='comp'?comm({quien:'agente',ag:'escala',dir:'out',con:'comprador',prov:L.prov,contacto:{n:L.compr},canal:'Mail interno',asunto:`Recordatorio: cambio a decidir · ${L.oc}/${L.pos}`,txt:`Hola ${first(L.compr)},\n\nSeguimos esperando tu decisión sobre:\n${cambioLn(L)}\n\n${askTxt([L])}.`,lineas:[L],razon:`Sin respuesta en ${CFG.td[0]} h.`})
          :comm({quien:'agente',ag:'solicitante',dir:'out',con:'usuario',prov:L.prov,contacto:ctoSol(L),canal:'Mail',asunto:`Recordatorio: cambio a validar · SOLPED ${L.solped}`,txt:`Hola ${first(L.solic.n)},\n\nSeguimos esperando tu validación sobre:\n${cambioLn(L)}\n\n${askTxt([L])}.`,lineas:[L],razon:`Sin respuesta en ${CFG.td[0]} h.`});
        d.com=c.id}
      if(h>=CFG.td[1]&&(d.rec||0)<2){d.rec=2;n++;
        const c=comm({quien:'agente',ag:'escala',dir:'out',con:'jefe',prov:L.prov,contacto:{n:JEFE.n},canal:'Mail interno',asunto:`Decisión vencida · ${L.oc}/${L.pos}`,
          txt:`Hola,\n\n${rol==='comp'?`El comprador ${L.compr}`:`El solicitante ${L.solic.n}`} no respondió en ${CFG.td[1]} h sobre este cambio propuesto por ${P(L.prov).nom}:\n${cambioLn(L)}\nEntrega pactada: ${fd(dOff(L.off))}.\n\nPodés decidir vos: ${askTxt([L]).replace('Respondé','respondé')}.`,lineas:[L],razon:`Sin respuesta en ${CFG.td[1]} h: se escala al jefe de Compras.`});
        L.jefe={ts:c.ts,com:c.id,rol}}
    });
  });
  if(n){save();rerender()}
}

/* ---------- utilidades ---------- */
let tt=null;
function toast(m){$('#toastHost').innerHTML=`<div class="toast" role="status">${esc(m)}</div>`;clearTimeout(tt);tt=setTimeout(()=>{$('#toastHost').innerHTML=''},2800)}
function tick(){const d=new Date();$('#clk').textContent=p2(d.getHours())+':'+p2(d.getMinutes());$('#clkd').textContent=['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'][d.getDay()]+' '+fdl(d)}
$('#usr').addEventListener('change',()=>{toast('Perfil: '+perfil());if(DR)openLine(DR)});

(async()=>{
  startLock();
  SERVER=await detectServer();
  let ok=false,srv=null;
  if(SERVER){try{const r=await fetch('/api/state',{cache:'no-store'});if(r.ok){srv=await r.text();ok=loadState(srv)}}catch(e){}}
  if(!ok&&srv===null)ok=loadState();
  if(!ok&&dbMode()!=='vacia')init();
  tick();setInterval(tick,15000);
  go(location.hash.slice(1)||'tablero');
  intInit().then(()=>checkDecisiones());setInterval(checkDecisiones,60e3);
})();
})();
