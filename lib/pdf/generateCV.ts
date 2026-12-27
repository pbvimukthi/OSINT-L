import { jsPDF } from 'jspdf';
import type { CVFormData, DynamicEntry } from '@/types/cv';
import { blobToJpegDataUrl } from '@/lib/utils/imageUtils';

export interface CVPdfInput {
  data: CVFormData;
  profilePhoto?: Blob | null;
  /** Optional pre-encoded JPEG data URL (useful for automated verification tests). */
  profilePhotoDataUrl?: string | null;
}

export interface BuiltCVPdf {
  doc: jsPDF;
  fileName: string;
}

/**
 * Migrated faithful implementation of the original OSNIT-L `generatePDF()` engine
 * using jsPDF 2.5.1.
 *
 * Preserves exact A4 geometry, column margins, 30x30mm photo placement, 35mm vertical
 * offset, font sizes, section ordering, bullet formatting, independent column page breaks,
 * Extra Notes column selection, footer placement, and filename convention.
 */
export async function buildCVPdfDocument(input: CVPdfInput): Promise<BuiltCVPdf> {
  const doc = new jsPDF();
  const { data } = input;

  // Exact original constants from index.html
  const pageWidth = doc.internal.pageSize.width;
  const pageHeight = doc.internal.pageSize.height;
  const leftX = 12;
  const rightX = 108;
  const columnWidth = 86;
  const marginBottom = 15;

  let yLeft = 35;
  let yRight = 35;

  // Profile Photo (upper-left, 30 x 30 mm)
  let imgData: string | null = input.profilePhotoDataUrl ?? null;
  if (!imgData && input.profilePhoto instanceof Blob && input.profilePhoto.size > 0) {
    imgData = await blobToJpegDataUrl(input.profilePhoto);
  }
  if (imgData) {
    doc.addImage(imgData, 'JPEG', leftX, yLeft, 30, 30);
  }

  // Name at top (centered horizontally at y = 22, 16pt bold black)
  const fullName = data.fullName.trim() ? data.fullName : 'Unnamed';
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(0, 0, 0);
  doc.text(fullName, pageWidth / 2, 22, { align: 'center' });

  // Original 35 mm vertical offset applied to both columns after photo placement
  yLeft += 35;
  yRight += 35;

  function checkPageBreak(y: number): number {
    if (y > pageHeight - marginBottom) {
      doc.addPage();
      return 15;
    }
    return y;
  }

  function addSection(
    title: string,
    entries: DynamicEntry[],
    ypos: number,
    xpos: number,
    width: number,
  ): number {
    const inputs = (entries ?? [])
      .map((item) => item.value.trim())
      .filter((v) => v);

    if (inputs.length > 0) {
      ypos = checkPageBreak(ypos);

      // Compact section header
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(0, 0, 0);
      doc.text(title, xpos, ypos);
      ypos += 5;

      // Content
      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');

      inputs.forEach((v) => {
        ypos = checkPageBreak(ypos);
        const lines: string[] = doc.splitTextToSize('• ' + v, width);
        lines.forEach((line) => {
          ypos = checkPageBreak(ypos);
          doc.text(line, xpos, ypos);
          ypos += 4;
        });
        ypos += 1;
      });
      ypos += 2;
    }
    return ypos;
  }

  function addSingleField(
    title: string,
    value: string,
    ypos: number,
    xpos: number,
    width: number,
  ): number {
    if (value) {
      ypos = checkPageBreak(ypos);
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(0, 0, 0);
      doc.text(title + ':', xpos, ypos);
      ypos += 5;

      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      const lines: string[] = doc.splitTextToSize(value.toString(), width);
      lines.forEach((line) => {
        ypos = checkPageBreak(ypos);
        doc.text(line, xpos, ypos);
        ypos += 4;
      });
      ypos += 2;
    }
    return ypos;
  }

  // Personal info - Left Column (exact order)
  yLeft = addSingleField('Date of Birth', data.dob, yLeft, leftX, columnWidth);
  yLeft = addSingleField('Age', data.age, yLeft, leftX, columnWidth);
  yLeft = addSingleField('Gender', data.gender, yLeft, leftX, columnWidth);
  yLeft = addSingleField('Nationality', data.nationality, yLeft, leftX, columnWidth);

  // Left column sections (exact order)
  yLeft = addSection('Aliases / Usernames', data.aliases, yLeft, leftX, columnWidth);
  yLeft = addSection('Addresses', data.addresses, yLeft, leftX, columnWidth);
  yLeft = addSection('Phone Numbers', data.phones, yLeft, leftX, columnWidth);
  yLeft = addSection('Email Addresses', data.emails, yLeft, leftX, columnWidth);
  yLeft = addSection('Locations', data.locations, yLeft, leftX, columnWidth);
  yLeft = addSection('Employment', data.jobs, yLeft, leftX, columnWidth);
  yLeft = addSection('LinkedIn / Resume', data.linkedin, yLeft, leftX, columnWidth);
  yLeft = addSection('Properties / Real Estate', data.properties, yLeft, leftX, columnWidth);
  yLeft = addSection('Business Registrations', data.businesses, yLeft, leftX, columnWidth);
  yLeft = addSection('Court Records', data.courts, yLeft, leftX, columnWidth);
  yLeft = addSection('Political Donations', data.politics, yLeft, leftX, columnWidth);

  // Right column sections (exact order)
  yRight = addSection('Degrees / Institutions', data.degrees, yRight, rightX, columnWidth);
  yRight = addSection('Certifications / Awards', data.certs, yRight, rightX, columnWidth);
  yRight = addSection('Social Media', data.socials, yRight, rightX, columnWidth);
  yRight = addSection('Blogs / Posts', data.blogs, yRight, rightX, columnWidth);
  yRight = addSection('Websites / Portfolios', data.websites, yRight, rightX, columnWidth);
  yRight = addSection('GitHub Repositories', data.github, yRight, rightX, columnWidth);
  yRight = addSection('Family / Relatives', data.family, yRight, rightX, columnWidth);
  yRight = addSection('Friends / Connections', data.friends, yRight, rightX, columnWidth);
  yRight = addSection('Relationships / Dating', data.relationships, yRight, rightX, columnWidth);
  yRight = addSection('Hobbies / Interests', data.hobbies, yRight, rightX, columnWidth);
  yRight = addSection('Travel / Preferences', data.travel, yRight, rightX, columnWidth);
  yRight = addSection('Shopping / Wishlists', data.shopping, yRight, rightX, columnWidth);
  yRight = addSection('Opinions / Beliefs', data.beliefs, yRight, rightX, columnWidth);

  // Extra Notes: placed in whichever column has the smaller current vertical position
  const extraNotes = data.extraNotes.trim();
  if (extraNotes) {
    if (yLeft <= yRight) {
      yLeft = addSingleField('Extra Notes', extraNotes, yLeft, leftX, columnWidth);
    } else {
      yRight = addSingleField('Extra Notes', extraNotes, yRight, rightX, columnWidth);
    }
  }

  // Footer on every page
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(7);
    doc.setTextColor(120, 120, 120);
    doc.text('Made with OSNIT-L by R3DF0X', 15, pageHeight - 8);
  }

  const fileName = fullName.replace(/\s+/g, '_') + '_CV.pdf';
  return { doc, fileName };
}

export async function generateCVPdf(input: CVPdfInput): Promise<string> {
  const { doc, fileName } = await buildCVPdfDocument(input);
  doc.save(fileName);
  return fileName;
}
