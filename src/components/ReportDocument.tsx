import React from 'react';
import { Document, Page, Text, View, StyleSheet, Font, Image } from '@react-pdf/renderer';

// Register a serif font for that academic look
Font.register({
  family: 'Times-Roman',
  fonts: [
    { src: 'https://fonts.gstatic.com/s/timesnewroman/v1/STIXGeneral-Regular.ttf' as any }, // Fallback or standard
  ],
});

const styles = StyleSheet.create({
  page: {
    padding: '1in',
    fontFamily: 'Times-Roman',
    fontSize: 12,
    lineHeight: 2, // APA Double Spacing
    color: '#000',
  },
  coverPage: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    textAlign: 'center',
  },
  logo: {
    width: 100,
    marginBottom: 20,
  },
  uniName: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  schoolName: {
    fontSize: 14,
    marginBottom: 40,
  },
  projectTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'red', // Per template
    marginBottom: 60,
    textTransform: 'uppercase',
  },
  studentInfo: {
    marginBottom: 100,
  },
  footer: {
    position: 'absolute',
    bottom: 30,
    left: 0,
    right: 0,
    textAlign: 'center',
    fontSize: 10,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 20,
    marginBottom: 10,
    textTransform: 'uppercase',
  },
  chapterTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 40,
    marginBottom: 20,
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  text: {
    marginBottom: 10,
    textAlign: 'justify',
  },
  bold: {
    fontWeight: 'bold',
  },
  mermaidPlaceholder: {
    marginVertical: 20,
    padding: 10,
    backgroundColor: '#f0f0f0',
    border: '1pt solid #ccc',
    textAlign: 'center',
    fontSize: 10,
  }
});

interface ReportData {
  title: string;
  studentName: string;
  regNo: string;
  supervisor: string;
  projectType: string;
  monthYear: string;
  content: string; // The markdown/text from AI
}

export const ReportDocument = ({ data }: { data: ReportData }) => {
  // Simple parser to split content into sections (heuristic based on "# " or "Chapter")
  const sections = data.content.split(/(?=\n# )|(?=\nChapter )/);

  return (
    <Document>
      {/* 1. COVER PAGE */}
      <Page size="A4" style={styles.page}>
        <View style={styles.coverPage}>
          <Text style={styles.uniName}>THE CO-OPERATIVE UNIVERSITY OF KENYA (CUK)</Text>
          <Text style={styles.schoolName}>SCHOOL OF COMPUTING & MATHEMATICS</Text>
          
          <Text style={{ marginTop: 40, marginBottom: 20 }}>{data.projectType}</Text>
          
          <Text style={styles.projectTitle}>{data.title || 'PROJECT TITLE'}</Text>
          
          <View style={styles.studentInfo}>
            <Text>BY</Text>
            <Text style={{ marginTop: 10 }}>{data.studentName}</Text>
            <Text>{data.regNo}</Text>
          </View>
          
          <Text style={{ marginBottom: 40 }}>SUPERVISOR: {data.supervisor}</Text>
          
          <Text style={{ fontSize: 10 }}>
            Project [{data.projectType}] submitted in partial fulfillment of the requirements for the award of the [Diploma/Degree]
          </Text>
          
          <Text style={{ marginTop: 20 }}>© {data.monthYear}</Text>
        </View>
      </Page>

      {/* 2. DECLARATION PAGE */}
      <Page size="A4" style={styles.page}>
        <Text style={styles.chapterTitle}>DECLARATION AND APPROVAL</Text>
        <Text style={styles.bold}>DECLARATION</Text>
        <Text style={styles.text}>
          I hereby declare that this Project [{data.projectType}] is my own work and has, to the best of my knowledge, not been submitted to any other institution of higher learning for any award.
        </Text>
        <Text style={{ marginTop: 20 }}>Student Name: {data.studentName}    Reg No: {data.regNo}</Text>
        <Text style={{ marginTop: 10 }}>Signature: ______________________    Date: ________________</Text>
        
        <Text style={[styles.bold, { marginTop: 40 }]}>APPROVAL</Text>
        <Text style={styles.text}>
          This project has been submitted with my approval as the University supervisor.
        </Text>
        <Text style={{ marginTop: 20 }}>Supervisor Name: {data.supervisor}</Text>
        <Text style={{ marginTop: 10 }}>Signature: ______________________    Date: ________________</Text>
      </Page>

      {/* 3. MAIN CONTENT PAGES */}
      <Page size="A4" style={styles.page}>
        {sections.map((section, index) => {
          const lines = section.split('\n').filter(l => l.trim() !== '');
          return (
            <View key={index} break={index > 0}>
              {lines.map((line, lIdx) => {
                if (line.startsWith('# ')) {
                   return <Text key={lIdx} style={styles.chapterTitle}>{line.replace('# ', '')}</Text>;
                }
                if (line.startsWith('## ')) {
                   return <Text key={lIdx} style={styles.sectionTitle}>{line.replace('## ', '')}</Text>;
                }
                if (line.includes('```mermaid')) {
                   return (
                     <View key={lIdx} style={styles.mermaidPlaceholder}>
                       <Text>[Diagram Placeholder: Mermaid Syntax Detected]</Text>
                       <Text style={{ fontSize: 8 }}>{line}</Text>
                     </View>
                   );
                }
                return <Text key={lIdx} style={styles.text}>{line}</Text>;
              })}
            </View>
          );
        })}
        
        <Text 
          style={styles.footer} 
          render={({ pageNumber, totalPages }) => `${pageNumber} / ${totalPages}`} 
          fixed 
        />
      </Page>
    </Document>
  );
};
