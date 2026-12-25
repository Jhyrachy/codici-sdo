# Codici SDO

Ricerca dei codici ICD-10-IM (diagnosi) e CIPI (procedure) a partire da ICD-9-CM, con filtri e prontuari per specialità (per ora: urologia).
Per i dimessi dal 1° gennaio 2027 (DM 23 ottobre 2025). Versione delle tabelle: ICD-10-IM e CIPI 2025, Delta 1.0.

**Strumento non ufficiale**, non approvato dal Ministero della Salute. Limiti e fonti: `fonti.html`. Non inserire dati di pazienti, nemmeno nelle segnalazioni.

## Contenuto
- `originali/`: i file del Ministero, identici a quelli pubblicati (impronte SHA-256 in `dati/indice.json`)
- `dati/`: le stesse tabelle in JSON, riga per riga, senza modifiche; `indice.json` contiene anche le nostre scelte (specialità, scorciatoie)
- `nucleo.js`: unisce le tabelle nel browser e cerca; `app.js`: interfaccia; `sw.js`: uso senza rete

## Tabelle e licenze
Le tabelle sono distribuite con licenza [CC BY-NC-ND 4.0](https://creativecommons.org/licenses/by-nc-nd/4.0/deed.it), da [questa pagina del Ministero](https://www.salute.gov.it/new/it/tema/assistenza-ospedaliera-sdo/documentazione-tecnica/):

- Ministero della Salute e Regione Autonoma Friuli-Venezia Giulia, Elenco sistematico ICD-10-IM, versione 2025 (Delta 1.0 - TR). Licenza: CC BY-NC-ND 4.0
- Ministero della Salute e Regione Autonoma Friuli-Venezia Giulia, Tabella di transcodifica generale ICD-9-CM/ICD-10-IM, versione 2025 (Delta 1.0 - TR). Licenza: CC BY-NC-ND 4.0
- Ministero della Salute e Regione Autonoma Friuli-Venezia Giulia, Tabella di transcodifica speciale ICD-10-IM/ICD-9-CM, versione 2025 (Delta 1.0 - TR). Licenza: CC BY-NC-ND 4.0
- Ministero della Salute, Elenco sistematico CIPI, versione 2025 (Delta 1.0 - 1° dicembre 2026). Licenza: CC BY-NC-ND 4.0
- Ministero della Salute, Tabella di transcodifica generale da ICD-9-CM verso CIPI, versione 2025 (Delta 1.0 - 1° dicembre 2026). Licenza: CC BY-NC-ND 4.0
- Ministero della Salute, Tabella di transcodifica speciale da CIPI verso ICD-9-CM, versione 2025 (Delta 1.0 - 1° dicembre 2026). Licenza: CC BY-NC-ND 4.0
