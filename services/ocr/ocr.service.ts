// Dynamic imports are used inside methods to prevent SSR evaluation errors (e.g. ReferenceError: DOMMatrix is not defined)

export interface OCRResult {
  success: boolean;
  transcript: string;
  source: "OCR_IMAGE" | "PDF_TEXT" | "PDF_OCR";
  pages: number;
}

export class OCRService {
  /**
   * Automatically detects file type and extracts clinical text transcript.
   * If PDF:
   *   1. Tries to extract text using pdf-parse.
   *   2. If text is extracted (>= 20 chars), returns PDF_TEXT.
   *   3. If text is insufficient or empty, rasterizes the PDF to images
   *      using pdf-to-png-converter and runs Tesseract.js OCR page-by-page.
   * If Image:
   *   Runs Tesseract.js OCR directly.
   */
  async extractText(fileBuffer: Buffer, mimeType: string): Promise<OCRResult> {
    const isPDF = mimeType === "application/pdf" || mimeType.endsWith("/pdf");

    // Add a global 90-second timeout to prevent background process hangs
    const timeoutDuration = 90000;
    let timeoutId: NodeJS.Timeout | undefined;

    const timeoutPromise = new Promise<never>((_, reject) => {
      timeoutId = setTimeout(() => {
        reject(new Error("Text extraction timed out. Please enter the transcript manually."));
      }, timeoutDuration);
    });

    const extractionPromise = (async (): Promise<OCRResult> => {
      if (isPDF) {
        let textPdfSuccess = false;
        let pdfText = "";
        let pageCount = 1;

        // Step A: Attempt standard PDF Text Parsing
        try {
          const { PDFParse } = await import("pdf-parse");
          const parser = new PDFParse({ data: fileBuffer });
          const result = await parser.getText();
          pdfText = result.text ? result.text.trim() : "";
          pageCount = result.total || 1;

          if (pdfText.replace(/\s+/g, "").length >= 20) {
            textPdfSuccess = true;
          }
        } catch (err) {
          console.warn("Standard PDF parsing failed, falling back to OCR rendering:", err);
        }

        if (textPdfSuccess) {
          return {
            success: true,
            transcript: pdfText,
            source: "PDF_TEXT",
            pages: pageCount,
          };
        }

        // Step B: Scanned PDF Fallback (Render pages to PNG and run OCR)
        try {
          const { pdfToPng } = await import("pdf-to-png-converter");
          const pngPages = await pdfToPng(fileBuffer, {
            viewportScale: 2.0, // Scale up for optimal OCR accuracy
          });

          if (!pngPages || pngPages.length === 0) {
            throw new Error("No pages could be rendered from the scanned PDF.");
          }

          let combinedTranscript = "";
          // Instantiate a single Tesseract worker to run OCR across all pages efficiently
          const { createWorker } = await import("tesseract.js");
          const worker = await createWorker("eng");

          for (const page of pngPages) {
            const {
              data: { text },
            } = await worker.recognize(page.content!);
            combinedTranscript += `--- Page ${page.pageNumber} ---\n${text.trim()}\n\n`;
          }

          await worker.terminate();

          return {
            success: true,
            transcript: combinedTranscript.trim(),
            source: "PDF_OCR",
            pages: pngPages.length,
          };
        } catch (ocrError: unknown) {
          const msg = ocrError instanceof Error ? ocrError.message : String(ocrError);
          throw new Error(`Scanned PDF OCR failed: ${msg}`);
        }
      } else {
        // Step C: Image OCR (PNG, JPG, JPEG)
        try {
          const { createWorker } = await import("tesseract.js");
          const worker = await createWorker("eng");
          const {
            data: { text },
          } = await worker.recognize(fileBuffer);
          await worker.terminate();

          return {
            success: true,
            transcript: text.trim(),
            source: "OCR_IMAGE",
            pages: 1,
          };
        } catch (imageError: unknown) {
          const msg = imageError instanceof Error ? imageError.message : String(imageError);
          throw new Error(`Image OCR failed: ${msg}`);
        }
      }
    })();

    try {
      const result = await Promise.race([extractionPromise, timeoutPromise]);
      return result;
    } finally {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    }
  }
}

export const ocrService = new OCRService();
