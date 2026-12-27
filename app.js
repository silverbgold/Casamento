'use strict';
{
const $=i=>document.getElementById(i),root=document.documentElement;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- datas e dinheiro ---------- */
const D=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c)};
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const mais=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const hoje=()=>{const n=new Date();return new Date(n.getFullYear(),n.getMonth(),n.getDate())};
const dias=d=>Math.round((d-hoje())/864e5);
const fd=(d,o={day:'numeric',month:'long',year:'numeric'})=>d.toLocaleDateString('pt-BR',o).replace(/^1 de/,'1º de');
const fdc=d=>fd(d,{day:'numeric',month:'short',year:'numeric'}).replace(/\./g,'').replace(/ de /g,' ').replace(/^1 /,'1º ');
const usd=n=>'US$ '+Number(n||0).toLocaleString('pt-BR',{minimumFractionDigits:n%1?2:0,maximumFractionDigits:2});
const num=s=>{s=String(s).replace(/[^\d.,]/g,'');if(!s)return null;
  const i=Math.max(s.lastIndexOf(','),s.lastIndexOf('.'));
  if(i<0)return+s;
  const sep=s[i],resto=s.length-i-1,unico=s.split(sep).length===2,outro=s.includes(sep===','?'.':',');
  if(resto===3&&!outro||!unico)return+s.replace(/[.,]/g,'');
  return+(s.slice(0,i).replace(/[.,]/g,'')+'.'+s.slice(i+1))};

/* ---------- conteúdo fixo do planejador ---------- */
const EP={
 o:{nome:'Outono de 2027',meses:'Setembro ou outubro',ini:'2027-09-04',fim:'2027-10-30',base:'2027-10-02',
  fatos:[['Clima','Máximas de 16 a 23 °C (62 a 73 °F). Setembro ainda é quente, fim de outubro já pede casaco.'],['Natureza','Folhas começam a mudar por volta de 1º de outubro, com pico perto do dia 10 ao dia 20.'],['Pôr do sol','Perto de 18h45 em meados de setembro e 18h em meados de outubro.'],['Procura','É a época mais disputada da região. Os melhores sábados saem primeiro e o preço é cheio.'],['Fechar o local até','Fevereiro de 2027, enquanto ainda há boas opções.']],
  s:{'2027-09-04':'Feriadão do Labor Day. Muita gente viaja e hotel fica caro.','2027-09-11':'Aniversário do 11 de setembro. Vejam se isso pesa para alguém.','2027-09-18':'Clima ameno e ainda sem o preço das folhas de outono.','2027-09-25':'Primeiro fim de semana do outono, noites frescas.','2027-10-02':'As folhas começam a mudar.','2027-10-09':'Feriadão de Columbus Day, perto do pico das folhas. Hotéis cheios.','2027-10-16':'Costuma ser o auge das cores. O sábado mais disputado.','2027-10-23':'Cores no fim do pico, tardes mais curtas.','2027-10-30':'Fim de semana do Halloween. Noite fria e escurece antes das 18h.'}},
 p:{nome:'Primavera de 2028',meses:'Abril ou maio',ini:'2028-04-01',fim:'2028-05-27',base:'2028-04-29',
  fatos:[['Clima','Máximas de 13 a 19 °C (56 a 67 °F). Abril é instável, maio é bem mais seguro.'],['Natureza','Cerejeiras e tulipas em abril e tudo verde em maio.'],['Pôr do sol','Perto de 19h30 em fim de abril e 20h em meados de maio. Mais luz para as fotos.'],['Procura','Abril é mais calmo e bom para negociar. Maio enche rápido.'],['Fechar o local até','Julho de 2027, com calma para comparar.']],
  s:{'2028-04-01':'Ainda frio, com chance de neve tarde. Preço bom para negociar.','2028-04-08':'Frio à noite. Festa em lugar fechado é mais segura.','2028-04-15':'Fim de semana da Páscoa, com a Maratona de Boston na segunda. Hotéis cheios.','2028-04-22':'Fim das férias escolares de abril em Massachusetts.','2028-04-29':'Flores no auge em muitos jardins.','2028-05-06':'Clima agradável e antes da correria das formaturas.','2028-05-13':'Véspera do Dia das Mães, nos Estados Unidos e no Brasil.','2028-05-20':'Época de formaturas. Reservem hotel cedo.','2028-05-27':'Feriadão do Memorial Day. Bom para quem vem de longe, mas muita gente viaja.'}}};
