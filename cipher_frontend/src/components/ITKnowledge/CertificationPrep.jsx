/**
 * CertificationPrep.jsx
 * =====================
 * C.I.P.H.E.R. v3.0 — IT Knowledge Encyclopedia
 * Agent H4 Build
 *
 * Certification study sections. Predefined certs: CompTIA A+,
 * Network+, Security+, CCNA, AWS SAA, Azure AZ-900.
 * Each shows: description, topics covered, exam format, study tips.
 * Link to generate practice questions via OJT knowledge-check API.
 */

import React, { useState, useCallback } from 'react';
import THEME from '../../utils/theme';
import { useResponsive } from '../../hooks/useResponsive';
import Badge from '../common/Badge';
import Loading from '../common/Loading';

/* ------------------------------------------------------------------ */
/*  Certification data                                                 */
/* ------------------------------------------------------------------ */

const CERTIFICATIONS = [
  {
    id: 'comptia-a-plus',
    name: 'CompTIA A+',
    code: '220-1101 / 220-1102',
    vendor: 'CompTIA',
    level: 'Entry',
    description: 'The industry-standard entry-level IT certification. Validates foundational IT skills including hardware, networking, mobile devices, OS troubleshooting, security, and operational procedures. Required for many help desk and desktop support roles.',
    topics: [
      'Mobile Devices & Laptop Hardware',
      'Networking Fundamentals & Troubleshooting',
      'Hardware & Virtualization',
      'Windows, macOS & Linux OS',
      'Security Fundamentals & Best Practices',
      'Software Troubleshooting',
      'Operational Procedures & Documentation',
    ],
    examFormat: 'Two exams: Core 1 (220-1101) and Core 2 (220-1102). 90 questions each, 90 minutes. Mix of multiple-choice and performance-based questions. Passing score: 675/900 (Core 1), 700/900 (Core 2).',
    studyTips: [
      'Set up a home lab with old hardware to practice hands-on troubleshooting.',
      'Focus on port numbers, cable types, and connector identification.',
      'Practice command-line tools on both Windows and Linux.',
      'Take timed practice exams to build speed and confidence.',
      'Review the CompTIA A+ exam objectives checklist thoroughly.',
    ],
    color: '#00ff88',
  },
  {
    id: 'comptia-network-plus',
    name: 'CompTIA Network+',
    code: 'N10-009',
    vendor: 'CompTIA',
    level: 'Intermediate',
    description: 'Validates essential networking knowledge and skills. Covers network design, implementation, management, and troubleshooting. A critical certification for network administrators and engineers entering the field.',
    topics: [
      'Network Architecture & Design',
      'Network Implementation (Routing, Switching, Wireless)',
      'Network Operations & Monitoring',
      'Network Security Concepts',
      'Network Troubleshooting Methodology',
      'Subnetting & IP Addressing (IPv4/IPv6)',
      'Cloud & Virtualization Technologies',
    ],
    examFormat: 'Single exam (N10-009). Maximum 90 questions, 90 minutes. Multiple-choice and performance-based questions. Passing score: 720/900.',
    studyTips: [
      'Master subnetting using the "magic number" or CIDR shortcut method.',
      'Build a virtual network lab with GNS3 or Packet Tracer.',
      'Memorize common port numbers and their associated protocols.',
      'Understand the OSI model layers and how data encapsulation works.',
      'Practice reading and interpreting network diagrams.',
    ],
    color: '#00d4ff',
  },
  {
    id: 'comptia-security-plus',
    name: 'CompTIA Security+',
    code: 'SY0-701',
    vendor: 'CompTIA',
    level: 'Intermediate',
    description: 'The globally recognized baseline certification for cybersecurity professionals. Validates skills needed to assess security posture, recommend and implement solutions, monitor and secure hybrid environments, and operate with compliance awareness.',
    topics: [
      'General Security Concepts & Threat Landscape',
      'Threats, Vulnerabilities & Mitigations',
      'Security Architecture & Design',
      'Security Operations & Incident Response',
      'Security Program Management & Oversight',
      'Cryptography & PKI',
      'Identity & Access Management (IAM)',
    ],
    examFormat: 'Single exam (SY0-701). Maximum 90 questions, 90 minutes. Multiple-choice and performance-based questions. Passing score: 750/900.',
    studyTips: [
      'Understand the CIA triad and how it applies to different scenarios.',
      'Study attack types and be able to identify them from descriptions.',
      'Practice with cybersecurity labs (TryHackMe, HackTheBox).',
      'Learn encryption algorithms and when each is appropriate.',
      'Focus on understanding concepts, not just memorizing terms.',
    ],
    color: '#ff6644',
  },
  {
    id: 'cisco-ccna',
    name: 'Cisco CCNA',
    code: '200-301',
    vendor: 'Cisco',
    level: 'Intermediate',
    description: 'Cisco Certified Network Associate. Validates ability to install, configure, operate, and troubleshoot medium-sized routed and switched networks. Covers network fundamentals, access, IP connectivity, services, security, and automation.',
    topics: [
      'Network Fundamentals (20%)',
      'Network Access — VLANs, EtherChannel (20%)',
      'IP Connectivity — Routing, OSPF (25%)',
      'IP Services — DHCP, NAT, NTP, QoS (10%)',
      'Security Fundamentals — ACLs, AAA (15%)',
      'Automation & Programmability — REST APIs, SDN (10%)',
      'Wireless Networking & Architecture',
    ],
    examFormat: 'Single exam (200-301 CCNA). 100-120 questions, 120 minutes. Multiple-choice, drag-and-drop, and simulation questions. Passing score: ~825/1000 (approximate).',
    studyTips: [
      'Use Cisco Packet Tracer daily for hands-on router/switch configuration.',
      'Practice subnetting until it becomes second nature.',
      'Lab OSPF configurations with multiple areas and route redistribution.',
      'Understand STP, RSTP, and VLAN trunking protocols thoroughly.',
      'Study the new automation/programmability topics — they are testable.',
    ],
    color: '#1ba0d8',
  },
  {
    id: 'aws-saa',
    name: 'AWS Solutions Architect Associate',
    code: 'SAA-C03',
    vendor: 'Amazon Web Services',
    level: 'Intermediate',
    description: 'Validates the ability to design and deploy well-architected solutions on AWS. Covers compute, storage, networking, databases, security, and cost optimization. One of the most sought-after cloud certifications in the industry.',
    topics: [
      'Designing Resilient Architectures (26%)',
      'Designing High-Performing Architectures (24%)',
      'Designing Secure Architectures (30%)',
      'Designing Cost-Optimized Architectures (20%)',
      'EC2, S3, VPC, RDS, Lambda, CloudFront',
      'IAM Policies, KMS, Security Groups, NACLs',
      'Auto Scaling, Load Balancing, Route 53',
    ],
    examFormat: 'Single exam (SAA-C03). 65 questions, 130 minutes. Multiple-choice and multiple-response. Passing score: 720/1000.',
    studyTips: [
      'Get hands-on with AWS Free Tier — build actual architectures.',
      'Study the AWS Well-Architected Framework five pillars deeply.',
      'Understand when to use each storage type (S3 classes, EBS, EFS, FSx).',
      'Know the difference between security groups and NACLs cold.',
      'Practice with scenario-based questions — the exam is very scenario-heavy.',
    ],
    color: '#ff9900',
  },
  {
    id: 'azure-az900',
    name: 'Microsoft Azure AZ-900',
    code: 'AZ-900',
    vendor: 'Microsoft',
    level: 'Entry',
    description: 'Azure Fundamentals certification. Validates foundational knowledge of cloud services and how they are provided with Microsoft Azure. Ideal for those beginning to work with cloud-based solutions or those new to Azure.',
    topics: [
      'Cloud Concepts — IaaS, PaaS, SaaS (25-30%)',
      'Azure Architecture & Services (35-40%)',
      'Azure Management & Governance (30-35%)',
      'Azure Compute — VMs, App Service, AKS',
      'Azure Storage — Blob, Files, Tables, Queues',
      'Azure Networking — VNet, NSG, Load Balancer',
      'Azure Identity — Entra ID, RBAC, MFA',
    ],
    examFormat: 'Single exam (AZ-900). 40-60 questions, 45 minutes. Multiple-choice, drag-and-drop, and case study questions. Passing score: 700/1000.',
    studyTips: [
      'Use the free Microsoft Learn paths — they cover all exam objectives.',
      'Create a free Azure account and explore the portal hands-on.',
      'Understand the shared responsibility model and cloud deployment models.',
      'Focus on Azure pricing, SLAs, and service lifecycle concepts.',
      'Know the core Azure services and what problems each one solves.',
    ],
    color: '#0078d4',
  },
];

