const assert = require("assert");
const CF = require("./index.js");

// Calcolo base
assert.strictEqual(
  CF.calcola({ cognome: "Rossi", nome: "Mario", sesso: "M", dataNascita: "1980-01-01", codiceCatastale: "H501" }),
  "RSSMRA80A01H501U"
);

// Nome con 4+ consonanti (1a, 3a, 4a)
assert.strictEqual(CF.codiceNome("Gianfranco"), "GFR");
// Cognome corto
assert.strictEqual(CF.codiceCognome("Fo"), "FOX");
// Accenti e apostrofi
assert.strictEqual(CF.codiceCognome("D'Amico"), "DMC");
assert.strictEqual(CF.codiceNome("Nicolò"), "NCL");

// Donna: giorno + 40
const donna = CF.calcola({ cognome: "Bianchi", nome: "Laura", sesso: "F", dataNascita: "15/06/1992", codiceCatastale: "F205" });
assert.strictEqual(donna.slice(9, 11), "55");
assert.ok(CF.valida(donna));

// Validazione
assert.ok(CF.valida("RSSMRA80A01H501U"));
assert.ok(!CF.valida("RSSMRA80A01H501A"));
assert.ok(!CF.valida("ABC"));

// Omocodia
const omo = CF.omocodici("RSSMRA80A01H501U");
assert.strictEqual(omo.length, 7);
omo.forEach((c) => {
  assert.ok(CF.valida(c), c);
  assert.strictEqual(CF.normalizzaOmocodia(c), "RSSMRA80A01H501U");
});

// Decodifica
const d = CF.decodifica("RSSMRA80A01H501U", new Date("2026-12-13"));
assert.deepStrictEqual(
  { s: d.sesso, n: d.dataNascita, c: d.codiceCatastale },
  { s: "M", n: "1980-01-01", c: "H501" }
);
const d2 = CF.decodifica(donna, new Date("2026-12-13"));
assert.strictEqual(d2.sesso, "F");
assert.strictEqual(d2.dataNascita, "1992-06-15");
assert.strictEqual(CF.decodifica(omo[6], new Date("2026-12-13")).omocodico, true);

console.log("Tutti i test superati.");