const FASES=[['a',360,'Decidir juntos'],['b',300,'Fechar o local e a cerimônia'],['c',240,'Contratar o essencial'],['d',180,'Dar forma à festa'],['e',90,'Convites e detalhes'],['f',30,'Reta final'],['g',7,'Semana do casamento'],['h',-30,'Depois do sim']];
const T=[
['t01','a','2','Escolher entre outono de 2027 e primavera de 2028','Usem a aba Data. Cada um marca os sábados preferidos.'],
['t02','a','2','Combinar o valor total e quem vai ajudar','Definam o teto antes de visitar qualquer lugar.'],
['t03','a','2','Responder às perguntas da aba Nós dois','Cada um sozinho primeiro. Depois conversem.'],
['t04','a','2','Fazer a primeira lista de convidados','O número de pessoas decide o local e boa parte do custo.'],
['t05','a','2','Conversar com as duas famílias','Contem a época e perguntem sobre viagens e compromissos.'],
['t06','a','a','Separar uma conta só para o casamento','Fica fácil ver quanto já guardaram e de onde saiu cada pagamento.'],
['t07','b','a','Conversar com os anciãos sobre o local da cerimônia','Perguntem sobre uso do local, decoração, horário e limpeza.'],
['t08','b','a','Convidar quem vai fazer o discurso de casamento','Anotem na aba Escala. Se ele mora em outro estado, precisa de autorização de Massachusetts.'],
['t09','b','a','Conferir assembleias e eventos da congregação','Antes de fechar o dia, para ninguém ficar dividido.'],
['t10','b','2','Visitar de 3 a 5 locais para a festa','Levem as perguntas da aba Fornecedores.'],
['t11','b','2','Assinar o contrato do local da festa','Só depois de confirmar a cerimônia para o mesmo dia.'],
['t12','c','2','Contratar o buffet','Comparem o preço por pessoa já com serviço e imposto.'],
['t13','c','2','Contratar fotógrafo e vídeo','Peçam para ver um casamento completo.'],
['t14','c','n','Começar a procurar o vestido','Vestido sob encomenda pode levar vários meses, mais os ajustes.'],
['t15','c','2','Convidar padrinhos e madrinhas',''],
['t16','c','2','Avisar quem vem de longe','Passagem, hotel e, para quem vem de outro país, visto pedem muito tempo.'],
['t17','c','2','Contratar música e som',''],
['t18','d','n','Definir cores, decoração e flores',''],
['t19','d','2','Provar e encomendar bolo, doces e bem casados',''],
['t20','d','a','Escolher o terno e as roupas dos padrinhos',''],
['t21','d','2','Comprar as alianças','Deixem tempo para gravar e ajustar o tamanho.'],
['t22','d','a','Reservar um bloco de quartos em hotel','Peçam tarifa de grupo e data limite para devolver sem custo.'],
['t23','d','2','Planejar a lua de mel','Confiram passaporte e dias de folga no trabalho.'],
['t24','d','2','Escrever o convite em português e inglês',''],
['t47','d','2','Completar a escala da cerimônia e da festa','Orações, som, indicadores e recepção ficam na aba Escala.'],
['t25','e','2','Enviar os convites','De 8 a 10 semanas antes, com data limite para responder.'],
['t26','e','n','Fazer teste de cabelo e maquiagem',''],
['t27','e','2','Montar a lista de presentes',''],
['t28','e','2','Fechar o cardápio','Incluam as restrições alimentares da lista de convidados.'],
['t29','e','2','Escolher as músicas da entrada, da saída e da festa',''],
['t30','e','n','Fazer o primeiro ajuste do vestido','Levem o sapato que será usado no dia.'],
['t31','e','2','Pedir folga no trabalho para o casamento e a viagem',''],
['t32','f','2','Dar entrada na licença de casamento','Os dois juntos, em qualquer city ou town clerk de Massachusetts.'],
['t33','f','2','Ligar para quem ainda não respondeu',''],
['t34','f','n','Montar o mapa das mesas',''],
['t35','f','2','Passar o número final ao buffet',''],
['t36','f','a','Mandar o roteiro do dia para padrinhos e fornecedores',''],
['t37','f','a','Separar os pagamentos finais','Um envelope por fornecedor, com nome e valor.'],
['t38','g','a','Buscar a licença e guardar com os documentos',''],
['t39','g','2','Ensaiar a entrada',''],
['t40','g','n','Montar o kit de emergência','Agulha, linha, remédio para dor, lenços, carregador e lanche.'],
['t41','g','2','Escolher quem cuida dos presentes, do carro e dos pagamentos','Assim vocês não resolvem nada no dia.'],
['t42','h','a','Pedir 2 ou 3 cópias da certidão de casamento',''],
['t43','h','2','Atualizar documentos, se alguém mudar de nome','Social Security primeiro. Depois RMV, banco e trabalho.'],
['t44','h','a','Avisar o RH e rever o plano de saúde','Muitos planos dão só 30 dias depois do casamento.'],
['t45','h','2','Registrar o casamento no consulado','Só se um de vocês for brasileiro.'],
['t46','h','2','Enviar os agradecimentos','']];
const CAT=[['local','Local da festa',14],['comida','Comida e bebida',32],['foto','Foto e vídeo',11],['deco','Decoração e flores',8],['vestido','Vestido, cabelo e maquiagem',8],['terno','Terno do noivo',3],['alianca','Alianças',4],['musica','Música e som',4],['bolo','Bolo e doces',4],['papel','Convites e lembranças',3],['hotel','Transporte e hospedagem',2],['doc','Licença e documentos',1],['reserva','Reserva para imprevistos',6],['lua','Lua de mel',0]];
const ROT=[['r01','09:00','Cabelo e maquiagem'],['r02','11:30','Almoço leve para quem está se arrumando'],['r03','12:30','Fotos dos preparativos'],['r04','13:30','Noivo e padrinhos chegam à cerimônia'],['r05','14:00','Convidados chegam'],['r06','14:30','Cerimônia e discurso de casamento'],['r07','15:15','Assinatura da licença e cumprimentos'],['r08','15:45','Fotos com a família e fotos do casal'],['r09','17:00','Abertura da festa e recepção dos convidados'],['r10','17:45','Jantar'],['r11','19:00','Mensagens da família e agradecimentos'],['r12','19:30','Bolo, doces e café'],['r13','20:00','Música e dança'],['r14','22:00','Despedida']];
const PER=[['q1','Qual das duas épocas você imagina, e por quê?'],['q2','Quantas pessoas deixariam esse dia perfeito para você?'],['q3','O que não pode faltar de jeito nenhum?'],['q4','O que a gente pode cortar sem sentir falta?'],['q5','Onde vale a pena gastar mais?'],['q6','A cerimônia deve ser em português, em inglês ou nos dois?'],['q7','Tem alguém da família que precisa de atenção especial nesse dia?'],['q8','Como você quer se sentir quando a festa terminar?']];
const PARTES=[['c','Cerimônia'],['e','Entrada dos noivos'],['f','Festa']];
const ESC=[['s01','c','Discurso de casamento','Combinem tema, duração e idioma. Se o orador mora em outro estado, precisa de autorização de Massachusetts.'],['s02','c','Oração inicial',''],['s03','c','Oração final',''],['s04','c','Conduzir o programa','Dá as boas-vindas e apresenta cada parte.'],['s05','c','Música da cerimônia','Cuida das músicas da entrada e da saída.'],['s06','c','Som e microfones',''],['s07','c','Vídeo e transmissão','Para quem mora longe e não puder vir.'],['s08','c','Indicador','Recebe e acomoda os convidados.'],['s09','c','Estacionamento',''],
['s10','e','Padrinho',''],['s11','e','Madrinha',''],['s12','e','Entrar com a Bia',''],['s13','e','Daminha ou pajem','Leva as flores ou as alianças.'],
['s14','f','Conduzir a festa','Anuncia o jantar, as mensagens e o bolo.'],['s15','f','Oração antes do jantar',''],['s16','f','Mensagem da família',''],['s17','f','Recepção e livro de presença',''],['s18','f','Cuidar dos presentes',''],['s19','f','Entregar os pagamentos no dia',''],['s20','f','Arrumação e limpeza','']];
const REST=[['','A convidar'],['env','Convidado'],['sim','Confirmou'],['nao','Não pode']];
const RESP=[['','A convidar'],['env','Convite enviado'],['sim','Vem'],['nao','Não vem']];
const STV=[['','Pesquisando'],['vis','Visitado'],['fec','Contratado'],['nao','Descartado']];

/* ---------- dados compartilhados ---------- */
const COLS=['plan','tasks','budget','guests','vendors','day','us','dates','team'];
const S=Object.fromEntries(COLS.map(c=>[c,{}])),conf={},Q={},LS='nosso-casamento';
let db=null,modo='esperando',pronto;const espera=new Promise(r=>pronto=r),lido={},le={};
for(const c of COLS)lido[c]=new Promise(r=>le[c]=r);
const P=()=>S.plan.main||{};
const nome=q=>q==='a'?'Andrew':q==='n'?'Bia':'Os dois';

const aviso=t=>{$('aviso').hidden=!t;$('aviso').textContent=t||''};
let tt;const toast=(m,undo)=>{const e=$('toast'),b=e.querySelector('button');e.querySelector('span').textContent=m;b.hidden=!undo;b.onclick=()=>{undo();e.hidden=true};e.hidden=false;clearTimeout(tt);tt=setTimeout(()=>e.hidden=true,undo?8000:3500)};
const guardaLocal=()=>{try{localStorage.setItem(LS,JSON.stringify(S))}catch{}};
const SEM='Você está só com leitura. Para salvar, quem criou a página precisa dar acesso de editor.';