/* ------------------------------------------------------------------ */
/*  Inline styles                                                      */
/* ------------------------------------------------------------------ */

const sx = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
  },

  sectionLabel: {
    fontFamily: THEME.fonts.heading,
    fontSize: '0.7rem',
    fontWeight: 600,
    letterSpacing: '0.12em',
    textTransform: 'uppercase',
    color: THEME.colors.cyan,
    margin: '0 0 0.5rem 0',
  },

  grid: (isMobile) => ({
    display: 'grid',
    gridTemplateColumns: isMobile ? '1fr' : 'repeat(2, 1fr)',
    gap: '1rem',
  }),

  card: (hovered, accentColor) => ({
    background: hovered ? THEME.colors.bgCardHover : THEME.colors.bgCard,
    borderRadius: THEME.borderRadius.lg,
    padding: '1.5rem',
    border: `1px solid ${hovered ? accentColor + '50' : THEME.colors.border}`,
    transition: THEME.transitions.normal,
    boxShadow: hovered
      ? `0 4px 16px ${accentColor}15`
      : THEME.shadows.card,
    cursor: 'pointer',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  }),

  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '0.5rem',
    flexWrap: 'wrap',
  },

  certName: (accentColor) => ({
    fontFamily: THEME.fonts.heading,
    fontSize: '1.05rem',
    fontWeight: 700,
    color: accentColor,
    margin: 0,
    letterSpacing: '0.04em',
  }),

  certCode: {
    fontFamily: THEME.fonts.mono,
    fontSize: '0.68rem',
    color: THEME.colors.textMuted,
    padding: '0.15rem 0.5rem',
    borderRadius: THEME.borderRadius.pill,
    background: THEME.colors.bgTertiary,
    border: `1px solid ${THEME.colors.border}`,
    whiteSpace: 'nowrap',
  },

  vendorLevel: {
    display: 'flex',
    gap: '0.5rem',
    alignItems: 'center',
    flexWrap: 'wrap',
  },

  description: {
    fontFamily: THEME.fonts.body,
    fontSize: '0.85rem',
    color: THEME.colors.textPrimary,
    lineHeight: 1.65,
    margin: 0,
  },

  /* --- Expanded detail styles --- */
  expandedSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
    borderTop: `1px solid ${THEME.colors.border}`,
    paddingTop: '0.85rem',
    marginTop: '0.25rem',
  },

  subsectionLabel: {
    fontFamily: THEME.fonts.heading,
    fontSize: '0.65rem',
    fontWeight: 600,
    letterSpacing: '0.1em',
    textTransform: 'uppercase',
    color: THEME.colors.cyan,
    margin: '0 0 0.35rem 0',
    opacity: 0.85,
  },

  topicList: {
    listStyle: 'none',
    margin: 0,
    padding: 0,
    display: 'flex',
    flexDirection: 'column',
    gap: '0.3rem',
  },

  topicItem: {
    fontFamily: THEME.fonts.body,
    fontSize: '0.82rem',
    color: THEME.colors.textSecondary,
    paddingLeft: '0.75rem',
    borderLeft: `2px solid ${THEME.colors.cyan}30`,
    lineHeight: 1.5,
  },

  examFormatText: {
    fontFamily: THEME.fonts.body,
    fontSize: '0.82rem',
    color: THEME.colors.textPrimary,
    lineHeight: 1.6,
    margin: 0,
    padding: '0.65rem',
    background: `${THEME.colors.cyan}06`,
    border: `1px solid ${THEME.colors.cyan}15`,
    borderRadius: THEME.borderRadius.md,
  },

  tipsList: {
    listStyle: 'none',
    margin: 0,
    padding: 0,
    display: 'flex',
    flexDirection: 'column',
    gap: '0.4rem',
  },

  tipItem: {
    fontFamily: THEME.fonts.body,
    fontSize: '0.82rem',
    color: THEME.colors.textSecondary,
    paddingLeft: '0.75rem',
    borderLeft: `2px solid ${THEME.colors.success}30`,
    lineHeight: 1.5,
  },

  practiceBtn: (accentColor) => ({
    padding: '0.6rem 1.25rem',
    borderRadius: THEME.borderRadius.md,
    fontSize: '0.8rem',
    fontFamily: THEME.fonts.heading,
    fontWeight: 600,
    letterSpacing: '0.05em',
    textTransform: 'uppercase',
    cursor: 'pointer',
    border: `1px solid ${accentColor}`,
    background: `${accentColor}15`,
    color: accentColor,
    transition: THEME.transitions.normal,
    alignSelf: 'flex-start',
    whiteSpace: 'nowrap',
  }),

  practiceResult: {
    background: THEME.colors.bgTertiary,
    border: `1px solid ${THEME.colors.border}`,
    borderRadius: THEME.borderRadius.md,
    padding: '1rem',
    fontFamily: THEME.fonts.body,
    fontSize: '0.85rem',
    color: THEME.colors.textPrimary,
    lineHeight: 1.7,
    whiteSpace: 'pre-wrap',
  },

  expandHint: {
    fontFamily: THEME.fonts.mono,
    fontSize: '0.68rem',
    color: THEME.colors.textMuted,
    textAlign: 'center',
    marginTop: '0.25rem',
  },
};

