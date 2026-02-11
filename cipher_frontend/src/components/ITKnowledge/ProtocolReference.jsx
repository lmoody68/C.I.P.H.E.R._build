/**
 * ProtocolReference.jsx
 * =====================
 * C.I.P.H.E.R. v3.0 — IT Knowledge Encyclopedia
 * Agent H4 Build
 *
 * Quick reference for common IT protocols. Predefined data for:
 * TCP/IP, HTTP/HTTPS, DNS, DHCP, SSH, FTP, SMTP, SNMP, BGP, OSPF.
 * Each shows: name, port, layer, description, use case. Filterable list.
 */

import React, { useState, useMemo } from 'react';
import THEME from '../../utils/theme';
import { useResponsive } from '../../hooks/useResponsive';
import Badge from '../common/Badge';

/* ------------------------------------------------------------------ */
/*  Protocol data                                                      */
/* ------------------------------------------------------------------ */

const PROTOCOLS = [
  {
    name: 'TCP/IP',
    ports: '6 (TCP) / N/A (IP)',
    layer: 'Transport / Network',
    description: 'Transmission Control Protocol / Internet Protocol. The foundational communication protocol suite of the Internet. TCP provides reliable, ordered, error-checked delivery of data streams; IP handles addressing and routing of packets across networks.',
    useCase: 'Virtually all Internet communication, web browsing, email, file transfers, and any application requiring reliable data delivery.',
    category: 'Core',
  },
  {
    name: 'HTTP/HTTPS',
    ports: '80 (HTTP) / 443 (HTTPS)',
    layer: 'Application',
    description: 'HyperText Transfer Protocol (Secure). The foundation of data communication on the World Wide Web. HTTPS adds TLS/SSL encryption for secure data transmission between clients and servers.',
    useCase: 'Web browsing, RESTful APIs, web application communication, microservice architectures, and any web-based data exchange.',
    category: 'Web',
  },
  {
    name: 'DNS',
    ports: '53 (TCP/UDP)',
    layer: 'Application',
    description: 'Domain Name System. Translates human-readable domain names (e.g., example.com) into IP addresses. Uses a hierarchical, distributed database system with root servers, TLD servers, and authoritative name servers.',
    useCase: 'Domain name resolution, service discovery, load balancing via DNS round-robin, email routing (MX records), and domain validation.',
    category: 'Core',
  },
  {
    name: 'DHCP',
    ports: '67 (Server) / 68 (Client)',
    layer: 'Application',
    description: 'Dynamic Host Configuration Protocol. Automatically assigns IP addresses, subnet masks, default gateways, and DNS server addresses to devices on a network, eliminating the need for manual configuration.',
    useCase: 'Automatic network configuration in enterprise LANs, home networks, wireless access points, and any environment requiring dynamic IP assignment.',
    category: 'Infrastructure',
  },
  {
    name: 'SSH',
    ports: '22',
    layer: 'Application',
    description: 'Secure Shell. Provides encrypted remote login, command execution, and tunneling over an unsecured network. Supports public-key authentication, port forwarding, and secure file transfer via SCP/SFTP.',
    useCase: 'Remote server administration, secure file transfers, tunneling/port forwarding, Git operations, automated deployment scripts, and bastion host access.',
    category: 'Security',
  },
  {
    name: 'FTP',
    ports: '20 (Data) / 21 (Control)',
    layer: 'Application',
    description: 'File Transfer Protocol. Transfers files between a client and server. Uses separate control and data connections. FTPS adds TLS encryption. Being largely replaced by SFTP (SSH-based) for security reasons.',
    useCase: 'Legacy file transfers, bulk data uploads to web servers, firmware updates on network devices, and automated batch file processing.',
    category: 'File Transfer',
  },
  {
    name: 'SMTP',
    ports: '25 / 587 (Submission) / 465 (SMTPS)',
    layer: 'Application',
    description: 'Simple Mail Transfer Protocol. The standard protocol for sending email across the Internet. Handles message routing between mail servers. Works with POP3/IMAP for email retrieval.',
    useCase: 'Email delivery between mail servers, transactional email sending, automated notifications, mailing list distribution, and email relay services.',
    category: 'Communication',
  },
  {
    name: 'SNMP',
    ports: '161 (Agent) / 162 (Traps)',
    layer: 'Application',
    description: 'Simple Network Management Protocol. Monitors and manages network devices (routers, switches, servers, printers). Uses a manager-agent architecture with MIBs (Management Information Bases) to define available data.',
    useCase: 'Network monitoring and alerting, device health checks, bandwidth utilization tracking, configuration management, and automated incident detection.',
    category: 'Infrastructure',
  },
  {
    name: 'BGP',
    ports: '179',
    layer: 'Application (Path Vector)',
    description: 'Border Gateway Protocol. The routing protocol of the Internet, exchanging routing information between autonomous systems (AS). Makes routing decisions based on paths, policies, and rule-sets configured by network administrators.',
    useCase: 'Internet backbone routing, multi-homed network connections, ISP peering, cloud provider interconnection, and traffic engineering across autonomous systems.',
    category: 'Routing',
  },
  {
    name: 'OSPF',
    ports: '89 (IP Protocol)',
    layer: 'Network (Link-State)',
    description: 'Open Shortest Path First. An interior gateway protocol (IGP) using link-state routing. Each router builds a complete topology map of the network and calculates shortest paths using Dijkstra\'s algorithm.',
    useCase: 'Enterprise internal routing, campus network path optimization, data center interconnection, MPLS label distribution, and rapid convergence in medium-to-large networks.',
    category: 'Routing',
  },
];

