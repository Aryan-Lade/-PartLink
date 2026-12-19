export interface OcrLine {
  text: string;
  confidence: number;
}

export interface OcrProvider {
  extract(imagePath: string): Promise<{ lines: OcrLine[] }>;
}

const SAMPLES: OcrLine[][] = [
  [
    { text: '6205 2R5 SKF - 12 pcs - 340', confidence: 0.72 },
    { text: 'B-52 Fenner V Belt - 8 nos', confidence: 0.91 },
    { text: 'M12 PNP Sensor - 4 pcs', confidence: 0.88 },
  ],
  [
    { text: '6203-ZZ NBC - 20 nos', confidence: 0.94 },
    { text: 'LC1D09 Contactor - 3 pcs', confidence: 0.85 },
  ],
];

// TODO: swap with Google Vision / Tesseract.js / Azure OCR
export class MockOcrProvider implements OcrProvider {
  async extract(imagePath: string): Promise<{ lines: OcrLine[] }> {
    const idx = imagePath.length % SAMPLES.length;
    return { lines: SAMPLES[idx] };
  }
}

export const ocrProvider = new MockOcrProvider();
