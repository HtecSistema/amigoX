const URL = "https://script.google.com/macros/s/AKfycbwGTScvSDquSZdTftZHy5o1noWTQBtJw8nSAgcIk95-3Mnm2z-V74HFKSZ5prpRRBpS1A/exec";
let codigoValidado = false;
let cadastroBloqueado = false;
const LINK_APP = "https://htecsistema.github.io/amigoX/";
const CONTATO_HELIO = "91986032155";
// NOVO - DATA DE LIBERAÇÃO DO SORTEIO - MUDA AQUI
const DATA_LIBERACAO = new Date("2026-12-15T20:00:00");
const TEXTO_LIBERACAO = "15/12 a partir das 20:00";

function podeSortear(){
  return new Date() >= DATA_LIBERACAO;
}

function msgSistema(texto, tipo){
  let m = document.getElementById('msg-sistema');
  if(!m) return;
  m.style.display = 'block';
  m.innerText = texto;
  if(tipo === 'erro'){ m.style.background = '#FEE2E2'; m.style.color = '#DC2626'; }
  else { m.style.background = '#DCFCE7'; m.style.color = '#166534'; }
  setTimeout(() => { m.style.display = 'none'; }, 4000);
}

function mascaraZap(el){
  let v = el.value.replace(/\D/g,'').slice(0,11);
  if(v.length > 10) v = v.replace(/(\d{2})(\d{5})(\d{0,4})/, '($1) $2-$3');
  else if(v.length > 6) v = v.replace(/(\d{2})(\d{4})(\d{0,4})/, '($1) $2-$3');
  else if(v.length > 2) v = v.replace(/(\d{2})(\d{0,5})/, '($1) $2');
  else if(v.length > 0) v = v.replace(/(\d{0,2})/, '($1');
  el.value = v;
}

async function carregarAdmin(){
  let meuZap = (document.getElementById('fContato').value || '').replace(/\D/g,'').slice(-11);
  if(meuZap !== CONTATO_HELIO) return;
  if(!codigoValidado) return;
  const painel = document.getElementById('painelAdmin');
  if(!painel) return;
  painel.style.display = 'block';
  // NÃO gera mais nada aqui, só mostra os 3 checkbox
}


async function carregarAdminListaEnviar(){
  let r = await fetch(URL + "?acao=listar&t=" + Date.now());
  let d = await r.json();
  let html = "";
  d.lista.forEach(p => {
    let zap = String(p.contato||"").replace(/\D/g,'');
    if(zap.length === 11) zap = '55' + zap;
    html += `<div style="display:flex;justify-content:space-between;align-items:center;border-top:1px solid #F3F4F6;padding:10px 0">
      <div><b>${p.nome}</b><br><span style="font-size:12px;color:#6B7280">${p.contato} - Código: <b>${p.codigo}</b></span></div>
      <button onclick="enviarAcesso('${p.nome}','${zap}','${p.codigo}')" style="background:#16A34A;color:#fff;border:none;padding:10px 14px;border-radius:10px;font-weight:800;cursor:pointer">📲 ENVIAR</button>
    </div>`;
  });
  document.getElementById('listaAdmin').innerHTML = html;
}


function enviarAcesso(nome, zap, codigo){
  const msg = `🎁 AMIGO X\nOi ${nome}!\n\nAqui, seu acesso para sorteio do AMIGO X:\nLink: ${LINK_APP}\nSeu código de acesso: ${codigo}\n\nEntra no link, digita teu Zap e esse código pra liberar e fazer o sorteio do seu AMIGO X.\n\n⏳ Sorteio será *liberado HOJE* ${TEXTO_LIBERACAO}`;
  window.open('https://wa.me/'+zap+'?text='+encodeURIComponent(msg),'_blank');
}