function salva(c,id,patch){
  if(patch)S[c][id]={...S[c][id],...patch};else delete S[c][id];
  const k=c+'/'+id,q=Q[k]||(Q[k]={});
  if(patch){q.p={...q.p,...patch}}else{q.p=null;q.d=true}
  desenha(c);roda(c,id,q);
}
async function roda(c,id,q){
  if(q.on)return;q.on=true;const k=c+'/'+id;
  try{await espera;
    if(modo==='db')await lido[c];
    while(q.p||q.d){const p=q.p,d=q.d;q.p=null;q.d=false;
      if(modo!=='db'){guardaLocal();continue}
      const r=db.doc(k);
      if(d){await r.delete();delete conf[k]}
      if(p){if(conf[k])await r.update(p);else{await r.set(p);conf[k]=1}}
    }
  }catch(e){
    if(e&&e.code==='invalid_argument')aviso(SEM);else toast('Não deu para salvar agora. Confiram a internet e tentem de novo.');
  }finally{q.on=false}
}
async function liga(){
  let ok=false;const t=setTimeout(()=>{if(!ok)aviso('Ainda conectando aos dados de vocês…')},10000);
  try{db=window.claude?.use?await claude.use('db'):null}catch{db=null}
  if(!db){ok=true;clearTimeout(t);modo='local';
    try{const v=JSON.parse(localStorage.getItem(LS)||'{}');for(const c of COLS)S[c]={...v[c],...S[c]}}catch{}
    aviso('Os dados compartilhados não abriram aqui. O que for digitado fica só neste aparelho. Entrem com a conta do Claude para ver tudo.');
    pronto();COLS.forEach(desenha);return}
  modo='db';pronto();let faltam=new Set(COLS);
  for(const c of COLS)db.collection(c).onSnapshot(s=>{
    const m={};if(!s.metadata.fromCache)for(const k in conf)if(k.startsWith(c+'/'))delete conf[k];for(const d of s.docs){m[d.id]={...d.data()};conf[c+'/'+d.id]=1}
    for(const k in Q){const[a,id]=k.split('/');if(a===c){if(Q[k].d)delete m[id];if(Q[k].p)m[id]={...m[id],...Q[k].p}}}
    S[c]=m;
    if(!s.metadata.fromCache){le[c]();faltam.delete(c);if(!faltam.size&&!ok){ok=true;clearTimeout(t);if($('aviso').textContent!==SEM)aviso('')}}
    desenha(c);
  },()=>{ok=true;clearTimeout(t);le[c]();aviso('A conexão com os dados caiu. Recarreguem a página para continuar.')});
  try{const u=await claude.use('user');if(await u?.can?.('data.write')===false)aviso(SEM)}catch{}
}

/* ---------- contas ---------- */
const base=()=>P().date?D(P().date):D(EP[P().season||'o'].base);
const mesesAte=d=>dias(d)/30.44;
const tarefas=()=>[...T.map(([id,f,q,t,x])=>({id,f,q,t,x,fixa:1,...S.tasks[id]})),...Object.entries(S.tasks).filter(([,v])=>v.nova).map(([id,v])=>({id,...v}))].filter(t=>!t.hide);
const fase=k=>FASES.find(f=>f[0]===k)||FASES[0];
const prazo=t=>mais(base(),-fase(t.f)[1]);
const total=()=>P().total||25000;
const itens=()=>[...CAT.map(([id,n,p])=>({id,n,p,...S.budget[id]})),...Object.entries(S.budget).filter(([,v])=>v.novo).map(([id,v])=>({id,p:0,...v}))].filter(b=>!b.hide);
const prev=b=>b.prev??Math.round(total()*b.p/100);
const soma=(a,f)=>a.reduce((s,x)=>s+(+f(x)||0),0);
const pess=f=>soma(Object.values(S.guests).filter(f),g=>g.q||1);

const op=(l,v)=>l.map(([k,n])=>`<option value="${k}"${k===(v??'')?' selected':''}>${esc(n)}</option>`).join('');
const quem=v=>op([['2',nome('2')],['a',nome('a')],['n',nome('n')]],v);
const inp=(s,v,l,ex='')=>`<label>${l}<input data-s="${s}" value="${esc(v)}" ${ex}></label>`;
const X=(a,l)=>`<button class="x" data-a="${a}" aria-label="${esc(l)}" title="${esc(l)}">×</button>`;

/* ---------- desenho de cada parte ---------- */
const linhaT=(t,curta)=>`<div class="t${t.ok?' ok':''}${curta?' c':''}"><input type="checkbox" data-s="tasks|${t.id}|ok" aria-label="${esc(t.t)}"${t.ok?' checked':''}><div><b>${esc(t.t)}</b>${curta?`<p>${esc(nome(t.q))}, ${prazo(t)<=hoje()?'comecem já':'até '+fdc(prazo(t))}</p>`:t.x?`<p>${esc(t.x)}</p>`:''}</div>${curta?'':`<select data-s="tasks|${t.id}|q" aria-label="Quem cuida">${quem(t.q)}</select>${X('delt|'+t.id,'Remover tarefa')}`}</div>`;

/* escala: funções fixas, seguidas das pessoas a mais na mesma função, e depois as funções novas */
const equipe=()=>{const n=Object.entries(S.team).filter(([,v])=>v.novo).map(([id,v])=>({id,...v})),fx=ESC.map(([id,g,f,x])=>({id,g,f,x,...S.team[id]}));
  return[...fx.flatMap(r=>[r,...n.filter(v=>v.a===r.id)]),...n.filter(v=>!v.a)].filter(r=>!r.hide)};
const semNome=r=>!r.p||r.r==='nao';
const linhaE=r=>`<div class="e${r.p&&r.r==='sim'?' sim':''}"><div class="ef"><b>${esc(r.f)}</b>${r.x?`<p>${esc(r.x)}</p>`:''}</div>${inp(`team|${r.id}|p`,r.p,'Pessoa','maxlength="100"')}<label>Resposta<select data-s="team|${r.id}|r">${op(REST,r.r)}</select></label>${X('dele|'+r.id,'Remover '+r.f)}<details data-d="${r.id}"${aberto.has(r.id)?' open':''}><summary>Convite, telefone e substituto</summary><div class="em">${inp(`team|${r.id}|f`,r.f,'Função','maxlength="100"')}${inp(`team|${r.id}|t`,r.t,'Telefone','inputmode="tel"')}${inp(`team|${r.id}|h`,r.h,'Chegar às','type="time"')}${inp(`team|${r.id}|s`,r.s,'Substituto','maxlength="100"')}<label class="o">Detalhes para a pessoa, vão junto no convite<textarea data-s="team|${r.id}|o">${esc(r.o)}</textarea></label><div class="bs"><button data-a="convite|${r.id}">Copiar convite</button><button data-a="outrap|${r.id}">Mais uma pessoa nesta função</button>${r.s?`<button data-a="sub|${r.id}">Passar para ${esc(r.s)}</button>`:''}</div></div></details></div>`;
const aberto=new Set();let folhaE=false;
document.addEventListener('click',e=>{const x=e.target.closest('summary')?.parentElement,d=x?.dataset.d;if(d)x.open?aberto.delete(d):aberto.add(d)});

