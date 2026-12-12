export interface DatiCalcolo {
  cognome: string;
  nome: string;
  sesso: "M" | "F";
  dataNascita: string | Date;
  codiceCatastale: string;
}

export interface Decodifica {
  cognome: string;
  nome: string;
  sesso: "M" | "F";
  dataNascita: string;
  codiceCatastale: string;
  natoAllEstero: boolean;
  omocodico: boolean;
}

export function calcola(dati: DatiCalcolo): string;
export function valida(cf: string): boolean;
export function decodifica(cf: string, oggi?: Date): Decodifica;
export function omocodici(cf: string): string[];
export function normalizzaOmocodia(cf: string): string;
export function codiceCognome(cognome: string): string;
export function codiceNome(nome: string): string;
export function carattereControllo(primi15: string): string;