async function buscarDados(codigoJaValidado){
  let zapBusca = (document.getElementById('fContato').value || '').replace(/\D/g,'').slice(-11);
  // USA O CÓDIGO QUE JÁ FOI VALIDADO, NÃO LÊ DE NOVO DO CAMPO
  let cod = (codigoJaValidado || document.getElementById('fCodigo').value || '').trim().toLowerCase();
  if(zapBusca.length < 10){ msgSistema('⚠️ Informe o seu WhatsApp!', 'erro'); return; }
  if(!cod){ msgSistema('⚠️ Digite o seu código!', 'erro'); return; }
  // BUSCA SÓ PELO CÓDIGO DA COLUNA G
  let r = await fetch(URL + "?acao=buscar&contato=" + encodeURIComponent(zapBusca) + "&codigo=" + encodeURIComponent(cod));
  let d = await r.json();
  if(d.erro){ msgSistema(d.erro, 'erro'); return; }
  document.getElementById('fItem').value = d.item || "";
  document.getElementById('fNome').value = d.nome || "";
  document.getElementById('fPresente').value = d.presente || "";
  document.getElementById('fStatus').value = d.status || "";
  document.getElementById('fData').value = d.data || "";
  if(String(d.status||'').toUpperCase().includes('SORTEOU')){
    mostrarMeuSorteado();
  }
}

async function confirmarCodigo(){
  const dig = (document.getElementById('fCodigo').value||'').trim().toLowerCase();
  let zap = (document.getElementById('fContato').value || '').replace(/\D/g,'').slice(-11);
  if(zap.length < 10){ msgSistema('⚠️ Informe o seu WhatsApp com DDD!', 'erro'); document.getElementById('fContato').focus(); return; }
  if(!dig){ msgSistema('⚠️ Digite o seu código de acesso', 'erro'); document.getElementById('fCodigo').focus(); return; }
  // SÓ 1 FETCH - VALIDAR JÁ TRAZ OS DADOS
  let r = await fetch(URL + "?acao=validarcodigo&contato=" + encodeURIComponent(zap) + "&codigo=" + encodeURIComponent(dig));
  let d = await r.json();

  if(d.ok){
    codigoValidado = true;
    document.getElementById('erro-codigo').style.display='none';
    document.getElementById('fPresente').disabled = false;
    document.getElementById('btnSalvar').disabled = false;
    // PREENCHE DIRETO, SEM SEGUNDO FETCH
    document.getElementById('fItem').value = d.item || "";
    document.getElementById('fNome').value = d.nome || "";
    document.getElementById('fPresente').value = d.presente || "";
    document.getElementById('fStatus').value = d.status || "";
    document.getElementById('fData').value = d.data || "";
    if(podeSortear()){
      document.getElementById('btnAmigoX').disabled = false;
      document.getElementById('btnAmigoX').innerText = "🎲 MEU AMIGO X";
      msgSistema('✅ Código confirmado! Liberado pra alterar e sortear.', 'ok');
    } else {
      document.getElementById('btnAmigoX').disabled = true;
      document.getElementById('btnAmigoX').innerText = "⏳ SORTEIO EM " + TEXTO_LIBERACAO;
      msgSistema('✅ Código certo! Pode alterar seu presente. Sorteio libera em ' + TEXTO_LIBERACAO, 'ok');
      document.getElementById('resultado').innerText = "⏳ Sorteio libera em\n" + TEXTO_LIBERACAO;
    }
    if(String(d.status||'').toUpperCase().includes('SORTEOU')){
      mostrarMeuSorteado();
    }
    if(zap === CONTATO_HELIO) carregarAdmin();
    document.getElementById('fPresente').focus();
  } else {
    codigoValidado = false;
    document.getElementById('fNome').value = "";
    document.getElementById('fItem').value = "";
    document.getElementById('fPresente').value = "";
    document.getElementById('fStatus').value = "";
    document.getElementById('fData').value = "";
    document.getElementById('boxMeuSorteado').style.display = 'none';
    document.getElementById('boxPresente').style.display = 'none';
    document.getElementById('resultado').innerText = "Aguardando\nsorteio...";
    document.getElementById('fPresente').disabled = true;
    document.getElementById('btnSalvar').disabled = true;
    document.getElementById('btnAmigoX').disabled = true;
    document.getElementById('erro-codigo').style.display='block';
    document.getElementById('fCodigo').value='';
    document.getElementById('fCodigo').focus();
  }
}