let filtro='abertas';
const R={
 inicio(){
  const p=P(),n=p.date?dias(D(p.date)):null;
  root.dataset.ep=p.date?(D(p.date).getMonth()>=7||D(p.date).getMonth()===0?'o':'p'):p.season||'';
  $('cd').innerHTML=p.date?`<b>${fd(D(p.date))}</b>${n>1?`faltam ${n} dias`:n===1?'é amanhã':n===0?'é hoje':'casados'}`:p.season?`<b>${EP[p.season].nome}</b>dia ainda em aberto`:'<b>Outono ou primavera?</b>escolham juntos a época';
  $('esc').innerHTML=['o','p'].map(k=>{const e=EP[k],a=Math.floor(mesesAte(D(e.ini))),b=Math.round(mesesAte(D(e.fim)));return`<button data-a="epoca|${k}" aria-pressed="${p.season===k}"><strong>${e.nome}</strong><span>${e.meses}</span><span>${b>0?`Faltam de ${Math.max(a,0)} a ${b} meses`:'Já passou'}</span><em>${p.season===k?'Nossa escolha':'Escolher'}</em></button>`}).join('');
  const ab=tarefas().filter(t=>!t.ok).sort((a,b)=>prazo(a)-prazo(b));
  $('pbase').textContent=ab.length?(p.date||p.season?'':'Sem época escolhida, os prazos seguem o outono, que chega primeiro.'):'Tudo feito. Aproveitem!';
  $('prox').innerHTML=ab.slice(0,5).map(t=>linhaT(t,1)).join('');
  const it=itens(),pg=soma(it,b=>b.pago),ct=soma(it,b=>b.real);
  $('figs').innerHTML=`<div class="fig"><b>${p.total?usd(p.total):'Sem valor ainda'}</b>${p.total?`orçamento total, ${usd(ct)} contratado e ${usd(pg)} pago`:'<a href="#orcamento">Definir o orçamento</a>'}</div><div class="fig"><b>${pess(()=>1)} ${pess(()=>1)===1?'convidado':'convidados'}</b>${pess(()=>1)?`${pess(g=>g.r==='sim')} ${pess(g=>g.r==='sim')===1?'confirmado':'confirmados'}`:'<a href="#convidados">Começar a lista</a>'}</div><div class="fig"><b>${tarefas().filter(t=>t.ok).length} de ${tarefas().length}</b>tarefas feitas</div>`;
 },
 data(){
  $('ep').innerHTML=['o','p'].map(k=>{const e=EP[k],a=Math.floor(mesesAte(D(e.ini))),b=Math.round(mesesAte(D(e.fim)));let mes='';
   return`<div><h3>${e.nome}</h3><p class="big">${Math.max(a,0)} a ${Math.max(b,0)} meses</p><p>para organizar tudo</p><dl>${e.fatos.map(([t,x])=>`<div><dt>${t}</dt><dd>${x}</dd></div>`).join('')}</dl>${Object.entries(e.s).map(([d,n])=>{const x=D(d),m=fd(x,{month:'long',year:'numeric'}),h=m!==mes?`<h4>${m[0].toUpperCase()+m.slice(1)}</h4>`:'',v=S.dates[d]||{},on=P().date===d;mes=m;
    return h+`<div class="sab${on?' on':''}"><b>Sábado, ${x.getDate()}</b><button data-a="dia|${on?'':d}">${on?'Desfazer':'Escolher'}</button><p>${on?'<strong>Nosso dia.</strong> ':v.a&&v.n?'<strong>Os dois gostaram.</strong> ':''}${n}</p><div class="bt">${['a','n'].map(q=>`<button data-a="voto|${d}|${q}" aria-pressed="${!!v[q]}">${esc(nome(q))} ${v[q]?'gosta':'gosta?'}</button>`).join('')}</div></div>`}).join('')}</div>`}).join('');
 },
 tarefas(){
  const p=P(),all=tarefas(),ok=all.filter(t=>t.ok).length;
  $('tbase').textContent=p.date?`Prazos contados a partir de ${fd(D(p.date))}.`:`Prazos contados a partir de ${fd(base())}, um sábado no meio ${p.season==='p'?'da primavera':'do outono'}. ${p.season?'Escolham o dia na aba Data para acertar.':'Se decidirem pela primavera, tudo anda quase 7 meses para a frente.'}`;
  $('tprog').innerHTML=`<div class="bar"><i style="width:${all.length?ok/all.length*100:0}%"></i></div><p style="margin-top:8px"><b>${ok} de ${all.length}</b> feitas</p>`;
  $('tf').innerHTML=[['abertas','Abertas'],['todas','Todas'],['a',nome('a')],['n',nome('n')],['2','Os dois']].map(([k,n])=>`<button data-a="filtro|${k}" aria-pressed="${filtro===k}">${esc(n)}</button>`).join('');
  const v=all.filter(t=>filtro==='todas'||(filtro==='abertas'?!t.ok:t.q===filtro));
  $('tl').innerHTML=FASES.map(([k,,n])=>{const l=v.filter(t=>fase(t.f)[0]===k);if(!l.length)return'';const d=prazo({f:k}),ab=l.some(t=>!t.ok);return`<div class="fase"><div><h3>${n}</h3><span class="${ab&&d<=hoje()?'ja':'mut'}">${ab&&d<=hoje()?'Comecem já':'até '+fd(d)}</span></div>${l.map(t=>linhaT(t)).join('')}</div>`}).join('')||'<p class="vaz">Nada por aqui. Mudem o filtro para ver o resto.</p>';
 },
 orcTopo(){
  const p=P(),it=itens(),pv=soma(it,prev),ct=soma(it,b=>b.real),pg=soma(it,b=>b.pago),fal=Math.max(total()-(p.saved||0),0),g=p.people||100;
  $('oinfo').textContent=(p.total?'':'Exemplo com US$ 25.000 e 100 convidados. Digitem os números de vocês. ')+`Dá ${usd(Math.round(total()/g))} por convidado.`+(p.total&&p.saved?` Falta guardar ${usd(fal)}.`:'');
  const o=p.date?[[fd(D(p.date)),D(p.date)]]:[['Outono, até '+fd(D(EP.o.base)),D(EP.o.base)],['Primavera, até '+fd(D(EP.p.base)),D(EP.p.base)]];
  const v=o.map(([n,d])=>[n,fal/Math.max(mesesAte(d),1)]),mx=Math.max(...v.map(x=>x[1]),1);
  $('poup').innerHTML=v.map(([n,x])=>`<div><p>${n}</p><span style="width:${x/mx*100}%">${usd(Math.ceil(x))} por mês</span></div>`).join('');
  const dif=pv-total();
  $('ot').innerHTML=`<div class="or f"><span>Total</span><span><small>Previsto</small>${usd(pv)}</span><span><small>Contratado</small>${usd(ct)}</span><span><small>Pago</small>${usd(pg)}</span></div><p class="lead" style="margin:0 0 6px">${Math.abs(dif)>5?(dif>0?`<b style="color:var(--ac)">O previsto passou ${usd(dif)} do total.</b> `:`Ainda sobram ${usd(-dif)} para distribuir. `):''}${ct?`Falta pagar ${usd(Math.max(ct-pg,0))} do que já contrataram.`:''}</p>`;
 },
 orcamento(){
  $('ol').innerHTML=itens().map(b=>`<div class="or"><div><b>${esc(b.n)}</b>${b.novo?` <button class="x" style="width:auto;min-height:0" data-a="delb|${b.id}" aria-label="Remover ${esc(b.n)}">×</button>`:b.p?` <span class="mut sm">${b.p}%</span>`:''}</div>${inp(`budget|${b.id}|prev`,b.prev!=null?usd(b.prev):'','Previsto',`data-n inputmode="decimal" placeholder="${usd(prev(b))}" aria-label="Previsto, ${esc(b.n)}"`)}${inp(`budget|${b.id}|real`,b.real?usd(b.real):'','Contratado',`data-n inputmode="decimal" aria-label="Contratado, ${esc(b.n)}"`)}${inp(`budget|${b.id}|pago`,b.pago?usd(b.pago):'','Pago',`data-n inputmode="decimal" aria-label="Pago, ${esc(b.n)}"`)}</div>`).join('');
 },
 convTopo(){
  $('gn').innerHTML=[['na lista',()=>1],['vêm',g=>g.r==='sim'],['sem resposta',g=>!g.r||g.r==='env'],['não vêm',g=>g.r==='nao']].map(([n,f])=>`<div><b>${pess(f)}</b>${n}</div>`).join('');
 },
 convidados(){
  const b=$('gb').value.trim().toLowerCase(),f=$('gf').value;
  const all=Object.entries(S.guests).sort((a,c)=>(a[1].n||'').localeCompare(c[1].n||'','pt')),l=all.filter(([,g])=>(!b||(g.n||'').toLowerCase().includes(b))&&(!f||(f==='0'?!g.r:g.r===f)));
  $('gl').innerHTML=l.map(([i,g])=>`<div class="g">${inp(`guests|${i}|n`,g.n,'Nome')}${inp(`guests|${i}|q`,g.q||1,'Quantos','data-n data-i inputmode="numeric"')}<label>Lado<select data-s="guests|${i}|l">${quem(g.l)}</select></label><label>Resposta<select data-s="guests|${i}|r">${op(RESP,g.r)}</select></label>${inp(`guests|${i}|m`,g.m,'Mesa')}${inp(`guests|${i}|o`,g.o,'Observação','placeholder="Alergia, vem de longe"')}${X('delg|'+i,'Remover '+(g.n||'convidado'))}</div>`).join('')||`<p class="vaz">${all.length?'Ninguém com esse nome ou resposta.':'A lista está vazia. Comecem pelas duas famílias, depois padrinhos, congregação, amigos e trabalho.'}</p>`;
 },
 fornecedores(){
  const l=Object.entries(S.vendors);
  $('vl').innerHTML=CAT.map(([k,n])=>{const x=l.filter(([,v])=>(v.t||'local')===k).sort((a,b)=>(a[1].p||1e9)-(b[1].p||1e9));return x.length?`<div class="fase"><div><h3>${n}</h3></div>${x.map(([i,v])=>`<div class="v">${inp(`vendors|${i}|n`,v.n,'Nome')}${inp(`vendors|${i}|c`,v.c,'Contato','placeholder="Telefone, email ou site"')}${inp(`vendors|${i}|p`,v.p?usd(v.p):'','Preço','data-n inputmode="decimal"')}<label>Situação<select data-s="vendors|${i}|s">${op(STV,v.s)}</select></label>${X('delv|'+i,'Remover '+(v.n||'fornecedor'))}<label class="n">Anotações<textarea data-s="vendors|${i}|o">${esc(v.o)}</textarea></label>${v.s==='fec'&&v.p?(S.budget[k]?.real===v.p?'<p class="u sm mut">Já está no orçamento.</p>':`<button class="u" data-a="usa|${i}">Colocar no orçamento</button>`):''}</div>`).join('')}</div>`:''}).join('')||'<p class="vaz">Nenhum fornecedor ainda. O primeiro a procurar é o local da festa.</p>';
 },
 escTopo(){
  const l=equipe();$('en').innerHTML=[[l.filter(r=>r.p&&r.r==='sim').length===1?'confirmada':'confirmadas',r=>r.p&&r.r==='sim'],['esperando resposta',r=>r.p&&r.r!=='sim'&&r.r!=='nao'],['sem ninguém',semNome]].map(([n,f])=>`<div><b>${l.filter(f).length}</b>${n}</div>`).join('');
  $('ev').innerHTML=`<button data-a="folha|" aria-pressed="${!folhaE}">Editar</button><button data-a="folha|1" aria-pressed="${folhaE}">Ver a folha pronta</button><button data-a="copiae">Copiar escala</button>`;$('ea').hidden=folhaE;
 },
 escala(){
  const p=P(),l=equipe();
  $('el').innerHTML=folhaE?`<div class="folha"><h3>Andrew e Bia</h3><p>${p.date?fd(D(p.date)):p.season?EP[p.season].nome:'Data a definir'}</p>${PARTES.map(([k,n])=>{const x=l.filter(r=>r.g===k);return x.length?`<h4>${n}</h4><dl>${x.map(r=>`<div><dt>${esc(r.f)}</dt><dd>${semNome(r)?'<span class="ad">a definir</span>':esc(r.p)}${!semNome(r)&&(r.h||r.r!=='sim')?`<small>${[r.h?'chegar às '+esc(r.h):'',r.r!=='sim'?'a confirmar':''].filter(Boolean).join(', ')}</small>`:''}</dd></div>`).join('')}</dl>`:''}).join('')}</div>`:PARTES.map(([k,n])=>{const x=l.filter(r=>r.g===k);return x.length?`<div class="fase"><div><h3>${n}</h3><span class="mut">${x.filter(r=>r.p&&r.r==='sim').length} de ${x.length} confirmadas</span></div>${x.map(linhaE).join('')}</div>`:''}).join('');
 },
 dia(){
  const p=P(),b=base();
  $('dbase').textContent='Uma sugestão de roteiro para começar. Mudem horários e textos à vontade. '+(p.date?'':'Se casarem em outubro, adiantem as fotos, porque escurece perto das 18h.');
  $('rl').innerHTML=[...ROT.map(([id,h,t])=>({id,h,t,...S.day[id]})),...Object.entries(S.day).filter(([,v])=>v.novo).map(([id,v])=>({id,...v}))].filter(r=>!r.hide).sort((a,c)=>(a.h||'').localeCompare(c.h||'')).map(r=>`<div class="r"><input type="time" data-s="day|${r.id}|h" value="${esc(r.h)}" aria-label="Hora"><input data-s="day|${r.id}|t" value="${esc(r.t)}" aria-label="O que acontece">${X('delr|'+r.id,'Remover')}</div>`).join('');
  $('jan').textContent=(p.date?'':`Se o dia for ${fd(b)}: `)+`${p.date?'D':'d'}eem entrada entre ${fd(mais(b,-45))} e ${fd(mais(b,-14))}. Antes de ${fd(mais(b,-60))} é cedo demais, porque a licença venceria antes do casamento.`;
 },
 nos(){
  $('ql').innerHTML=PER.map(([i,t])=>`<div class="q"><h3>${t}</h3><div>${['a','n'].map(q=>`<label>${esc(nome(q))}<textarea data-s="us|${i}|${q}">${esc(S.us[i]?.[q])}</textarea></label>`).join('')}</div></div>`).join('');
 },
 fixos(){
  const p=P();for(const[i,v]of[['o-t',p.total?usd(p.total):''],['o-g',p.saved?usd(p.saved):''],['o-c',p.people||''],['notas',S.us.notas?.t||'']])if(document.activeElement!==$(i))$(i).value=v;
  if(document.activeElement!==$('outra'))$('outra').value=p.date||'';
  document.querySelectorAll('select.quem').forEach(s=>{if(s===document.activeElement)return;const v=s.value||'2';s.innerHTML=quem(v)});
 }};
