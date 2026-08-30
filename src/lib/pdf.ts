import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { format } from 'date-fns';
import { Student } from '@/types';

export interface PdfSessionData {
  date: string;
  day: string;
  time: string;
  faculty: string;
  subject: string;
  year: string;
  semester: string;
  branch?: string;
}

export const generateReportPDF = (
  students: Student[],
  records: any[], // using any to avoid cyclic imports if AttendanceRecord isn't exported here, but let's use the right type
  dateRange: string
) => {
  const doc = new jsPDF();
  const totalClasses = records.length;

  // Reusable page border and footer function
  const drawPageElements = (data?: any) => {
    // Outer Border (Navy)
    doc.setDrawColor(30, 58, 138); 
    doc.setLineWidth(0.5);
    doc.rect(10, 10, 190, 277);

    // Inner Border (Gold)
    doc.setDrawColor(202, 138, 4); 
    doc.setLineWidth(0.2);
    doc.rect(11.5, 11.5, 187, 274);

    // Footer
    doc.setFontSize(8);
    doc.setTextColor(100);
    doc.setFont('helvetica', 'normal');
    doc.text(`Generated On: ${format(new Date(), 'dd/MM/yyyy, hh:mm:ss a')}`, 15, 282);
  };

  // --- PAGE 1 HEADER ---

  // 2. Headings
  doc.setTextColor(0);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('MAHAMAYA POLYTECHNIC OF IT, HARIHARPUR, GORAKHPUR', 105, 45, { align: 'center' });
  
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.text('DEPARTMENT OF ELECTRONICS ENGINEERING', 105, 51, { align: 'center' });
  
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('CONSOLIDATED ATTENDANCE REPORT', 105, 62, { align: 'center' });

  // 3. Meta Grid
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('Period', 18, 72);
  doc.text(':', 36, 72);
  doc.text(dateRange, 40, 72);
  
  doc.text('Total Classes', 115, 72);
  doc.text(':', 140, 72);
  doc.text(String(totalClasses), 144, 72);

  // Divider
  doc.setDrawColor(200);
  doc.setLineWidth(0.2);
  doc.line(15, 78, 195, 78);

  // --- TABLE ---
  const tableData = students.map((student, index) => {
    const classesAttended = records.filter(r => r.presentIds.includes(student.id)).length;
    const classesAbsent = totalClasses - classesAttended;
    const percentage = totalClasses > 0 ? ((classesAttended / totalClasses) * 100).toFixed(2) + '%' : '0%';
    
    return [
      student.rollNo || String(index + 1).padStart(2, '0'),
      student.name,
      String(classesAttended),
      String(classesAbsent),
      percentage
    ];
  });

  autoTable(doc, {
    startY: 85,
    head: [['Roll No.', 'Student Name', 'Present', 'Absent', 'Percentage']],
    body: tableData,
    theme: 'grid',
    headStyles: {
      fillColor: [58, 130, 158], // Official teal/blue
      textColor: 255,
      fontStyle: 'bold',
      halign: 'left'
    },
    styles: {
      fontSize: 10,
      cellPadding: 4,
      textColor: [50, 50, 50],
      lineColor: [220, 220, 220]
    },
    columnStyles: {
      0: { halign: 'center', cellWidth: 25 },
      1: { halign: 'left' },
      2: { halign: 'center', cellWidth: 25 },
      3: { halign: 'center', cellWidth: 25 },
      4: { halign: 'center', cellWidth: 25 }
    },
    didDrawPage: drawPageElements
  });

  doc.save(`Consolidated_Report_${dateRange.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`);
};
export const generateOfficialPDF = (
  students: Student[],
  presentIds: string[],
  absentIds: string[],
  session: PdfSessionData
) => {
  const doc = new jsPDF();
  const total = students.length;
  const presentCount = presentIds.length;
  const absentCount = absentIds.length;
  const presentPercent = total > 0 ? ((presentCount / total) * 100).toFixed(2) + '%' : '0%';

  // Reusable page border and footer function
  const drawPageElements = (data?: any) => {
    // Outer Border (Navy)
    doc.setDrawColor(30, 58, 138); 
    doc.setLineWidth(0.5);
    doc.rect(10, 10, 190, 277);

    // Inner Border (Gold)
    doc.setDrawColor(202, 138, 4); 
    doc.setLineWidth(0.2);
    doc.rect(11.5, 11.5, 187, 274);

    // Footer
    doc.setFontSize(8);
    doc.setTextColor(100);
    doc.setFont('helvetica', 'normal');
    doc.text(`Generated On: ${format(new Date(), 'dd/MM/yyyy, hh:mm:ss a')}`, 15, 282);
  };

  // --- PAGE 1 HEADER ---
  
  // 2. Headings
  doc.setTextColor(0);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('MAHAMAYA POLYTECHNIC OF IT, HARIHARPUR, GORAKHPUR', 105, 45, { align: 'center' });
  
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.text('DEPARTMENT OF ELECTRONICS ENGINEERING', 105, 51, { align: 'center' });
  
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('ATTENDANCE REPORT', 105, 62, { align: 'center' });

  // 3. Meta Grid
  const drawField = (label: string, value: string, x: number, y: number) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(label, x, y);
    doc.text(':', x + 18, y);
    doc.text(value, x + 22, y);
  };

  const leftX = 18;
  const rightX = 115;
  
  drawField('Date', session.date, leftX, 72);
  drawField('Day', session.day, leftX, 79);
  drawField('Branch', session.branch || 'Electronics Engineering', leftX, 86);

  drawField('Semester', session.semester, rightX, 72);
  drawField('Subject', session.subject, rightX, 79);
  drawField('Faculty', session.faculty, rightX, 86);

  // Divider
  doc.setDrawColor(200);
  doc.setLineWidth(0.2);
  doc.line(15, 92, 195, 92);

  // 4. Summary Box
  doc.setDrawColor(200);
  doc.setLineWidth(0.2);
  doc.roundedRect(15, 97, 180, 25, 2, 2);

  // Summary Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('ATTENDANCE SUMMARY', 105, 103, { align: 'center' });
  doc.line(15, 106, 195, 106);

  // Summary Verticals
  doc.line(75, 106, 75, 122);
  doc.line(135, 106, 135, 122);

  // Summary Values
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text('Total Students:', 45, 111, { align: 'center' });
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text(String(total), 45, 118, { align: 'center' });

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text('Present:', 105, 111, { align: 'center' });
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text(String(presentCount), 105, 118, { align: 'center' });

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text('Absent:', 165, 111, { align: 'center' });
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text(String(absentCount), 160, 118, { align: 'center' });

  // Present % Pill (Placed in Absent column as per design reference layout)
  doc.setFillColor(34, 197, 94); // emerald-500
  doc.roundedRect(168, 114.5, 16, 4.5, 2, 2, 'F');
  doc.setFontSize(7);
  doc.setTextColor(255);
  doc.text(presentPercent, 176, 117.8, { align: 'center' });

  // --- TABLE ---
  // Only include students who are present in the PDF table
  const presentStudents = students.filter(student => presentIds.includes(student.id));
  
  const tableData = presentStudents.map((student, index) => {
    return [
      student.rollNo || String(index + 1).padStart(2, '0'),
      student.name,
      'PRESENT'
    ];
  });

  autoTable(doc, {
    startY: 128,
    head: [['S.No.', 'Student Name', 'Status']],
    body: tableData,
    theme: 'grid',
    headStyles: {
      fillColor: [58, 130, 158], // Official teal/blue
      textColor: 255,
      fontStyle: 'bold',
      halign: 'left'
    },
    styles: {
      fontSize: 10,
      cellPadding: 4,
      textColor: [50, 50, 50],
      lineColor: [220, 220, 220]
    },
    columnStyles: {
      0: { halign: 'center', cellWidth: 25 },
      1: { halign: 'left' },
      2: { halign: 'left', cellWidth: 45 }
    },
    willDrawCell: (data) => {
      if (data.column.index === 2 && data.cell.section === 'body') {
        if (data.cell.raw === 'PRESENT') {
          doc.setTextColor(21, 128, 61); // emerald-700
        } else {
          doc.setTextColor(220, 38, 38); // red-600
        }
        doc.setFont('helvetica', 'bold');
      }
    },
    didDrawCell: (data) => {
      // Draw status icons
      if (data.column.index === 2 && data.cell.section === 'body') {
        const isPresent = data.cell.raw === 'PRESENT';
        const iconX = data.cell.x + data.cell.width - 12; 
        const iconY = data.cell.y + data.cell.height / 2;

        if (isPresent) {
          doc.setFillColor(34, 197, 94); // emerald-500
          doc.circle(iconX, iconY, 3, 'F');
          doc.setDrawColor(255);
          doc.setLineWidth(0.6);
          doc.line(iconX - 1.2, iconY, iconX - 0.2, iconY + 1.2);
          doc.line(iconX - 0.2, iconY + 1.2, iconX + 1.5, iconY - 1.5);
        } else {
          doc.setFillColor(239, 68, 68); // red-500
          doc.circle(iconX, iconY, 3, 'F');
          doc.setDrawColor(255);
          doc.setLineWidth(0.6);
          doc.line(iconX - 1.2, iconY - 1.2, iconX + 1.2, iconY + 1.2);
          doc.line(iconX + 1.2, iconY - 1.2, iconX - 1.2, iconY + 1.2);
        }
      }
    },
    didDrawPage: drawPageElements
  });

  const safeSubject = session.subject.replace(/[^a-zA-Z0-9]/g, '');
  const safeDate = session.date.replace(/\//g, '');
  doc.save(`Attendance_${safeDate}_${safeSubject}.pdf`);
};