/* ------------------------------------------------------------------ */
/*  CertCard sub-component                                             */
/* ------------------------------------------------------------------ */

const CertCard = ({ cert }) => {
  const [hovered, setHovered] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [practiceLoading, setPracticeLoading] = useState(false);
  const [practiceQuestions, setPracticeQuestions] = useState(null);
  const [practiceError, setPracticeError] = useState(null);

  const handleToggle = useCallback(() => {
    setExpanded((prev) => !prev);
  }, []);

  const handlePracticeQuestions = useCallback(async (e) => {
    e.stopPropagation();
    setPracticeLoading(true);
    setPracticeError(null);
    setPracticeQuestions(null);

    try {
      const response = await fetch('/api/ojt/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: `Generate 5 practice exam questions for the ${cert.name} (${cert.code}) certification. Include multiple-choice options and indicate the correct answer with an explanation.`,
          domain: cert.name,
          level: 'intermediate',
          context: 'certification-prep',
        }),
      });

      if (!response.ok) {
        throw new Error(`Request failed (${response.status})`);
      }

      const data = await response.json();
      setPracticeQuestions(data.answer || data.explanation || data.content || JSON.stringify(data, null, 2));
    } catch (err) {
      setPracticeError(err.message || 'Failed to generate practice questions.');
    } finally {
      setPracticeLoading(false);
    }
  }, [cert]);

  const levelVariant = cert.level === 'Entry' ? 'success' : 'info';

  return (
    <div
      className="itk-cert-card"
      style={sx.card(hovered, cert.color)}
      onClick={handleToggle}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Header */}
      <div style={sx.cardHeader}>
        <h3 style={sx.certName(cert.color)}>{cert.name}</h3>
        <span style={sx.certCode}>{cert.code}</span>
      </div>

      {/* Vendor + level */}
      <div style={sx.vendorLevel}>
        <Badge variant="default" style={{ fontSize: '0.65rem' }}>
          {cert.vendor}
        </Badge>
        <Badge variant={levelVariant} style={{ fontSize: '0.65rem' }}>
          {cert.level}
        </Badge>
      </div>

      {/* Description */}
      <p style={sx.description}>{cert.description}</p>

      {!expanded && (
        <p style={sx.expandHint}>Click to expand details</p>
      )}

      {/* Expanded details */}
      {expanded && (
        <div style={sx.expandedSection}>
          {/* Topics */}
          <div>
            <p style={sx.subsectionLabel}>Topics Covered</p>
            <ul style={sx.topicList}>
              {cert.topics.map((topic, idx) => (
                <li key={idx} style={sx.topicItem}>{topic}</li>
              ))}
            </ul>
          </div>

          {/* Exam Format */}
          <div>
            <p style={sx.subsectionLabel}>Exam Format</p>
            <p style={sx.examFormatText}>{cert.examFormat}</p>
          </div>

          {/* Study Tips */}
          <div>
            <p style={sx.subsectionLabel}>Study Tips</p>
            <ul style={sx.tipsList}>
              {cert.studyTips.map((tip, idx) => (
                <li key={idx} style={sx.tipItem}>{tip}</li>
              ))}
            </ul>
          </div>

          {/* Practice Questions Button */}
          <div>
            <button
              type="button"
              className="itk-practice-btn"
              style={sx.practiceBtn(cert.color)}
              onClick={handlePracticeQuestions}
              disabled={practiceLoading}
            >
              {practiceLoading ? 'Generating...' : 'Generate Practice Questions'}
            </button>
          </div>

          {practiceLoading && <Loading size={30} message="Generating practice questions..." />}

          {practiceError && (
            <div style={{
              fontFamily: THEME.fonts.mono,
              fontSize: '0.82rem',
              color: THEME.colors.error,
              padding: '0.5rem',
            }}>
              {practiceError}
            </div>
          )}

          {practiceQuestions && (
            <div style={sx.practiceResult}>
              {practiceQuestions}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/*  Main Component                                                     */
/* ------------------------------------------------------------------ */

const CertificationPrep = () => {
  const { isMobile } = useResponsive();

  return (
    <div style={sx.container}>
      <p style={sx.sectionLabel}>Certification Study Guide</p>

      <p style={{
        fontFamily: THEME.fonts.body,
        fontSize: '0.88rem',
        color: THEME.colors.textSecondary,
        margin: '0 0 0.5rem 0',
        lineHeight: 1.6,
      }}>
        Select a certification to view topics, exam format, study tips, and generate
        AI-powered practice questions. Click any card to expand its details.
      </p>

      <div style={sx.grid(isMobile)}>
        {CERTIFICATIONS.map((cert) => (
          <CertCard key={cert.id} cert={cert} />
        ))}
      </div>
    </div>
  );
};

export default CertificationPrep;