const CATEGORIES = ['All', ...Array.from(new Set(PROTOCOLS.map((p) => p.category)))];

const LAYERS = ['All', ...Array.from(new Set(PROTOCOLS.map((p) => p.layer)))];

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

  filtersRow: (isMobile) => ({
    display: 'flex',
    gap: '0.75rem',
    flexDirection: isMobile ? 'column' : 'row',
    alignItems: 'stretch',
  }),

  filterGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.25rem',
    flex: 1,
  },

  searchInput: {
    flex: 2,
    padding: '0.6rem 0.85rem',
    background: THEME.colors.bgPrimary,
    border: `1px solid ${THEME.colors.cyan}30`,
    borderRadius: THEME.borderRadius.md,
    fontFamily: THEME.fonts.mono,
    fontSize: '0.82rem',
    color: THEME.colors.textPrimary,
    outline: 'none',
    transition: `border-color ${THEME.transitions.normal}`,
    boxSizing: 'border-box',
  },

  select: {
    padding: '0.6rem 0.85rem',
    background: THEME.colors.bgPrimary,
    border: `1px solid ${THEME.colors.border}`,
    borderRadius: THEME.borderRadius.md,
    fontFamily: THEME.fonts.mono,
    fontSize: '0.82rem',
    color: THEME.colors.textPrimary,
    outline: 'none',
    cursor: 'pointer',
    appearance: 'none',
    boxSizing: 'border-box',
  },

  countLabel: {
    fontFamily: THEME.fonts.mono,
    fontSize: '0.72rem',
    color: THEME.colors.textMuted,
    marginBottom: '0.5rem',
  },

  protocolGrid: (isMobile) => ({
    display: 'grid',
    gridTemplateColumns: isMobile ? '1fr' : 'repeat(2, 1fr)',
    gap: '1rem',
  }),

  card: (hovered) => ({
    background: hovered ? THEME.colors.bgCardHover : THEME.colors.bgCard,
    borderRadius: THEME.borderRadius.lg,
    padding: '1.25rem',
    border: `1px solid ${hovered ? THEME.colors.cyan + '50' : THEME.colors.border}`,
    transition: THEME.transitions.normal,
    boxShadow: hovered ? THEME.shadows.cardHover : THEME.shadows.card,
    cursor: 'default',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.65rem',
  }),

  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '0.5rem',
    flexWrap: 'wrap',
  },

  cardName: {
    fontFamily: THEME.fonts.heading,
    fontSize: '1.05rem',
    fontWeight: 700,
    color: THEME.colors.cyan,
    margin: 0,
    letterSpacing: '0.04em',
  },

  cardMeta: {
    display: 'flex',
    gap: '0.5rem',
    flexWrap: 'wrap',
    alignItems: 'center',
  },

  metaChip: {
    fontFamily: THEME.fonts.mono,
    fontSize: '0.68rem',
    padding: '0.15rem 0.5rem',
    borderRadius: THEME.borderRadius.pill,
    background: `${THEME.colors.cyan}10`,
    border: `1px solid ${THEME.colors.cyan}25`,
    color: THEME.colors.cyan,
    whiteSpace: 'nowrap',
  },

  portChip: {
    fontFamily: THEME.fonts.mono,
    fontSize: '0.72rem',
    fontWeight: 600,
    padding: '0.2rem 0.6rem',
    borderRadius: THEME.borderRadius.sm,
    background: `${THEME.colors.success}12`,
    border: `1px solid ${THEME.colors.success}30`,
    color: THEME.colors.success,
    whiteSpace: 'nowrap',
  },

  cardDescription: {
    fontFamily: THEME.fonts.body,
    fontSize: '0.85rem',
    color: THEME.colors.textPrimary,
    lineHeight: 1.65,
    margin: 0,
  },

  useCaseBox: {
    background: `${THEME.colors.cyan}06`,
    border: `1px solid ${THEME.colors.cyan}15`,
    borderRadius: THEME.borderRadius.md,
    padding: '0.65rem 0.85rem',
  },

  useCaseLabel: {
    fontFamily: THEME.fonts.heading,
    fontSize: '0.62rem',
    fontWeight: 600,
    letterSpacing: '0.1em',
    textTransform: 'uppercase',
    color: THEME.colors.cyan,
    margin: '0 0 0.25rem 0',
    opacity: 0.8,
  },

  useCaseText: {
    fontFamily: THEME.fonts.body,
    fontSize: '0.82rem',
    color: THEME.colors.textSecondary,
    lineHeight: 1.55,
    margin: 0,
  },
};