async function salvarPresente(){
  if(!codigoValidado){ msgSistema('⚠️ Valida o código primeiro!', 'erro'); return; }
  let zap = (document.getElementById('fContato').value || '').replace(/\D/g,'').slice(-11);
  let cod = (document.getElementById('fCodigo').value||'').trim().toLowerCase();
  let p = document.getElementById('fPresente').value.trim();
  let r = await fetch(URL+"?acao=salvarpresente&contato="+encodeURIComponent(zap)+"&codigo="+encodeURIComponent(cod)+"&presente="+encodeURIComponent(p));
  let d = await r.json();
  if(d.erro) msgSistema(d.erro, 'erro'); else msgSistema('✅ Presente atualizado!', 'ok');
}


// NOVO - CANCELAR INSCRIÇÃO
async function cancelarInscricao(){
  // TRAVA - DEPOIS QUE SORTEOU NÃO CANCELA MAIS
  let statusAtual = (document.getElementById('fStatus').value || '').toUpperCase();
  if(statusAtual.includes('SORTEOU') || statusAtual.includes('SORTEADO')){
    msgSistema('⚠️ Você já fez o sorteio, não dá mais pra cancelar!', 'erro');
    return;
  }
  if(!codigoValidado){ msgSistema('⚠️ Valida o código primeiro pra cancelar!', 'erro'); return; }
  let zap = (document.getElementById('fContato').value || '').replace(/\D/g,'').slice(-11);
  let cod = (document.getElementById('fCodigo').value||'').trim().toLowerCase();
  let nome = document.getElementById('fNome').value || "você";
  if(!confirm("Tem certeza que quer CANCELAR sua inscrição, " + nome + "? Não dá pra voltar!")) return;
  let r = await fetch(URL + "?acao=cancelar&contato=" + encodeURIComponent(zap) + "&codigo=" + encodeURIComponent(cod));
  let d = await r.json();
  if(d.erro){ msgSistema('⚠️ ' + d.erro, 'erro'); return; }
  msgSistema('✅ Inscrição cancelada! Você foi movido para Cancelado.', 'ok');
  document.getElementById('fContato').value = "";
  document.getElementById('fCodigo').value = "";
  document.getElementById('fNome').value = "";
  document.getElementById('fPresente').value = "";
  document.getElementById('fItem').value = "";
  document.getElementById('fStatus').value = "";
  document.getElementById('fData').value = "";
  codigoValidado = false;
}

async function meuAmigoX(){
  if(!codigoValidado){ msgSistema('⚠️ Valida o código primeiro!', 'erro'); return; }
  // NOVO - TRAVA SORTEIO ANTES DA HORA
  if(!podeSortear()){
    msgSistema('⏳ Aguarde até ' + TEXTO_LIBERACAO + ' para fazer o sorteio!', 'erro');
    document.getElementById('resultado').innerText = "⏳ Sorteio libera em\n" + TEXTO_LIBERACAO;
    return;
  }

  let zap = (document.getElementById('fContato').value || '').replace(/\D/g,'').slice(-11);
  let cod = (document.getElementById('fCodigo').value||'').trim().toLowerCase();
  if(zap.length < 10){ msgSistema('⚠️ Informe o seu WhatsApp!', 'erro'); return; }
  if(!cod){ msgSistema('⚠️ Digite o seu código!', 'erro'); return; }
  document.getElementById('resultado').innerText="Sorteando...";
  let r = await fetch(URL+"?acao=meuamigox&contato="+encodeURIComponent(zap)+"&codigo="+encodeURIComponent(cod)+"&t="+Date.now());
  let d = await r.json();
  if(d.erro){
    document.getElementById('resultado').innerText=d.erro;

   if(d.jaSorteou){
      document.getElementById('resultado').innerText="⚠️ Você já fez seu sorteio: "+d.nome;
      document.getElementById('boxPresente').style.display='block';
      document.getElementById('txtPresente').innerText=d.presente;
      document.getElementById('btnAmigoX').disabled = true;
      document.getElementById('btnAmigoX').innerText = "✅ VOCÊ JÁ SORTEOU";
      mostrarMeuSorteado();
    }
    return;
  }
  document.getElementById('btnAmigoX').disabled = true;
  document.getElementById('btnAmigoX').innerText = "✅ VOCÊ JÁ SORTEOU";
  document.getElementById('resultado').innerText="🏆 Você tirou: "+d.nome;
  document.getElementById('boxPresente').style.display='block';
  document.getElementById('txtPresente').innerText=d.presente;
  document.getElementById('restantes').innerText="Restam "+d.restantes;
  document.getElementById('cItem').innerText=d.item;
  document.getElementById('cNome').innerText=d.nome;
  document.getElementById('cPres').innerText=d.presente;
  document.getElementById('cStatus').innerText="SORTEADO";
  document.getElementById('cData').innerText=d.data;
  let zapZap = (document.getElementById('fContato').value || '').replace(/\D/g,'');
  if(zapZap.length === 11) zapZap = '55' + zapZap;
  const msg = `🎁 AMIGO X\nOi ${d.meuNome}! Você tirou: ${d.nome}\nPresente: ${d.presente}`;
  window.open('https://wa.me/'+zapZap+'?text='+encodeURIComponent(msg),'_blank');
}