const ALVO={inicio:'s-inicio',data:'ep',tarefas:'tl',orcamento:'ol',convidados:'gl',fornecedores:'vl',escala:'el',dia:'rl',nos:'ql'};
const DEP={plan:['fixos','inicio','data','tarefas','orcTopo','orcamento','convidados','escala','dia','nos'],tasks:['inicio','tarefas'],budget:['inicio','orcTopo','orcamento','fornecedores'],guests:['inicio','convTopo','convidados'],vendors:['fornecedores'],day:['dia'],us:['nos','fixos'],dates:['data'],team:['escTopo','escala']};
/* Nada é redesenhado enquanto alguém digita ou está com o dedo na tela. O que mudou fica em `sujo` até soltar. */
const sujo=new Set();let dedo=false,mexendo=false;const limpa=ms=>setTimeout(()=>[...sujo].forEach(parte),ms||0);
function parte(n){
  const a=document.activeElement,box=ALVO[n]&&$(ALVO[n]);
  if(box&&(dedo||mexendo||box.contains(a)&&a.matches('input:not([type=checkbox]),textarea'))){sujo.add(n);return}
  const s=a?.dataset?.s||'',ac=a?.dataset?.a||'';sujo.delete(n);R[n]();
  if((s||ac)&&!document.contains(a))[...document.querySelectorAll(s?'[data-s]':'[data-a]')].find(e=>(s?e.dataset.s===s:e.dataset.a===ac)&&e.offsetParent)?.focus({preventScroll:true});
}
function desenha(c){(DEP[c]||[]).forEach(parte)}
document.addEventListener('focusout',()=>limpa());
addEventListener('pointerdown',()=>dedo=true,true);for(const n of['pointerup','pointercancel'])addEventListener(n,()=>{dedo=false;limpa(80)},true);

