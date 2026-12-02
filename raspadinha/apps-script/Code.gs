/**
 * Raspadinha Kerigma Modas - registro central (Google Planilhas + Apps Script)
 *
 * O sorteio é feito AQUI (no servidor), não no navegador. Assim:
 *  - ninguém consegue "recarregar a página" para sortear de novo;
 *  - cada telefone só participa uma vez (duplicidade é barrada e registrada);
 *  - a planilha vira o histórico oficial da loja.
 */

var SHEET_PLAYS = 'Participantes';
var SHEET_BLOCKED = 'Tentativas bloqueadas';

// Descontos e chances (pesos). Quanto maior o peso, mais provável.
var PRIZES = [
  { percent: 10, weight: 35 },
  { percent: 12, weight: 25 },
  { percent: 15, weight: 20 },
  { percent: 18, weight: 12 },
  { percent: 20, weight: 8 }
];

function doGet() {
  return json_({ ok: true, service: 'raspadinha-kerigma' });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000); // evita duas jogadas simultâneas do mesmo telefone
    var body = JSON.parse(e.postData.contents || '{}');
    if (body.action !== 'play') return json_({ ok: false, error: 'acao_invalida' });
    return json_(play_(body));
  } catch (err) {
    return json_({ ok: false, error: 'erro_servidor' });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

function play_(body) {
  var name = String(body.name || '').trim().replace(/\s+/g, ' ').slice(0, 80);
  var phone = normalizePhone_(body.phone);
  if (name.length < 2) return { ok: false, error: 'nome_invalido' };
  if (!phone) return { ok: false, error: 'telefone_invalido' };

  var sheet = getSheet_(SHEET_PLAYS, [
    'Data/Hora', 'Nome', 'Telefone', 'Desconto (%)', 'Código do cupom', 'Status', 'Resgatado em', 'Observação'
  ]);

  // Já participou? (compara o telefone normalizado)
  var last = sheet.getLastRow();
  if (last > 1) {
    var phones = sheet.getRange(2, 3, last - 1, 1).getValues();
    for (var i = 0; i < phones.length; i++) {
      if (String(phones[i][0]) === phone) {
        var row = sheet.getRange(i + 2, 1, 1, 6).getValues()[0];
        logBlocked_(name, phone);
        return {
          ok: true,
          status: 'existing',
          name: row[1],
          percent: row[3],
          code: row[4]
        };
      }
    }
  }

  var prize = draw_();
  var code = newCode_(sheet);
  var r = sheet.getLastRow() + 1;
  sheet.getRange(r, 3).setNumberFormat('@');
  sheet.getRange(r, 1, 1, 8).setValues([[new Date(), name, phone, prize.percent, code, 'Não resgatado', '', '']]);
  sheet.getRange(r, 1).setNumberFormat('dd/MM/yyyy HH:mm:ss');

  return { ok: true, status: 'new', name: name, percent: prize.percent, code: code };
}

function draw_() {
  var total = 0, i;
  for (i = 0; i < PRIZES.length; i++) total += PRIZES[i].weight;
  var n = Math.random() * total;
  for (i = 0; i < PRIZES.length; i++) {
    n -= PRIZES[i].weight;
    if (n < 0) return PRIZES[i];
  }
  return PRIZES[0];
}

function newCode_(sheet) {
  var alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  var existing = {};
  var last = sheet.getLastRow();
  if (last > 1) {
    sheet.getRange(2, 5, last - 1, 1).getValues().forEach(function (v) { existing[v[0]] = true; });
  }
  var code;
  do {
    code = 'KER-';
    for (var i = 0; i < 6; i++) code += alphabet.charAt(Math.floor(Math.random() * alphabet.length));
  } while (existing[code]);
  return code;
}

function normalizePhone_(raw) {
  var d = String(raw || '').replace(/\D/g, '');
  if (d.indexOf('55') === 0 && d.length > 11) d = d.slice(2);
  if (d.length !== 10 && d.length !== 11) return '';
  return '55' + d;
}

function logBlocked_(name, phone) {
  var sh = getSheet_(SHEET_BLOCKED, ['Data/Hora', 'Nome informado', 'Telefone']);
  var r = sh.getLastRow() + 1;
  sh.getRange(r, 3).setNumberFormat('@');
  sh.getRange(r, 1, 1, 3).setValues([[new Date(), name, phone]]);
  sh.getRange(r, 1).setNumberFormat('dd/MM/yyyy HH:mm:ss');
}

function getSheet_(name, headers) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