// NOVO - CADASTRO DE NOVO PARTICIPANTE

function mostrarCadastro(){
  if(cadastroBloqueado){
    msgSistema('⚠️ Cadastro encerrado! O primeiro sorteio já foi feito.', 'erro');
    return;
  }
  document.getElementById('boxAcesso').style.display='none';
  document.getElementById('boxCadastro').style.display='block';
  document.getElementById('cadNome').focus();
}

function voltarAcesso(){
  document.getElementById('boxCadastro').style.display='none';
  document.getElementById('boxAcesso').style.display='block';
}

async function cadastrarNovo(){
  let nome = (document.getElementById('cadNome').value||'').trim();
  let zap = (document.getElementById('cadZap').value||'').replace(/\D/g,'').slice(-11);
  let presente = (document.getElementById('cadPresente').value||'').trim();
  if(cadastroBloqueado){
    msgSistema('⚠️ Cadastro encerrado! O primeiro sorteio já foi feito.', 'erro');
    return;
  }

  function avisoCad(msg, campo){
    let mCad = document.getElementById('msg-cadastro');
    if(mCad){ mCad.style.display = 'block'; mCad.innerText = '⚠️ ' + msg; }
    if(campo){
      document.getElementById(campo).focus();
      document.getElementById(campo).style.borderColor = '#DC2626';
    }
  }
  document.getElementById('cadNome').style.borderColor = '#E2E8F0';
  document.getElementById('cadZap').style.borderColor = '#E2E8F0';
  document.getElementById('cadPresente').style.borderColor = '#E2E8F0';
  if(nome.length < 3){ avisoCad('Precisa preencher o campo Seu Nome Completo', 'cadNome'); return; }
  if(zap.length < 10){ avisoCad('Precisa preencher o campo Seu WhatsApp', 'cadZap'); return; }
  if(!presente){ avisoCad('Precisa preencher o campo Presente que você quer ganhar', 'cadPresente'); return; }
  document.getElementById('btnCadastrar').innerText = 'Cadastrando...';
  document.getElementById('btnCadastrar').disabled = true;
  let r = await fetch(URL + "?acao=cadastrar&nome=" + encodeURIComponent(nome) + "&contato=" + encodeURIComponent(zap) + "&presente=" + encodeURIComponent(presente));
  let d = await r.json();
  document.getElementById('btnCadastrar').innerText = '✅ FINALIZAR CADASTRO';
  document.getElementById('btnCadastrar').disabled = false;
  if(d.erro){
    let mCad = document.getElementById('msg-cadastro');
    if(mCad){ mCad.style.display = 'block'; mCad.innerText = '⚠️ ' + d.erro; }
    if(d.erro.toLowerCase().includes('nome')){
      document.getElementById('cadNome').focus();
      document.getElementById('cadNome').style.borderColor = '#DC2626';
    }
    if(d.erro.toLowerCase().includes('zap') || d.erro.toLowerCase().includes('contato')){
      document.getElementById('cadZap').focus();
      document.getElementById('cadZap').style.borderColor = '#DC2626';
    }
    return;
  }
  // Preenche acesso automático
  document.getElementById('fContato').value = document.getElementById('cadZap').value;
  document.getElementById('fCodigo').value = d.codigo;
  voltarAcesso();
  msgSistema('✅ Cadastro feito! Seu código é ' + d.codigo, 'ok');
  // Gera mensagem no Zap
  let zapZap = zap;
  if(zapZap.length === 11) zapZap = '55' + zapZap;
  const msg = `🎁 AMIGO X\nOi ${nome}!\n\nSeu cadastro foi feito com sucesso!\n\nTeu código de acesso: ${d.codigo}\nLink: ${LINK_APP}\n\n✅ Você já pode alterar seu presente.\n⏳ O sorteio do Amigo X inicia em ${TEXTO_LIBERACAO}.\n\nEntra no link, digita teu Zap e esse código pra participar!`;
  window.open('https://wa.me/'+zapZap+'?text='+encodeURIComponent(msg),'_blank');
}