/* ---------- entrada ---------- */
const grava=e=>{const[c,id,f]=e.dataset.s.split('|');let v=e.type==='checkbox'?e.checked:e.value;
  if('n' in e.dataset){v=num(v);if('i' in e.dataset&&v!=null)v=Math.max(1,Math.round(v));e.value=v==null?'':'i' in e.dataset?v:usd(v)}
  const at=S[c][id]?.[f];if((at??'')===(v??''))return;salva(c,id,{[f]:v})};
document.addEventListener('change',e=>{if(e.target.dataset?.s){mexendo=true;try{grava(e.target)}finally{mexendo=false}limpa()}if(e.target.id==='gf')R.convidados()});
let ti;document.addEventListener('input',e=>{const t=e.target;if(t.id==='gb')R.convidados();if(t.tagName==='TEXTAREA'&&t.dataset.s){clearTimeout(ti);ti=setTimeout(()=>grava(t),900)}});
const novo=()=>'n'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
document.addEventListener('submit',e=>{e.preventDefault();const c=e.target.dataset.f,i=novo(),v=x=>$(x).value.trim();
  if(c==='tasks')salva(c,i,{nova:true,t:v('f-tt'),f:v('f-tp'),q:v('f-tq')});
  if(c==='budget')salva(c,i,{novo:true,n:v('f-bn'),prev:num(v('f-bv'))||0});
  if(c==='guests')salva(c,i,{n:v('f-gn'),q:Math.max(1,Math.round(num(v('f-gq'))||1)),l:v('f-gl')});
  if(c==='vendors')salva(c,i,{t:v('f-vt'),n:v('f-vn'),p:num(v('f-vp'))});
  if(c==='day')salva(c,i,{novo:true,h:v('f-dh'),t:v('f-dt')});
  if(c==='team')salva(c,i,{novo:true,g:v('f-eg'),f:v('f-ef'),p:v('f-ep')});
  const k={team:['f-ef','f-ep'],tasks:['f-tt'],budget:['f-bn','f-bv'],guests:['f-gn'],vendors:['f-vn','f-vp'],day:['f-dh','f-dt']}[c];k.forEach(x=>$(x).value='');if(c==='guests')$('f-gq').value=1;
  toast('Adicionado');$(k[0]).focus({preventScroll:true})});
const tira=(c,id,fixo,m)=>{const v={...S[c][id]};fixo?salva(c,id,{hide:true}):salva(c,id,null);toast(m,()=>fixo?salva(c,id,{hide:false}):salva(c,id,v))};
const copia=async(t,m)=>{try{await navigator.clipboard.writeText(t);toast(m)}catch{toast('Não deu para copiar neste aparelho.')}};
const A={
 epoca:k=>{const p=P();salva('plan','main',p.season===k&&!p.date?{season:null}:{season:k,date:p.date&&EP[k].s[p.date]?p.date:null})},
 dia:d=>{salva('plan','main',d?{date:d,season:EP.o.s[d]?'o':'p'}:{date:null});if(d)toast('Os prazos já mudaram para '+fd(D(d)))},
 voto:(d,q)=>salva('dates',d,{[q]:!S.dates[d]?.[q]}),
 outra:()=>{const d=$('outra').value;if(!/^20\d\d-\d\d-\d\d$/.test(d))return toast('Escolham uma data primeiro.');salva('plan','main',{date:d,season:EP.o.s[d]||d>=EP.o.ini&&d<=EP.o.fim?'o':d>=EP.p.ini&&d<=EP.p.fim?'p':null});toast('Os prazos já mudaram para '+fd(D(d)))},
 limpa:()=>{salva('plan','main',{date:null,season:null});toast('Data em aberto de novo.')},
 filtro:k=>{filtro=k;R.tarefas()},
 delt:i=>tira('tasks',i,T.some(t=>t[0]===i),'Tarefa removida.'),
 delb:i=>tira('budget',i,0,'Item removido.'),delg:i=>tira('guests',i,0,'Convidado removido.'),delv:i=>tira('vendors',i,0,'Fornecedor removido.'),
 delr:i=>tira('day',i,ROT.some(r=>r[0]===i),'Removido do roteiro.'),
 dele:i=>tira('team',i,ESC.some(r=>r[0]===i),'Função removida da escala.'),
 folha:v=>{folhaE=!!v;R.escTopo();R.escala()},
 outrap:i=>{const r=equipe().find(x=>x.id===i),n=novo();salva('team',n,{novo:true,g:r.g,f:r.f,...(ESC.some(x=>x[0]===i)?{a:i}:r.a?{a:r.a}:{})});toast('Mais um lugar em '+r.f+'.')},
 sub:i=>{const v={...S.team[i]};salva('team',i,{p:v.s,s:'',t:'',r:''});toast(v.s+' agora está nesta função.',()=>salva('team',i,{p:v.p||'',s:v.s,t:v.t||'',r:v.r||''}))},
 convite:i=>{const r=equipe().find(x=>x.id===i),p=P();if(!r.p)return toast('Escrevam o nome da pessoa primeiro.');
  copia([`Oi, ${r.p}! Tudo bem?`,'',`Vamos nos casar ${p.date?'no dia '+fd(D(p.date)):p.season==='o'?'no outono de 2027':p.season==='p'?'na primavera de 2028':'em breve e estamos escolhendo a data'}, e você é uma pessoa muito especial para nós. Por isso pensamos em você para esta parte: ${r.f}.${r.h?` A ideia é chegar às ${r.h}.`:''}`,r.o?'\n'+r.o:'','','Você aceita? Se não puder, fique à vontade para dizer.','','Com carinho,','Andrew e Bia'].filter((x,n,a)=>x||a[n-1]).join('\n'),'Convite copiado. É só colar na conversa.')},
 copiae:()=>{const l=equipe(),p=P(),f=l.filter(semNome).length;if(f===l.length)return toast('Coloquem pelo menos um nome primeiro.');
  copia(['Escala do casamento de Andrew e Bia',p.date?fd(D(p.date)):p.season?EP[p.season].nome:'Data a definir',...PARTES.flatMap(([k,n])=>{const x=l.filter(r=>r.g===k&&!semNome(r));return x.length?['',n,...x.map(r=>`• ${r.f}: ${r.p}${r.h?', chegar às '+r.h:''}${r.r==='sim'?'':' (a confirmar)'}`)]:[]})].join('\n'),f?`Escala copiada. ${f===1?'1 função sem ninguém ficou':f+' funções sem ninguém ficaram'} de fora.`:'Escala copiada.')},
 usa:i=>{const v=S.vendors[i];salva('budget',v.t||'local',{real:v.p});toast('Preço colocado como contratado no orçamento.')}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b){const[a,...x]=b.dataset.a.split('|');A[a](...x)}});
