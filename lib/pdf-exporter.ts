/**
 * PDF Exporter helper utility
 * Uses html2canvas-pro and jspdf directly to prevent errors parsing modern colors (like oklch)
 * and to support client-side multi-page PDF document generation.
 */

interface PDFExportOptions {
  filename?: string;
  margin?: number | [number, number, number, number];
}

export async function exportToPDF(element: HTMLElement, options: PDFExportOptions = {}) {
  if (typeof window === "undefined") return;

  const { filename = "document.pdf", margin = 15 } = options;
  const marginNum = typeof margin === "number" ? margin : margin[0];

  // Create a clean offscreen clone for rendering to prevent visual glitches on the active workspace page
  const cloned = element.cloneNode(true) as HTMLElement;
  cloned.style.position = "absolute";
  cloned.style.top = "-9999px";
  cloned.style.left = "-9999px";
  cloned.style.width = "820px"; // Align width with typical editor rendering
  cloned.style.height = "auto";
  cloned.style.minHeight = "0";
  cloned.style.maxHeight = "none";
  cloned.style.boxShadow = "none";
  cloned.style.border = "none";
  cloned.style.background = "#ffffff";
  cloned.style.color = "#1f2937";
  cloned.style.padding = "40px"; // Add base printing padding
  document.body.appendChild(cloned);

  try {
    // Dynamically import html2canvas-pro and jspdf to support Next.js SSR
    // @ts-ignore
    const html2canvas = (await import("html2canvas-pro")).default;
    // @ts-ignore
    const { jsPDF } = await import("jspdf");

    // Capture the offscreen cloned element with double resolution scaling
    const canvas = await html2canvas(cloned, {
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: "#ffffff",
    });

    // Remove the cloned element immediately after rendering
    document.body.removeChild(cloned);

    const imgData = canvas.toDataURL("image/jpeg", 0.95);
    const pdf = new jsPDF({
      orientation: "portrait" as const,
      unit: "mm",
      format: "a4",
    });

    // Set document properties metadata
    const docTitleMeta = filename.replace(/\.pdf$/i, "");
    pdf.setProperties({
      title: docTitleMeta,
      subject: "Exported Document",
      creator: "AuraDoc Workspace",
      author: "AuraDoc"
    });

    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    
    const contentWidth = pageWidth - (2 * marginNum);
    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;
    
    // Scale height accordingly
    const contentHeight = (canvasHeight * contentWidth) / canvasWidth;
    
    let heightLeft = contentHeight;
    let position = marginNum;
    const pageHeightLimit = pageHeight - (2 * marginNum);

    // Render first page
    pdf.addImage(imgData, "JPEG", marginNum, position, contentWidth, contentHeight);
    heightLeft -= pageHeightLimit;

    // Loop and split canvas vertically onto subsequent PDF pages
    while (heightLeft > 0) {
      position = heightLeft - contentHeight + marginNum; // Calculate slice offset
      pdf.addPage();
      pdf.addImage(imgData, "JPEG", marginNum, position, contentWidth, contentHeight);
      heightLeft -= pageHeightLimit;
    }

    pdf.save(filename);
  } catch (error) {
    if (cloned.parentNode) {
      cloned.parentNode.removeChild(cloned);
    }
    console.error("Failed to generate PDF using html2canvas-pro:", error);
    throw error;
  }
}