document.addEventListener('DOMContentLoaded', () => {
  const cContato = document.getElementById('fContato');
  const cCodigo = document.getElementById('fCodigo');
  const cPresente = document.getElementById('fPresente');
  if(cContato){
    cContato.addEventListener('input', () => mascaraZap(cContato));
    cContato.addEventListener('keydown', (e) => {
      if(e.key === 'Enter'){ e.preventDefault(); cCodigo.focus(); }
    });
  }
  if(cCodigo){
    cCodigo.addEventListener('keydown', (e) => {
      if(e.key === 'Enter'){ e.preventDefault(); confirmarCodigo(); }
    });
  }
  if(cPresente){
    cPresente.addEventListener('keydown', (e) => {
      if(e.key === 'Enter'){ e.preventDefault(); salvarPresente(); }
    });
  }
  const cadZap = document.getElementById('cadZap');
  if(cadZap){
    cadZap.addEventListener('input', () => mascaraZap(cadZap));
  }
  verificarCadastroAberto();
  // Mostra aviso de liberação no card
  const res = document.getElementById('resultado');
  if(res && !podeSortear()){
  res.innerHTML = "⏳ Sorteio libera em<br>" + TEXTO_LIBERACAO;
  }
});

// LISTAS ADMIN - SÓ HELIO - CAMPOS DESCONGELADOS
function marcarTodos(master, tbodyId){
  document.querySelectorAll('#'+tbodyId+' input[type="checkbox"]').forEach(c => c.checked = master.checked);
}

function limparTabela(tbodyId){
  // Limpa checkbox
  document.querySelectorAll('#'+tbodyId+' input[type="checkbox"]').forEach(c => c.checked = false);
  // Limpa checkbox do cabeçalho
  let thCheck = document.querySelector('#'+tbodyId).closest('table').querySelector('thead input[type="checkbox"]');
  if(thCheck) thCheck.checked = false;
  // Limpa campos descongelados
  document.querySelectorAll('#'+tbodyId+' input[type="text"]').forEach(i => i.value = '');
  // Limpa tabela
  document.getElementById(tbodyId).innerHTML = '';
}

async function carregarCadastro(){
  let r1 = await fetch(URL + "?acao=listar&t=" + Date.now());
  let d1 = await r1.json();
  let html1 = "";

(d1.lista || []).forEach(p => {
  let azul = String(p.status||'').toUpperCase().includes('JÁ SORTEOU') ? 'class="linha-azul"' : '';
  html1 += `<tr ${azul}>
    <td><input type="checkbox"></td>
    <td>${p.item||''}</td>
    <td>${p.nome||''}</td>
    <td>${p.contato||''}</td>
    <td>${p.codigo||''}</td>
    <td>${p.presente||''}</td>
    <td>${p.status||''}</td>
    <td>${p.data||''}</td>
  </tr>`;
});
  document.getElementById('tabelaCadastro').innerHTML = html1;
}

