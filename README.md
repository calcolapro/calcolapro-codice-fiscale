# calcolapro-codice-fiscale

Libreria JavaScript **senza dipendenze** per calcolare, validare e decodificare il **codice fiscale italiano**, con gestione completa dell'**omocodia**. Funziona in Node.js e direttamente nel browser.

È lo stesso algoritmo usato dal calcolatore online di [CalcolaPro](https://calcolapro.com/), dove puoi provarlo senza scrivere codice:

- [Calcolo del codice fiscale online](https://calcolapro.com/calcolo-codice-fiscale/) (con elenco completo dei comuni ISTAT)
- [Codice fiscale inverso](https://calcolapro.com/codice-fiscale-inverso/): data di nascita, sesso e comune partendo dal codice

**Demo:** [controllo di più codici fiscali insieme](https://calcolapro.github.io/calcolapro-codice-fiscale/), con esportazione in CSV.

> *English summary below.*

## Installazione

```bash
npm install github:calcolapro/calcolapro-codice-fiscale
```

Oppure nel browser, senza build:

```html
<script src="index.js"></script>
<script>
  console.log(CodiceFiscale.valida("RSSMRA80A01H501U")); // true
</script>
```

## Uso

```js
const CF = require("calcolapro-codice-fiscale");

CF.calcola({
  cognome: "Rossi",
  nome: "Mario",
  sesso: "M",
  dataNascita: "1980-01-01",   // anche "01/01/1980" o un oggetto Date
  codiceCatastale: "H501"      // Roma
});
// -> "RSSMRA80A01H501U"

CF.valida("RSSMRA80A01H501U");      // true
CF.decodifica("RSSMRA80A01H501U");
// -> { cognome: "RSS", nome: "MRA", sesso: "M", dataNascita: "1980-01-01",
//      codiceCatastale: "H501", natoAllEstero: false, omocodico: false }

CF.omocodici("RSSMRA80A01H501U");   // i 7 codici omocodici possibili
CF.normalizzaOmocodia("RSSMRA80A01H50MM"); // -> "RSSMRA80A01H501U"
```

## Come funziona l'algoritmo (in breve)

| Caratteri | Contenuto | Regola |
|---|---|---|
| 1-3 | Cognome | prime 3 consonanti, poi vocali, poi X |
| 4-6 | Nome | se ci sono 4+ consonanti: 1a, 3a e 4a; altrimenti come il cognome |
| 7-8 | Anno | ultime due cifre dell'anno di nascita |
| 9 | Mese | lettera da A (gennaio) a T (dicembre): A B C D E H L M P R S T |
| 10-11 | Giorno e sesso | giorno di nascita; per le donne +40 |
| 12-15 | Luogo | codice catastale (Belfiore) del comune, o Z + 3 cifre per lo Stato estero |
| 16 | Controllo | somma pesata dei caratteri in posizione pari e dispari, modulo 26 |

Accenti e apostrofi vengono rimossi (`D'Amico` -> `DMC`, `Nicolò` -> `NCL`).

Per trovare il codice catastale di un comune puoi usare la ricerca nella pagina [calcolo codice fiscale](https://calcolapro.com/calcolo-codice-fiscale/) di CalcolaPro.

## Limiti

- Il codice calcolato è una **stima**: l'unico codice fiscale valido è quello attribuito dall'Agenzia delle Entrate, che in caso di omocodia può assegnare una variante diversa.
- La decodifica stima il secolo di nascita (un anno "futuro" viene letto come 1900).

## Test

```bash
npm test
```

---

## English

Zero-dependency JavaScript library to **generate, validate and decode the Italian tax code (codice fiscale)**, including omocodia variants. Works in Node.js and in the browser. An online version with the full ISTAT municipality list is available at [calcolapro.com](https://calcolapro.com/calcolo-codice-fiscale/).

## Licenza / License

MIT © [CalcolaPro](https://calcolapro.com/)
