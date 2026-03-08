/**
 * KI-Bildanalyse – React Native kompatibel.
 * DOM APIs (Image, Canvas, document) sind in RN nicht verfügbar.
 * Stattdessen verwenden wir einfache Fallback-Logik.
 */

/** Analysiert ein Bild und gibt einen kurzen KI-ähnlichen Kommentar zurück. */
export async function getImageComment(
  dataUrl: string,
  roastLevel: number
): Promise<string> {
  // In React Native there is no Canvas API, so we return a generic comment
  const mild = [
    'Bild erkannt. Mal sehen was ich daraus machen kann.',
    'Bild geladen. Lass uns loslegen.',
    'Alles klar, Bild ist da!',
  ];
  const medium = [
    'Bild erkannt. Ich schau mir das mal an...',
    'Okay, Bild ist da. Mal sehen was du drauf hast.',
    'Fettes Bild. Lass mich das analysieren.',
  ];
  const hard = [
    'Bild geladen. Hoffentlich ist da mehr drauf als leere Seiten.',
    'Okay, Bild ist da. Da seh ich jeden Fehler, Bro.',
    'Bild erkannt. Hast wohl Angst, dass ich zu viel sehe?',
  ];

  const pool = roastLevel <= 2 ? mild : roastLevel <= 3 ? medium : hard;
  return pool[Math.floor(Math.random() * pool.length)];
}

/** OCR – not available in React Native without a native module. Returns empty string. */
export async function extractTextFromImage(dataUrl: string, lang: string = 'deu+eng'): Promise<string> {
  console.warn('OCR (Tesseract.js) ist in React Native nicht verfügbar. Nutze einen nativen OCR-Service.');
  return '';
}
