import PDFDocument from 'pdfkit';
import fs from 'fs';

const doc = new PDFDocument();
doc.pipe(fs.createWriteStream('./public/sample-resume.pdf'));

doc.fontSize(20).text('John Doe', { align: 'center' });
doc.fontSize(12).text('john.doe@example.com | +1 (555) 123-4567', { align: 'center' });
doc.moveDown();

doc.fontSize(16).text('Education');
doc.fontSize(12).text('Bachelor of Science in Computer Science');
doc.text('University of Technology, 2018 - 2022');
doc.moveDown();

doc.fontSize(16).text('Skills');
doc.fontSize(12).text('Programming: JavaScript, TypeScript, Python, HTML, CSS');
doc.text('Frameworks: React, Next.js, Express, Node.js');
doc.text('Tools & Databases: Git, MongoDB, PostgreSQL, Docker, AWS');
doc.moveDown();

doc.fontSize(16).text('Experience');
doc.fontSize(12).text('Frontend Developer at Tech Corp (2022 - Present)');
doc.text('- Developed scalable web applications using React and Next.js.');
doc.text('- Collaborated with backend teams to integrate RESTful APIs.');

doc.end();
console.log('Sample resume generated at ./public/sample-resume.pdf');