/* ------------------------------------------------------------------ */
/*  Protocol Card sub-component                                        */
/* ------------------------------------------------------------------ */

const ProtocolCard = ({ protocol }) => {
  const [hovered, setHovered] = React.useState(false);

  return (
    <div
      className="itk-protocol-card"
      style={sx.card(hovered)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div style={sx.cardHeader}>
        <h3 style={sx.cardName}>{protocol.name}</h3>
        <span style={sx.portChip}>Port {protocol.ports}</span>
      </div>

      <div style={sx.cardMeta}>
        <span style={sx.metaChip}>{protocol.layer}</span>
        <Badge variant="info" style={{ fontSize: '0.62rem' }}>
          {protocol.category}
        </Badge>
      </div>

      <p style={sx.cardDescription}>{protocol.description}</p>

      <div style={sx.useCaseBox}>
        <p style={sx.useCaseLabel}>Use Case</p>
        <p style={sx.useCaseText}>{protocol.useCase}</p>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/*  Main Component                                                     */
/* ------------------------------------------------------------------ */

const ProtocolReference = () => {
  const { isMobile } = useResponsive();

  const [searchFilter, setSearchFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [layerFilter, setLayerFilter] = useState('All');

  /* --- Filtered protocols --- */
  const filtered = useMemo(() => {
    return PROTOCOLS.filter((p) => {
      const matchesSearch =
        !searchFilter.trim() ||
        p.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
        p.description.toLowerCase().includes(searchFilter.toLowerCase()) ||
        p.ports.toLowerCase().includes(searchFilter.toLowerCase());

      const matchesCategory =
        categoryFilter === 'All' || p.category === categoryFilter;

      const matchesLayer =
        layerFilter === 'All' || p.layer === layerFilter;

      return matchesSearch && matchesCategory && matchesLayer;
    });
  }, [searchFilter, categoryFilter, layerFilter]);

  return (
    <div style={sx.container}>
      <p style={sx.sectionLabel}>Protocol Quick Reference</p>

      {/* Filters */}
      <div style={sx.filtersRow(isMobile)}>
        <div style={{ ...sx.filterGroup, flex: 2 }}>
          <label style={{ ...sx.sectionLabel, fontSize: '0.62rem' }}>Search</label>
          <input
            type="text"
            className="itk-protocol-search"
            style={sx.searchInput}
            placeholder="Filter by name, port, or keyword..."
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            spellCheck={false}
          />
        </div>

        <div style={sx.filterGroup}>
          <label style={{ ...sx.sectionLabel, fontSize: '0.62rem' }}>Category</label>
          <select
            className="itk-protocol-cat-select"
            style={sx.select}
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <div style={sx.filterGroup}>
          <label style={{ ...sx.sectionLabel, fontSize: '0.62rem' }}>Layer</label>
          <select
            className="itk-protocol-layer-select"
            style={sx.select}
            value={layerFilter}
            onChange={(e) => setLayerFilter(e.target.value)}
          >
            {LAYERS.map((layer) => (
              <option key={layer} value={layer}>{layer}</option>
            ))}
          </select>
        </div>
      </div>

      <p style={sx.countLabel}>
        Showing {filtered.length} of {PROTOCOLS.length} protocols
      </p>

      {/* Protocol grid */}
      <div style={sx.protocolGrid(isMobile)}>
        {filtered.map((protocol) => (
          <ProtocolCard key={protocol.name} protocol={protocol} />
        ))}
      </div>

      {filtered.length === 0 && (
        <div style={{
          textAlign: 'center',
          padding: '2rem',
          fontFamily: THEME.fonts.mono,
          fontSize: '0.85rem',
          color: THEME.colors.textMuted,
        }}>
          No protocols match the current filters.
        </div>
      )}
    </div>
  );
};

export default ProtocolReference;