$('gc').onclick=()=>copia(['Nome\tQuantos\tLado\tResposta\tMesa\tObservação',...Object.values(S.guests).sort((a,b)=>(a.n||'').localeCompare(b.n||'','pt')).map(g=>[g.n,g.q||1,nome(g.l||'2'),(RESP.find(r=>r[0]===(g.r||''))||RESP[0])[1],g.m||'',g.o||''].join('\t'))].join('\n'),'Lista copiada. Dá para colar em uma planilha.');
$('cop').onclick=()=>{const p=P(),ab=tarefas().filter(t=>!t.ok).sort((a,b)=>prazo(a)-prazo(b)).slice(0,5);
  copia(['Nosso casamento',p.date?`Data: ${fd(D(p.date))}, faltam ${dias(D(p.date))} dias`:p.season?`Época: ${EP[p.season].nome}, dia em aberto`:'Época: ainda decidindo entre outono de 2027 e primavera de 2028',p.total?`Orçamento: ${usd(p.total)}, ${usd(soma(itens(),b=>b.pago))} pago`:'',`Convidados na lista: ${pess(()=>1)}`,'','Próximos passos:',...ab.map(t=>`• ${t.t} (${nome(t.q)})`)].filter((x,i)=>x||i===4).join('\n'),'Resumo copiado. É só colar na conversa.')};