async function carregarSorteio(){
  let r2 = await fetch(URL + "?acao=listarSorteio&t=" + Date.now());
  let d2 = await r2.json();
  let html2 = "";
(d2.lista || []).forEach(p => {
  let azul = String(p.status||'').toUpperCase().includes('SORTEADO') ? 'class="linha-azul"' : '';
  html2 += `<tr ${azul}>
    <td><input type="checkbox"></td>
    <td>${p.item||''}</td>
    <td>${p.nome||''}</td>
    <td>${p.presente||''}</td>
    <td>${p.status||''}</td>
    <td>${p.data||''}</td>
  </tr>`;
});
  document.getElementById('tabelaSorteio').innerHTML = html2;
}

// 3 CHECKBOX - MOSTRA / GERA SÓ O QUE CLICAR
async function alternarListas(){
  let chkEnviar = document.getElementById('chkEnviar').checked;
  let chkCad = document.getElementById('chkCadastro').checked;
  let chkSor = document.getElementById('chkSorteio').checked;

  document.getElementById('boxEnviar').style.display = chkEnviar ? 'block' : 'none';
  document.getElementById('boxCadastroLista').style.display = chkCad ? 'block' : 'none';
  document.getElementById('boxSorteioLista').style.display = chkSor ? 'block' : 'none';

  if(chkEnviar && !document.getElementById('listaAdmin').innerHTML) carregarAdminListaEnviar();
  if(chkCad) carregarCadastro();
  if(chkSor) carregarSorteio();
}

// PESQUISA NA LISTA - BUSCA EM TODAS AS COLUNAS
function pesquisarLista(texto, tbodyId){
  let busca = texto.toLowerCase().trim();
  document.querySelectorAll('#'+tbodyId+' tr').forEach(linha => {
    let conteudo = linha.innerText.toLowerCase();
    linha.style.display = conteudo.includes(busca) ? '' : 'none';
  });
}

// MOSTRA QUEM EU TIREI + PRESENTE DELE
async function mostrarMeuSorteado(){
  let zap = (document.getElementById('fContato').value || '').replace(/\D/g,'').slice(-11);
  let cod = (document.getElementById('fCodigo').value||'').trim().toLowerCase();
  if(!zap) return;
  if(!cod) return;
  let r = await fetch(URL+"?acao=meuamigox&contato="+encodeURIComponent(zap)+"&codigo="+encodeURIComponent(cod)+"&t="+Date.now());
  let d = await r.json();
  if(d.nome){
    document.getElementById('boxMeuSorteado').style.display = 'block';
    document.getElementById('meuSorteadoNome').innerText = d.nome;
    document.getElementById('meuSorteadoPresente').innerText = d.presente || 'Não informou';
    document.getElementById('resultado').innerText = "🏆 Você tirou: " + d.nome;
    document.getElementById('boxPresente').style.display = 'block';
    document.getElementById('txtPresente').innerText = d.presente || 'Não informou';
  }
}

// LIMPAR ACESSO
function limparAcesso(){
  document.getElementById('fContato').value = "";
  document.getElementById('fCodigo').value = "";
  document.getElementById('fNome').value = "";
  document.getElementById('fPresente').value = "";
  document.getElementById('fItem').value = "";
  document.getElementById('fStatus').value = "";
  document.getElementById('fData').value = "";
  document.getElementById('resultado').innerText = "Aguardando\nsorteio...";
  document.getElementById('boxPresente').style.display = 'none';
  document.getElementById('boxMeuSorteado').style.display = 'none';
  document.getElementById('erro-codigo').style.display = 'none';
  document.getElementById('btnCancelar').style.display = 'block';
  codigoValidado = false;
  document.getElementById('fContato').focus();
}

// TRAVA CADASTRO DEPOIS DO PRIMEIRO SORTEIO
async function verificarCadastroAberto(){
  try{
    let r = await fetch(URL + "?acao=listarSorteio&t=" + Date.now());
    let d = await r.json();
    if((d.lista || []).length > 0){
      cadastroBloqueado = true;
      let btnCad = document.querySelector('.btn-cadastro');
      if(btnCad) btnCad.style.display = 'none';
    }
  }catch(e){}
}
