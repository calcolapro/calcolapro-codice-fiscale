/*!
 * calcolapro-codice-fiscale
 * Calcolo, validazione, omocodia e decodifica del codice fiscale italiano.
 * Zero dipendenze. Funziona in Node.js e nel browser.
 *
 * Calcolatore online: https://calcolapro.com/calcolo-codice-fiscale/
 * Calcolo inverso:    https://calcolapro.com/codice-fiscale-inverso/
 *
 * (c) CalcolaPro - MIT License
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.CodiceFiscale = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var MESI = "ABCDEHLMPRST";
  var OMOCODIA = "LMNPQRSTUV";
  // Posizioni (0-based) dei caratteri numerici sostituibili per omocodia
  var POS_OMOCODIA = [14, 13, 12, 10, 9, 7, 6];

  var DISPARI = {
    0: 1, 1: 0, 2: 5, 3: 7, 4: 9, 5: 13, 6: 15, 7: 17, 8: 19, 9: 21,
    A: 1, B: 0, C: 5, D: 7, E: 9, F: 13, G: 15, H: 17, I: 19, J: 21,
    K: 2, L: 4, M: 18, N: 20, O: 11, P: 3, Q: 6, R: 8, S: 12, T: 14,
    U: 16, V: 10, W: 22, X: 25, Y: 24, Z: 23
  };

  var REGEX = /^[A-Z]{6}[0-9LMNPQRSTUV]{2}[ABCDEHLMPRST][0-9LMNPQRSTUV]{2}[A-Z][0-9LMNPQRSTUV]{3}[A-Z]$/;

  function pulisci(testo) {
    return String(testo || "")
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toUpperCase()
      .replace(/[^A-Z]/g, "");
  }

  function consonanti(s) { return s.replace(/[AEIOU]/g, ""); }
  function vocali(s) { return s.replace(/[^AEIOU]/g, ""); }

  function codiceCognome(cognome) {
    var s = pulisci(cognome);
    return (consonanti(s) + vocali(s) + "XXX").slice(0, 3);
  }

  function codiceNome(nome) {
    var s = pulisci(nome);
    var c = consonanti(s);
    if (c.length >= 4) return c[0] + c[2] + c[3];
    return (c + vocali(s) + "XXX").slice(0, 3);
  }

  function carattereControllo(primi15) {
    var somma = 0;
    for (var i = 0; i < 15; i++) {
      var ch = primi15[i];
      if (i % 2 === 0) {
        somma += DISPARI[ch];
      } else {
        somma += /[0-9]/.test(ch) ? Number(ch) : ch.charCodeAt(0) - 65;
      }
    }
    return String.fromCharCode(65 + (somma % 26));
  }

  function parseData(data) {
    if (data instanceof Date) {
      return { anno: data.getFullYear(), mese: data.getMonth() + 1, giorno: data.getDate() };
    }
    var m = String(data).match(/^(\d{4})-(\d{2})-(\d{2})$/) ||
            String(data).match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    if (!m) throw new Error("Data non valida: usa AAAA-MM-GG o GG/MM/AAAA");
    if (m[1].length === 4) return { anno: +m[1], mese: +m[2], giorno: +m[3] };
    return { anno: +m[3], mese: +m[2], giorno: +m[1] };
  }

  /**
   * Calcola il codice fiscale.
   * @param {Object} p
   * @param {string} p.cognome
   * @param {string} p.nome
   * @param {"M"|"F"} p.sesso
   * @param {string|Date} p.dataNascita  "AAAA-MM-GG", "GG/MM/AAAA" o Date
   * @param {string} p.codiceCatastale  codice Belfiore del comune (es. "H501" Roma) o Z+3 cifre per lo Stato estero
   * @returns {string}
   */
  function calcola(p) {
    if (!p) throw new Error("Parametri mancanti");
    var sesso = String(p.sesso || "").toUpperCase();
    if (sesso !== "M" && sesso !== "F") throw new Error("Sesso deve essere M o F");
    var catastale = String(p.codiceCatastale || "").toUpperCase().trim();
    if (!/^[A-Z][0-9]{3}$/.test(catastale)) throw new Error("Codice catastale non valido (es. H501)");
    var d = parseData(p.dataNascita);
    if (d.mese < 1 || d.mese > 12 || d.giorno < 1 || d.giorno > 31) throw new Error("Data non valida");

    var giorno = d.giorno + (sesso === "F" ? 40 : 0);
    var primi15 =
      codiceCognome(p.cognome) +
      codiceNome(p.nome) +
      String(d.anno).slice(-2) +
      MESI[d.mese - 1] +
      (giorno < 10 ? "0" : "") + giorno +
      catastale;
    return primi15 + carattereControllo(primi15);
  }

  /** Verifica formato e carattere di controllo (accetta anche gli omocodici). */
  function valida(cf) {
    var s = String(cf || "").toUpperCase().trim();
    if (!REGEX.test(s)) return false;
    return carattereControllo(s.slice(0, 15)) === s[15];
  }

  /** Riporta un codice omocodico alla forma base (lettere -> cifre). */
  function normalizzaOmocodia(cf) {
    var a = String(cf).toUpperCase().split("");
    POS_OMOCODIA.forEach(function (i) {
      var k = OMOCODIA.indexOf(a[i]);
      if (k >= 0) a[i] = String(k);
    });
    var base = a.slice(0, 15).join("");
    return base + carattereControllo(base);
  }

  /** Genera i 7 codici omocodici (sostituzioni progressive da destra). */
  function omocodici(cf) {
    var base = normalizzaOmocodia(cf).split("");
    var out = [];
    POS_OMOCODIA.forEach(function (i) {
      base[i] = OMOCODIA[Number(base[i])];
      var primi15 = base.slice(0, 15).join("");
      out.push(primi15 + carattereControllo(primi15));
    });
    return out;
  }

  /**
   * Decodifica (calcolo inverso): sesso, data di nascita e codice catastale.
   * Il secolo è stimato: anni futuri rispetto a oggi -> 1900.
   */
  function decodifica(cf, oggi) {
    if (!valida(cf)) throw new Error("Codice fiscale non valido");
    var s = normalizzaOmocodia(cf);
    var aa = Number(s.slice(6, 8));
    var mese = MESI.indexOf(s[8]) + 1;
    var gg = Number(s.slice(9, 11));
    var sesso = gg > 40 ? "F" : "M";
    if (gg > 40) gg -= 40;
    var annoCorrente = (oggi || new Date()).getFullYear();
    var anno = 2000 + aa > annoCorrente ? 1900 + aa : 2000 + aa;
    var pad = function (n) { return (n < 10 ? "0" : "") + n; };
    return {
      cognome: s.slice(0, 3),
      nome: s.slice(3, 6),
      sesso: sesso,
      dataNascita: anno + "-" + pad(mese) + "-" + pad(gg),
      codiceCatastale: s.slice(11, 15),
      natoAllEstero: s[11] === "Z",
      omocodico: s !== String(cf).toUpperCase().trim()
    };
  }

  return {
    calcola: calcola,
    valida: valida,
    decodifica: decodifica,
    omocodici: omocodici,
    normalizzaOmocodia: normalizzaOmocodia,
    codiceCognome: codiceCognome,
    codiceNome: codiceNome,
    carattereControllo: carattereControllo
  };
});