/* ---------- abas ---------- */
const ABAS=[...$('nav').children].map(a=>a.hash.slice(1));
function aba(ini){const h=ABAS.includes(location.hash.slice(1))?location.hash.slice(1):'inicio';
  for(const k of ABAS)$('s-'+k).hidden=k!==h;
  for(const a of $('nav').children){const on=a.hash==='#'+h;on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current');if(on)$('nav').scrollLeft=a.offsetLeft-$('nav').clientWidth/2+a.offsetWidth/2}
  if(!ini)scrollTo(0,0)}
addEventListener('hashchange',()=>aba());

/* ---------- a árvore ---------- */
function cena(p){let s=7;const r=(a=0,b=1)=>{s=(s*16807)%2147483647;return a+(b-a)*(s/2147483647)};const id=p.id;let o='';
  o+=`<defs><linearGradient id="cena-${id}-ceu" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${p.sky[0]}"/><stop offset="1" stop-color="${p.sky[1]}"/></linearGradient><linearGradient id="cena-${id}-tronco" x1="0" x2="1"><stop stop-color="${p.tr[0]}"/><stop offset=".55" stop-color="${p.tr[1]}"/><stop offset="1" stop-color="${p.tr[2]}"/></linearGradient></defs><rect x="-900" width="3000" height="600" fill="url(#cena-${id}-ceu)"/><circle cx="${p.sun[0]}" cy="${p.sun[1]}" r="62" fill="${p.sun[2]}"/>`;
  o+=`<path d="M-900 380C-640 300 -480 420 -260 372S140 330 400 385 700 340 860 360 1160 330 1340 385 1700 320 2100 370V600H-900Z" fill="${p.h[0]}"/>`;
  for(let i=0;i<112;i++){const x=-900+i*27+r(-8,8),y=425+Math.sin(i*.5)*14;o+=`<ellipse cx="${x.toFixed()}" cy="${y.toFixed()}" rx="${r(18,30).toFixed()}" ry="${r(20,36).toFixed()}" fill="${p.m[Math.floor(r(0,p.m.length))]}"/>`}
  o+=`<path d="M-900 430C-500 470 -200 425 0 432S380 430 600 432 1010 410 1200 436 1800 470 2100 425V600H-900Z" fill="${p.h[1]}"/><path d="M-900 540C-500 520 -160 500 80 488S420 470 600 470 960 474 1140 490 1700 525 2100 545V600H-900Z" fill="${p.h[2]}"/><path d="M572 474C560 520 520 560 470 600H730C680 560 640 520 628 474Z" fill="${p.path}"/>`;
  o+=`<ellipse cx="640" cy="490" rx="250" ry="17" fill="${p.sh}" opacity=".45"/>`;
  o+=`<path d="M548 494C574 470 570 400 560 340 540 300 500 270 452 240L464 226C520 250 556 274 580 306 584 250 576 200 560 150L578 146C598 196 606 246 606 292 630 252 676 226 730 208L738 224C690 246 652 280 638 336 630 400 634 470 662 494 624 484 590 484 548 494Z" fill="url(#cena-${id}-tronco)"/>`;
  const B=[];for(let i=0;i<150;i++){const a=r(0,6.283),d=Math.sqrt(r()),x=600+Math.cos(a)*d*345,y=188+Math.sin(a)*d*142-(1-Math.abs(x-600)/345)*24;B.push([x,y,r(34,62),(x-430)*.0011+(y-60)*.0036+r(-.16,.16)])}
  B.sort((a,b)=>b[3]-a[3]);const n=p.c.length;for(const[x,y,q,k]of B){const i=Math.max(0,Math.min(n-1,Math.floor((1-k)*n)));o+=`<ellipse cx="${x.toFixed()}" cy="${y.toFixed()}" rx="${q.toFixed()}" ry="${(q*.74).toFixed()}" fill="${p.c[i]}"/>`}
  for(let i=0;i<230;i++){const a=r(0,6.283),d=Math.sqrt(r(.05,1.15)),x=600+Math.cos(a)*d*350,y=182+Math.sin(a)*d*146,k=(x-430)*.0011+(y-60)*.0036;o+=p.leaf(x,y,r(5,9),r(0,360),p.c[Math.max(0,Math.min(n-1,Math.floor((1.25-k)*n+r(-1,1))))])}
  o+=`<g fill="none" stroke="${p.tr[2]}" stroke-width="2"><path d="M330 292Q440 372 560 322"/><path d="M640 322Q760 376 872 290"/></g>`;
  for(const[x0,y0,cx,cy,x1,y1]of[[330,292,440,372,560,322],[640,322,760,376,872,290]])for(let i=1;i<9;i++){const t=i/9,u=1-t,x=u*u*x0+2*u*t*cx+t*t*x1,y=u*u*y0+2*u*t*cy+t*t*y1+7;o+=`<circle cx="${x.toFixed()}" cy="${y.toFixed()}" r="11" fill="#fff3b0" opacity=".4"/><circle cx="${x.toFixed()}" cy="${y.toFixed()}" r="5.5" fill="#fff6c9"/>`}
  for(const[y,e,d]of[[490,.72,122],[556,1.12,172]])for(const l of[-1,1])for(let i=0;i<4;i++){const x=600+l*(d+i*46*e);o+=`<g transform="translate(${x} ${y}) scale(${e})"><path d="M-13 0V26M13 0V26M-13 -2V-34M13 -2V-34" stroke="${p.cs}" stroke-width="3.5"/><rect x="-15" y="-36" width="30" height="20" rx="4" fill="#fff"/><rect x="-16" y="-4" width="32" height="7" rx="2" fill="#fff"/><path d="M-15 -20h30v4h-30z" fill="${p.cs}" opacity=".35"/></g>`}
  o+=`<ellipse cx="612" cy="552" rx="76" ry="9" fill="${p.sh}" opacity=".5"/><g transform="translate(600 552)"><path d="M-46 -2C-40 -40 -36 -58 -32 -76H-8C-4 -56 2 -36 8 -2 -8 5 -30 5 -46 -2Z" fill="#fff"/><path d="M-14 -76H-8C-4 -56 2 -36 8 -2 2 1 -6 3 -12 3 -10 -30 -10 -56 -14 -76Z" fill="#e8d5df"/><path d="M-31 -78C-33 -94 -30 -101 -20 -102 -10 -101 -7 -94 -9 -78Z" fill="#fff"/><path d="M-33 -120C-42 -90 -44 -60 -40 -40 -26 -34 -12 -36 -4 -42 -4 -70 -6 -96 -9 -120Z" fill="#fff" opacity=".62"/><circle cx="-20" cy="-114" r="11.5" fill="#4a2318"/><circle cx="-20" cy="-121" r="6.5" fill="#4a2318"/><path d="M-27 -124q7 -7 14 0l-2 4h-10z" fill="${p.c[n-2]}"/><path d="M14 0V-52H46V0H33L30 -40 27 0Z" fill="#2a1a3d"/><path d="M12 -46C10 -76 12 -98 20 -102H40C48 -98 50 -76 48 -46Z" fill="#372350"/><path d="M34 -102H40C48 -98 50 -76 48 -46H36C39 -70 38 -90 34 -102Z" fill="#241536"/><path d="M14 -92C6 -80 0 -68 -4 -58L2 -53C10 -62 16 -70 20 -80Z" fill="#372350"/><path d="M-12 -90C-8 -78 -6 -68 -5 -58L1 -56C1 -70 -2 -82 -7 -92Z" fill="#c98b6b"/><circle cx="-1" cy="-55" r="4.5" fill="#c98b6b"/><rect x="26" y="-108" width="8" height="8" fill="#c98b6b"/><circle cx="30" cy="-116" r="11.5" fill="#2b1712"/><path d="M20 -112a11 11 0 0 0 20 0l-2 7h-16z" fill="#c98b6b"/></g>`;
  for(let i=0;i<84;i++){const x=r(-200,1400),y=i<42?r(250,460):r(476,592);if(Math.abs(x-600)<70&&y>420)continue;o+=p.leaf(x,y,r(5,8),r(0,360),p.c[Math.floor(r(1,n))])}
  return o}
const folha=(x,y,q,a,c)=>`<path transform="translate(${x.toFixed()} ${y.toFixed()}) rotate(${a.toFixed()})" d="M0 ${-q.toFixed(1)}Q${(q*.8).toFixed(1)} 0 0 ${q.toFixed(1)}Q${(-q*.8).toFixed(1)} 0 0 ${-q.toFixed(1)}Z" fill="${c}"/>`;
const petala=(x,y,q,a,c)=>`<ellipse transform="translate(${x.toFixed()} ${y.toFixed()}) rotate(${a.toFixed()})" rx="${(q*.85).toFixed(1)}" ry="${(q*.55).toFixed(1)}" fill="${c}"/>`;
$('co').innerHTML=cena({id:'o',sky:['#f9b23e','#ffe2a0'],sun:[210,150,'#fff0c2'],h:['#dd7a34','#a83f22','#d99433'],m:['#c4521f','#9c2a1f','#e07f24','#b5401d'],path:'#f3cf8d',sh:'#6b2a14',tr:['#8a4a2c','#5d2c1b','#3d1a12'],c:['#7a1020','#a51b26','#cc3122','#e6581f','#f58c21','#ffc244'],cs:'#6b2a14',leaf:folha});
$('cp').innerHTML=cena({id:'p',sky:['#6cc7d3','#d8f3e6'],sun:[990,130,'#fffbe0'],h:['#74bd9a','#3f9a63','#7cc465'],m:['#4aa56b','#2f8a56','#f0a3c2','#63b56f'],path:'#f0e2bd',sh:'#1f5c3c',tr:['#8a5a48','#5f3a33','#402522'],c:['#bb3f79','#d9659a','#ee8db5','#f8b3cf','#fdd6e4','#fff4f8'],cs:'#5f3a33',leaf:petala});

/* ---------- início ---------- */
$('f-eg').innerHTML=op(PARTES,'c');$('f-tp').innerHTML=op(FASES.map(f=>[f[0],f[2]]),'a');$('f-vt').innerHTML=op(CAT.filter(c=>c[0]!=='reserva').map(c=>[c[0],c[1]]),'local');
$('gf').innerHTML+=op([['0','A convidar'],...RESP.slice(1)],'x');
function comeca(d){for(const n in R)R[n]();aba(1);if(d&&d.f)for(const k in d.f)if($(k))$(k).value=d.f[k];liga()}
const h=window.claude?.hot;h?.snapshot?.(()=>({f:Object.fromEntries([...document.querySelectorAll('[id^=f-]')].map(e=>[e.id,e.value]))}));
h?.ready?h.ready(comeca):comeca(h?.data);
}
