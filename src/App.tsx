/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';

interface WorkspaceMetric {
  label: string;
  value: string;
  delta: string;
  tone: 'positive' | 'warning';
  context: string;
}

interface Workspace {
  id: string;
  name: string;
  shortCode: string;
  color: string;
  subtitle: string;
  quarter: string;
  metrics: WorkspaceMetric[];
}

interface NavChild {
  id: string;
  label: string;
}

interface NavItem {
  id: string;
  label: string;
  icon: string;
  children?: NavChild[];
}

interface MenuGroup {
  id: string;
  label: string;
  items: NavItem[];
}

interface TableRow {
  name: string;
  code: string;
  owner: string;
  status: 'Active' | 'Review';
  metric: string;
  updated: string;
}

interface ViewContent {
  title: string;
  description: string;
  primaryAction: string;
  secondaryAction: string;
  tableTitle: string;
  tableSubtitle: string;
  rows: TableRow[];
}

const STORAGE_KEYS = {
  COLLAPSED: 'msg_sidebar_collapsed',
  WORKSPACE: 'msg_active_workspace',
  ACTIVE_NAV: 'msg_active_nav',
};

const WORKSPACES: Workspace[] = [
  {
    id: 'msg-hq',
    name: 'MetaSkillGroup HQ',
    shortCode: 'MS',
    color: '#2563eb',
    subtitle: 'Enterprise Admin · 142 seats',
    quarter: 'Q4 Operations',
    metrics: [
      { label: 'Active Enterprise Seats', value: '1,428', delta: '+12.4%', tone: 'positive', context: 'vs. prior 30 days' },
      { label: 'Cohort Completion Rate', value: '91.6%', delta: '+3.2%', tone: 'positive', context: 'Across 18 cohorts' },
      { label: 'Pending Rubric Reviews', value: '24', delta: '6 urgent', tone: 'warning', context: 'Due within 48 hours' },
      { label: 'Quarterly Contract ARR', value: '$482,900', delta: '+8.9%', tone: 'positive', context: 'Verified billing ledger' },
    ],
  },
  {
    id: 'academy-ops',
    name: 'Academy Operations',
    shortCode: 'AO',
    color: '#4f46e5',
    subtitle: 'Cohort Delivery · 38 programs',
    quarter: 'Winter Term',
    metrics: [
      { label: 'Enrolled Cohort Learners', value: '864', delta: '+18.1%', tone: 'positive', context: 'Across 38 active tracks' },
      { label: 'Live Session Attendance', value: '94.2%', delta: '+1.9%', tone: 'positive', context: 'Weekly mentor labs' },
      { label: 'Mentor Hours Scheduled', value: '312h', delta: '14 open', tone: 'warning', context: 'Next 7 calendar days' },
      { label: 'Capstone Pass Rate', value: '88.4%', delta: '+4.1%', tone: 'positive', context: 'Peer & faculty verified' },
    ],
  },
  {
    id: 'enterprise-talent',
    name: 'Enterprise Talent',
    shortCode: 'ET',
    color: '#0d9488',
    subtitle: 'B2B Partnerships · 24 clients',
    quarter: 'FY26 Accounts',
    metrics: [
      { label: 'Active Client Accounts', value: '24', delta: '+3 new', tone: 'positive', context: 'Mid-market & Fortune 500' },
      { label: 'Seat Utilization', value: '87.5%', delta: '+5.0%', tone: 'positive', context: 'Licensed seats active' },
      { label: 'Renewals Upcoming', value: '5', delta: '30 days', tone: 'warning', context: 'Requires executive review' },
      { label: 'Net Expansion Value', value: '$194,500', delta: '+14.2%', tone: 'positive', context: 'Upsell pathways' },
    ],
  },
  {
    id: 'certification-lab',
    name: 'Certification Lab',
    shortCode: 'CL',
    color: '#334155',
    subtitle: 'Assessments · 18 tracks',
    quarter: 'Exam Cycle 09',
    metrics: [
      { label: 'Credentials Issued', value: '2,190', delta: '+9.7%', tone: 'positive', context: 'Cryptographically signed' },
      { label: 'First-Attempt Pass Rate', value: '79.8%', delta: '+2.4%', tone: 'positive', context: 'Calibrated rubric score' },
      { label: 'Proctored Flags', value: '11', delta: '4 pending', tone: 'warning', context: 'Awaiting reviewer audit' },
      { label: 'Active Exam Tracks', value: '18', delta: '+2 tracks', tone: 'positive', context: 'Cloud, Data & Leadership' },
    ],
  },
];

const MENU_GROUPS: MenuGroup[] = [
  {
    id: 'core',
    label: 'Core Workspace',
    items: [
      { id: 'overview', label: 'Overview', icon: 'ri-dashboard-3-line' },
      {
        id: 'analytics',
        label: 'Executive Analytics',
        icon: 'ri-bar-chart-box-line',
        children: [
          { id: 'enrollment-velocity', label: 'Enrollment Velocity' },
          { id: 'completion-retention', label: 'Completion & Retention' },
          { id: 'revenue-attribution', label: 'Revenue Attribution' },
        ],
      },
    ],
  },
  {
    id: 'learning',
    label: 'Learning & Programs',
    items: [
      {
        id: 'programs',
        label: 'Programs & Curricula',
        icon: 'ri-book-open-line',
        children: [
          { id: 'active-cohorts', label: 'Active Cohorts' },
          { id: 'skill-pathways', label: 'Skill Pathways' },
          { id: 'assessment-rubrics', label: 'Assessment Rubrics' },
        ],
      },
      {
        id: 'instructors',
        label: 'Instructors & Mentors',
        icon: 'ri-user-star-line',
        children: [
          { id: 'faculty-directory', label: 'Faculty Directory' },
          { id: 'session-scheduling', label: 'Session Scheduling' },
        ],
      },
      { id: 'learners', label: 'Learners & Alumni', icon: 'ri-team-line' },
    ],
  },
  {
    id: 'enterprise',
    label: 'Enterprise & Billing',
    items: [
      {
        id: 'client-accounts',
        label: 'Client Accounts',
        icon: 'ri-building-4-line',
        children: [
          { id: 'org-directory', label: 'Organization Directory' },
          { id: 'seat-allocations', label: 'Seat Allocations' },
        ],
      },
      { id: 'billing', label: 'Billing & Invoices', icon: 'ri-bank-card-line' },
    ],
  },
  {
    id: 'governance',
    label: 'System & Governance',
    items: [
      {
        id: 'security',
        label: 'Access & Security',
        icon: 'ri-shield-keyhole-line',
        children: [
          { id: 'roles-permissions', label: 'Roles & Permissions' },
          { id: 'audit-logs', label: 'Audit Logs' },
        ],
      },
      { id: 'settings', label: 'Workspace Settings', icon: 'ri-settings-4-line' },
    ],
  },
];

const VIEW_CONTENT: Record<string, ViewContent> = {
  overview: {
    title: 'Workspace Overview',
    description: 'Monitor cohort throughput, instructor utilization, and enterprise skill readiness across active accounts.',
    primaryAction: 'Export Report',
    secondaryAction: 'New Cohort',
    tableTitle: 'Active Program Operations',
    tableSubtitle: 'Real-time delivery status across flagship MetaSkillGroup cohorts.',
    rows: [
      { name: 'Applied AI Systems Architecture', code: 'MSG-AI-401', owner: 'Dr. Marcus Chen', status: 'Active', metric: '94.2% completion', updated: '12 mins ago' },
      { name: 'Enterprise Cloud Reliability', code: 'MSG-CLD-218', owner: 'Priya Nair', status: 'Active', metric: '89.7% completion', updated: '45 mins ago' },
      { name: 'Executive Product Strategy', code: 'MSG-PRD-305', owner: 'Hannah Lindqvist', status: 'Review', metric: '76.4% completion', updated: '2 hours ago' },
      { name: 'Data Engineering Pipelines', code: 'MSG-DAT-112', owner: 'Devon Brooks', status: 'Active', metric: '92.1% completion', updated: '3 hours ago' },
      { name: 'Security Governance & SOC2', code: 'MSG-SEC-504', owner: 'Tariq Al-Mansoor', status: 'Review', metric: '68.0% completion', updated: 'Yesterday' },
    ],
  },
  'enrollment-velocity': {
    title: 'Enrollment Velocity',
    description: 'Track weekly seat activation rates, onboarding completion, and enterprise cohort ramp timelines.',
    primaryAction: 'Export CSV',
    secondaryAction: 'Add Target',
    tableTitle: 'Onboarding & Activation Pipelines',
    tableSubtitle: 'Seat uptake velocity by enterprise partner cohort.',
    rows: [
      { name: 'Northstar Logistics Cohort B', code: 'ENR-881', owner: 'Claire Donovan', status: 'Active', metric: '148 / 150 seats', updated: '18 mins ago' },
      { name: 'Vanguard FinTech Engineering', code: 'ENR-879', owner: 'Samuel Okafor', status: 'Active', metric: '92 / 100 seats', updated: '1 hour ago' },
      { name: 'Helios Biotech Leadership', code: 'ENR-874', owner: 'Elena Vance', status: 'Review', metric: '34 / 60 seats', updated: '4 hours ago' },
      { name: 'Meridian Retail Analytics', code: 'ENR-870', owner: 'Liam Gallagher', status: 'Active', metric: '110 / 110 seats', updated: 'Yesterday' },
    ],
  },
  'completion-retention': {
    title: 'Completion & Retention',
    description: 'Analyze milestone persistence, module drop-off thresholds, and mentor intervention effectiveness.',
    primaryAction: 'Download Digest',
    secondaryAction: 'Schedule Review',
    tableTitle: 'Cohort Persistence Benchmarks',
    tableSubtitle: 'Module-by-module retention rates across active tracks.',
    rows: [
      { name: 'Week 6 Capstone Readiness', code: 'RET-206', owner: 'Dr. Marcus Chen', status: 'Active', metric: '93.4% retained', updated: '25 mins ago' },
      { name: 'Distributed Systems Lab 4', code: 'RET-204', owner: 'Priya Nair', status: 'Active', metric: '90.8% retained', updated: '2 hours ago' },
      { name: 'Executive Communication Sprint', code: 'RET-199', owner: 'Hannah Lindqvist', status: 'Review', metric: '78.5% retained', updated: '6 hours ago' },
      { name: 'SQL & Warehouse Modeling', code: 'RET-195', owner: 'Devon Brooks', status: 'Active', metric: '95.1% retained', updated: 'Yesterday' },
    ],
  },
  'revenue-attribution': {
    title: 'Revenue Attribution',
    description: 'Reconcile contracted ARR, seat expansion upgrades, and departmental training budgets.',
    primaryAction: 'Export Ledger',
    secondaryAction: 'Create Forecast',
    tableTitle: 'Contracted Revenue Streams',
    tableSubtitle: 'Verified quarterly revenue allocated across program lines.',
    rows: [
      { name: 'Enterprise AI Transformation', code: 'REV-Q4-01', owner: 'Finance Ops', status: 'Active', metric: '$184,000', updated: 'Today' },
      { name: 'Platform Engineering Bootcamp', code: 'REV-Q4-02', owner: 'Finance Ops', status: 'Active', metric: '$142,500', updated: 'Today' },
      { name: 'Cybersecurity Readiness Suite', code: 'REV-Q4-03', owner: 'Billing Team', status: 'Review', metric: '$89,400', updated: 'Yesterday' },
      { name: 'Product Leadership Fellowship', code: 'REV-Q4-04', owner: 'Finance Ops', status: 'Active', metric: '$67,000', updated: '2 days ago' },
    ],
  },
  'active-cohorts': {
    title: 'Active Cohorts',
    description: 'Coordinate live cohorts, facilitator assignments, and milestone submission windows.',
    primaryAction: 'Export Roster',
    secondaryAction: 'Launch Cohort',
    tableTitle: 'Live Cohort Schedule',
    tableSubtitle: 'Currently running cohorts and active learner capacity.',
    rows: [
      { name: 'Cohort 24 · Applied ML Ops', code: 'COH-24A', owner: 'Dr. Marcus Chen', status: 'Active', metric: '48 learners', updated: '10 mins ago' },
      { name: 'Cohort 25 · Kubernetes Production', code: 'COH-25B', owner: 'Priya Nair', status: 'Active', metric: '62 learners', updated: '1 hour ago' },
      { name: 'Cohort 26 · Product Discovery', code: 'COH-26C', owner: 'Hannah Lindqvist', status: 'Review', metric: '29 learners', updated: '3 hours ago' },
      { name: 'Cohort 27 · Modern Data Stack', code: 'COH-27A', owner: 'Devon Brooks', status: 'Active', metric: '54 learners', updated: 'Yesterday' },
    ],
  },
  'skill-pathways': {
    title: 'Skill Pathways',
    description: 'Structure progressive competency ladders and prerequisite verification across technical domains.',
    primaryAction: 'Export Matrix',
    secondaryAction: 'New Pathway',
    tableTitle: 'Published Competency Pathways',
    tableSubtitle: 'Curriculum blueprints mapped to enterprise role frameworks.',
    rows: [
      { name: 'Staff AI Systems Engineer', code: 'PTH-AI-01', owner: 'Curriculum Board', status: 'Active', metric: '14 modules', updated: '2 hours ago' },
      { name: 'Cloud Infrastructure Architect', code: 'PTH-CLD-03', owner: 'Curriculum Board', status: 'Active', metric: '12 modules', updated: 'Yesterday' },
      { name: 'Principal Analytics Lead', code: 'PTH-DAT-02', owner: 'Devon Brooks', status: 'Review', metric: '10 modules', updated: '3 days ago' },
    ],
  },
  'assessment-rubrics': {
    title: 'Assessment Rubrics',
    description: 'Calibrate grading criteria, peer review standards, and automated code evaluation thresholds.',
    primaryAction: 'Export Rubrics',
    secondaryAction: 'New Rubric',
    tableTitle: 'Active Grading Rubrics',
    tableSubtitle: 'Versioned evaluation standards used by instructors and reviewers.',
    rows: [
      { name: 'System Design Oral Defense v3', code: 'RUB-301', owner: 'Dr. Marcus Chen', status: 'Active', metric: '24 criteria', updated: '35 mins ago' },
      { name: 'Production Terraform Audit', code: 'RUB-214', owner: 'Priya Nair', status: 'Active', metric: '18 criteria', updated: '5 hours ago' },
      { name: 'Executive Strategy Memo', code: 'RUB-109', owner: 'Hannah Lindqvist', status: 'Review', metric: '12 criteria', updated: '2 days ago' },
    ],
  },
  'faculty-directory': {
    title: 'Faculty Directory',
    description: 'Manage lead instructors, industry mentors, office-hour availability, and satisfaction scores.',
    primaryAction: 'Export Faculty',
    secondaryAction: 'Invite Mentor',
    tableTitle: 'Verified Instructors & Mentors',
    tableSubtitle: 'Active teaching roster and current cohort load.',
    rows: [
      { name: 'Dr. Marcus Chen', code: 'FAC-104', owner: 'AI Architecture Lead', status: 'Active', metric: '4.92 / 5.0 rating', updated: '15 mins ago' },
      { name: 'Priya Nair', code: 'FAC-118', owner: 'Cloud & SRE Principal', status: 'Active', metric: '4.88 / 5.0 rating', updated: '1 hour ago' },
      { name: 'Hannah Lindqvist', code: 'FAC-126', owner: 'Product Strategy', status: 'Active', metric: '4.84 / 5.0 rating', updated: '3 hours ago' },
      { name: 'Tariq Al-Mansoor', code: 'FAC-131', owner: 'Security Governance', status: 'Review', metric: 'Onboarding', updated: 'Yesterday' },
    ],
  },
  'session-scheduling': {
    title: 'Session Scheduling',
    description: 'Coordinate live workshops, timezone-balanced mentor clinics, and recording distribution.',
    primaryAction: 'Sync Calendar',
    secondaryAction: 'Book Session',
    tableTitle: 'Upcoming Live Sessions',
    tableSubtitle: 'Scheduled synchronous workshops for the next 7 days.',
    rows: [
      { name: 'Distributed Inference Scaling Lab', code: 'SES-901', owner: 'Dr. Marcus Chen', status: 'Active', metric: 'Thu 10:00 UTC', updated: 'Confirmed' },
      { name: 'Zero-Downtime Migrations Clinic', code: 'SES-904', owner: 'Priya Nair', status: 'Active', metric: 'Fri 15:00 UTC', updated: 'Confirmed' },
      { name: 'Boardroom Metrics Storytelling', code: 'SES-909', owner: 'Hannah Lindqvist', status: 'Review', metric: 'Mon 13:30 UTC', updated: 'Awaiting deck' },
    ],
  },
  learners: {
    title: 'Learners & Alumni',
    description: 'Search individual learner progress, credential attainment, and alumni community engagement.',
    primaryAction: 'Export Directory',
    secondaryAction: 'Enroll Learner',
    tableTitle: 'Learner Progress Roster',
    tableSubtitle: 'Representative active participants across enterprise accounts.',
    rows: [
      { name: 'Jordan Alvarez', code: 'LRN-4402', owner: 'Northstar Logistics', status: 'Active', metric: '96% complete', updated: '14 mins ago' },
      { name: 'Mei-Ling Zhou', code: 'LRN-4418', owner: 'Vanguard FinTech', status: 'Active', metric: '91% complete', updated: '42 mins ago' },
      { name: 'Arjun Kapoor', code: 'LRN-4429', owner: 'Meridian Retail', status: 'Review', metric: '58% complete', updated: '3 hours ago' },
      { name: 'Sofia Lindstrom', code: 'LRN-4451', owner: 'Helios Biotech', status: 'Active', metric: '88% complete', updated: 'Yesterday' },
    ],
  },
  'org-directory': {
    title: 'Organization Directory',
    description: 'Oversee enterprise client tenants, executive sponsors, and contract health metrics.',
    primaryAction: 'Export Accounts',
    secondaryAction: 'Add Client',
    tableTitle: 'Enterprise Client Tenants',
    tableSubtitle: 'Active B2B organizations provisioned on MetaSkillGroup.',
    rows: [
      { name: 'Northstar Logistics Corp', code: 'ORG-101', owner: 'Claire Donovan', status: 'Active', metric: '150 seats', updated: 'Today' },
      { name: 'Vanguard FinTech Group', code: 'ORG-108', owner: 'Samuel Okafor', status: 'Active', metric: '100 seats', updated: 'Today' },
      { name: 'Helios Biotech Labs', code: 'ORG-115', owner: 'Elena Vance', status: 'Review', metric: '60 seats', updated: '2 days ago' },
      { name: 'Meridian Retail Systems', code: 'ORG-122', owner: 'Liam Gallagher', status: 'Active', metric: '110 seats', updated: '3 days ago' },
    ],
  },
  'seat-allocations': {
    title: 'Seat Allocations',
    description: 'Reclaim dormant seats, rebalance departmental quotas, and provision burst licenses.',
    primaryAction: 'Download Audit',
    secondaryAction: 'Allocate Seats',
    tableTitle: 'Departmental License Quotas',
    tableSubtitle: 'Seat utilization vs. contracted capacity per tenant.',
    rows: [
      { name: 'Platform Engineering Pool', code: 'SEAT-01', owner: 'Northstar Logistics', status: 'Active', metric: '98% utilized', updated: '1 hour ago' },
      { name: 'Data Science & ML Pool', code: 'SEAT-02', owner: 'Vanguard FinTech', status: 'Active', metric: '92% utilized', updated: '4 hours ago' },
      { name: 'Leadership Academy Pool', code: 'SEAT-03', owner: 'Helios Biotech', status: 'Review', metric: '56% utilized', updated: 'Yesterday' },
    ],
  },
  billing: {
    title: 'Billing & Invoices',
    description: 'Inspect invoice settlement statuses, purchase order references, and upcoming renewal dates.',
    primaryAction: 'Download Statements',
    secondaryAction: 'New Invoice',
    tableTitle: 'Recent Enterprise Invoices',
    tableSubtitle: 'Settled and pending billing statements across workspaces.',
    rows: [
      { name: 'INV-2026-1104 · Northstar Logistics', code: 'PO-88412', owner: 'Accounts Receivable', status: 'Active', metric: '$84,000', updated: 'Paid Dec 01' },
      { name: 'INV-2026-1109 · Vanguard FinTech', code: 'PO-77201', owner: 'Accounts Receivable', status: 'Active', metric: '$62,500', updated: 'Paid Nov 28' },
      { name: 'INV-2026-1114 · Helios Biotech', code: 'PO-66190', owner: 'Billing Ops', status: 'Review', metric: '$38,400', updated: 'Net 15 due' },
    ],
  },
  'roles-permissions': {
    title: 'Roles & Permissions',
    description: 'Configure RBAC policies, workspace administrator scopes, and SSO group mappings.',
    primaryAction: 'Export Policy',
    secondaryAction: 'Create Role',
    tableTitle: 'Workspace Access Roles',
    tableSubtitle: 'Defined permission boundaries enforced across admin routes.',
    rows: [
      { name: 'Principal Workspace Admin', code: 'ROLE-ADMIN', owner: 'Security Team', status: 'Active', metric: '4 members', updated: 'Verified' },
      { name: 'Program Operations Manager', code: 'ROLE-OPS', owner: 'Academy Ops', status: 'Active', metric: '12 members', updated: 'Verified' },
      { name: 'External Rubric Reviewer', code: 'ROLE-REV', owner: 'Certification Lab', status: 'Review', metric: '19 members', updated: 'Audit due' },
    ],
  },
  'audit-logs': {
    title: 'Audit Logs',
    description: 'Review immutable security events, role modifications, and workspace export history.',
    primaryAction: 'Export JSONL',
    secondaryAction: 'Verify Chain',
    tableTitle: 'Immutable Security Event Log',
    tableSubtitle: 'Chronological administrative actions recorded across tenants.',
    rows: [
      { name: 'Role permission updated · Certification Lab', code: 'EVT-9821', owner: 'elena.vance@metaskillgroup.io', status: 'Active', metric: '200 OK', updated: '8 mins ago' },
      { name: 'SSO SAML certificate rotated', code: 'EVT-9819', owner: 'security-bot@metaskillgroup.io', status: 'Active', metric: '200 OK', updated: '2 hours ago' },
      { name: 'Bulk seat export triggered', code: 'EVT-9814', owner: 'claire.donovan@northstar.io', status: 'Review', metric: 'Reviewed', updated: 'Yesterday' },
    ],
  },
  settings: {
    title: 'Workspace Settings',
    description: 'Configure default workspace identity, notification routing, and sidebar navigation preferences.',
    primaryAction: 'Save Settings',
    secondaryAction: 'Reset Defaults',
    tableTitle: 'Configuration Parameters',
    tableSubtitle: 'Active tenant configuration values and compliance toggles.',
    rows: [
      { name: 'Sidebar Collapse Persistence', code: 'CFG-UI-01', owner: 'Local Storage', status: 'Active', metric: 'Enabled', updated: 'Synced' },
      { name: 'SSO Enforcement (SAML 2.0)', code: 'CFG-SEC-04', owner: 'Identity Provider', status: 'Active', metric: 'Required', updated: 'Verified' },
      { name: 'Automated Digest Cadence', code: 'CFG-NOTIF-02', owner: 'Workspace Admin', status: 'Active', metric: 'Weekly Mon', updated: 'Active' },
    ],
  },
};

const ACTIVITY_FEED = [
  { title: 'Cohort 24 rubric calibration approved', actor: 'Dr. Marcus Chen', time: '14 mins ago' },
  { title: '18 enterprise seats provisioned for Northstar', actor: 'Elena Vance', time: '1 hour ago' },
  { title: 'Q4 revenue ledger reconciled with Stripe', actor: 'Finance Ops', time: '3 hours ago' },
  { title: 'SAML 2.0 metadata certificate verified', actor: 'Security Bot', time: 'Yesterday' },
];

function safeReadStorage(key: string, fallback: string): string {
  try {
    const val = window.localStorage.getItem(key);
    return val !== null ? val : fallback;
  } catch {
    return fallback;
  }
}

function safeWriteStorage(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage errors
  }
}

function findNavContext(navId: string) {
  for (const group of MENU_GROUPS) {
    for (const item of group.items) {
      if (item.id === navId) {
        return { group, parent: null as NavItem | null, item };
      }
      if (item.children) {
        for (const child of item.children) {
          if (child.id === navId) {
            return { group, parent: item, item: child };
          }
        }
      }
    }
  }
  return { group: MENU_GROUPS[0], parent: null as NavItem | null, item: MENU_GROUPS[0].items[0] };
}

export default function App() {
  const [activeWorkspaceId, setActiveWorkspaceId] = useState<string>(() =>
    safeReadStorage(STORAGE_KEYS.WORKSPACE, WORKSPACES[0].id),
  );
  const [activeNavId, setActiveNavId] = useState<string>(() =>
    safeReadStorage(STORAGE_KEYS.ACTIVE_NAV, 'overview'),
  );
  const [isCollapsed, setIsCollapsed] = useState<boolean>(
    () => safeReadStorage(STORAGE_KEYS.COLLAPSED, 'false') === 'true',
  );
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth > 1024 : true,
  );
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [workspaceDropdownOpen, setWorkspaceDropdownOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [openGroupIds, setOpenGroupIds] = useState<string[]>(() => {
    const ctx = findNavContext(safeReadStorage(STORAGE_KEYS.ACTIVE_NAV, 'overview'));
    return ctx.parent ? [ctx.parent.id] : [];
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'Active' | 'Review'>('all');
  const [toasts, setToasts] = useState<{ id: number; text: string }[]>([]);
  const [downloadModalOpen, setDownloadModalOpen] = useState(false);

  const [tooltip, setTooltip] = useState<{ text: string; top: number; left: number } | null>(null);
  const [flyout, setFlyout] = useState<{ item: NavItem; top: number; left: number } | null>(null);

  const workspaceSwitcherRef = useRef<HTMLDivElement>(null);
  const userProfileRef = useRef<HTMLDivElement>(null);
  const flyoutRef = useRef<HTMLDivElement>(null);
  const flyoutCloseTimer = useRef<number | null>(null);

  const activeWorkspace = useMemo(
    () => WORKSPACES.find((w) => w.id === activeWorkspaceId) || WORKSPACES[0],
    [activeWorkspaceId],
  );

  const navContext = useMemo(() => findNavContext(activeNavId), [activeNavId]);
  const activeView = VIEW_CONTENT[activeNavId] || VIEW_CONTENT.overview;

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activeView.rows.filter((row) => {
      const matchesStatus = statusFilter === 'all' || row.status === statusFilter;
      const matchesQuery =
        !q ||
        row.name.toLowerCase().includes(q) ||
        row.code.toLowerCase().includes(q) ||
        row.owner.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [activeView.rows, searchQuery, statusFilter]);

  const effectiveCollapsed = isCollapsed && isDesktop;

  const pushToast = (text: string) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, text }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  useEffect(() => {
    const handleResize = () => {
      const desktop = window.innerWidth > 1024;
      setIsDesktop(desktop);
      if (desktop) {
        setIsMobileOpen(false);
      } else {
        setTooltip(null);
        setFlyout(null);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    document.body.style.overflow = isMobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileOpen]);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (workspaceSwitcherRef.current && !workspaceSwitcherRef.current.contains(target)) {
        setWorkspaceDropdownOpen(false);
      }
      if (userProfileRef.current && !userProfileRef.current.contains(target)) {
        setUserDropdownOpen(false);
      }
      if (flyoutRef.current && !flyoutRef.current.contains(target)) {
        const navEl = document.getElementById('sidebarNav');
        if (!navEl || !navEl.contains(target)) {
          setFlyout(null);
        }
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setWorkspaceDropdownOpen(false);
        setUserDropdownOpen(false);
        setFlyout(null);
        setIsMobileOpen(false);
        setDownloadModalOpen(false);
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'b' && window.innerWidth > 1024) {
        e.preventDefault();
        toggleCollapse();
      }
    };

    document.addEventListener('click', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('click', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  });

  const toggleCollapse = () => {
    setIsCollapsed((prev) => {
      const next = !prev;
      safeWriteStorage(STORAGE_KEYS.COLLAPSED, next ? 'true' : 'false');
      return next;
    });
    setWorkspaceDropdownOpen(false);
    setUserDropdownOpen(false);
    setTooltip(null);
    setFlyout(null);
  };

  const handleSelectWorkspace = (ws: Workspace) => {
    setActiveWorkspaceId(ws.id);
    safeWriteStorage(STORAGE_KEYS.WORKSPACE, ws.id);
    setWorkspaceDropdownOpen(false);
    pushToast(`Switched to ${ws.name}`);
  };

  const handleSelectNav = (navId: string) => {
    setActiveNavId(navId);
    safeWriteStorage(STORAGE_KEYS.ACTIVE_NAV, navId);
    setSearchQuery('');
    setStatusFilter('all');
    const ctx = findNavContext(navId);
    if (ctx.parent) {
      setOpenGroupIds((prev) => (prev.includes(ctx.parent!.id) ? prev : [...prev, ctx.parent!.id]));
    }
    setFlyout(null);
    setIsMobileOpen(false);
  };

  const handleToggleGroup = (groupId: string) => {
    setOpenGroupIds((prev) =>
      prev.includes(groupId) ? prev.filter((id) => id !== groupId) : [...prev, groupId],
    );
  };

  const showRailTooltip = (el: HTMLElement, text: string) => {
    if (!effectiveCollapsed) return;
    const rect = el.getBoundingClientRect();
    setTooltip({
      text,
      top: rect.top + rect.height / 2,
      left: rect.right + 10,
    });
  };

  const openRailFlyout = (item: NavItem, el: HTMLElement) => {
    if (flyoutCloseTimer.current) {
      window.clearTimeout(flyoutCloseTimer.current);
      flyoutCloseTimer.current = null;
    }
    const rect = el.getBoundingClientRect();
    const estimatedHeight = 52 + (item.children?.length || 0) * 38;
    const maxTop = window.innerHeight - estimatedHeight - 12;
    setFlyout({
      item,
      top: Math.max(12, Math.min(rect.top, maxTop)),
      left: rect.right + 10,
    });
  };

  const scheduleCloseFlyout = () => {
    if (flyoutCloseTimer.current) window.clearTimeout(flyoutCloseTimer.current);
    flyoutCloseTimer.current = window.setTimeout(() => {
      setFlyout(null);
    }, 140);
  };

  return (
    <div
      className={`app-shell${effectiveCollapsed ? ' is-collapsed' : ''}${isMobileOpen ? ' is-mobile-open' : ''}`}
      id="appShell"
    >
      {/* Mobile Overlay */}
      <div
        className={`sidebar-overlay${isMobileOpen ? ' is-visible' : ''}`}
        id="sidebarOverlay"
        aria-hidden={isMobileOpen ? 'false' : 'true'}
        onClick={() => setIsMobileOpen(false)}
      />

      {/* Sidebar */}
      <aside className="sidebar" id="sidebar" aria-label="Workspace navigation">
        <div className="sidebar-header">
          <a
            href="#overview"
            className="brand-lockup"
            id="brandHomeLink"
            onClick={(e) => {
              e.preventDefault();
              handleSelectNav('overview');
            }}
          >
            <span className="brand-mark" aria-hidden="true">
              <i className="ri-stack-fill" />
            </span>
            <span className="brand-text">MetaSkillGroup</span>
          </a>

          <button
            type="button"
            className="icon-btn collapse-btn"
            id="collapseBtn"
            aria-label={effectiveCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!effectiveCollapsed}
            onClick={toggleCollapse}
            onMouseEnter={(e) =>
              showRailTooltip(e.currentTarget, effectiveCollapsed ? 'Expand sidebar' : 'Collapse sidebar')
            }
            onMouseLeave={() => setTooltip(null)}
          >
            <i
              className={effectiveCollapsed ? 'ri-sidebar-unfold-line' : 'ri-sidebar-fold-line'}
              id="collapseIcon"
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            className="icon-btn mobile-close-btn"
            id="mobileCloseBtn"
            aria-label="Close navigation drawer"
            onClick={() => setIsMobileOpen(false)}
          >
            <i className="ri-close-line" aria-hidden="true" />
          </button>
        </div>

        {/* Workspace Switcher */}
        <div className="workspace-switcher" id="workspaceSwitcher" ref={workspaceSwitcherRef}>
          <button
            type="button"
            className="workspace-trigger"
            id="workspaceSwitcherBtn"
            aria-haspopup="listbox"
            aria-expanded={workspaceDropdownOpen}
            aria-controls="workspaceDropdown"
            onClick={(e) => {
              e.stopPropagation();
              setUserDropdownOpen(false);
              setFlyout(null);
              setWorkspaceDropdownOpen((o) => !o);
            }}
            onMouseEnter={(e) => showRailTooltip(e.currentTarget, activeWorkspace.name)}
            onMouseLeave={() => setTooltip(null)}
          >
            <span
              className="workspace-avatar"
              id="workspaceAvatar"
              style={{ backgroundColor: activeWorkspace.color }}
              aria-hidden="true"
            >
              {activeWorkspace.shortCode}
            </span>
            <span className="workspace-meta">
              <span className="workspace-name" id="workspaceName">
                {activeWorkspace.name}
              </span>
              <span className="workspace-subtitle" id="workspaceSubtitle">
                {activeWorkspace.subtitle}
              </span>
            </span>
            <i className="ri-expand-up-down-line workspace-chevron" aria-hidden="true" />
          </button>

          <div
            className="workspace-dropdown"
            id="workspaceDropdown"
            role="listbox"
            aria-label="Select workspace"
            hidden={!workspaceDropdownOpen}
          >
            <div className="dropdown-header">Switch workspace</div>
            <div className="workspace-list" id="workspaceList">
              {WORKSPACES.map((ws) => {
                const selected = ws.id === activeWorkspace.id;
                return (
                  <button
                    key={ws.id}
                    type="button"
                    className={`workspace-option${selected ? ' is-selected' : ''}`}
                    role="option"
                    aria-selected={selected}
                    onClick={() => handleSelectWorkspace(ws)}
                  >
                    <span
                      className="workspace-avatar"
                      style={{ backgroundColor: ws.color }}
                      aria-hidden="true"
                    >
                      {ws.shortCode}
                    </span>
                    <span className="workspace-meta">
                      <span className="workspace-name">{ws.name}</span>
                      <span className="workspace-subtitle">{ws.subtitle}</span>
                    </span>
                    <i className="ri-check-line workspace-option-check" aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="sidebar-nav" id="sidebarNav" aria-label="Primary navigation">
          {MENU_GROUPS.map((group) => (
            <section key={group.id} className="nav-group" aria-label={group.label}>
              <div className="nav-group-label">{group.label}</div>
              <ul className="nav-list">
                {group.items.map((item) => {
                  const hasChildren = Boolean(item.children && item.children.length > 0);
                  const isChildActive =
                    hasChildren && item.children!.some((c) => c.id === activeNavId);
                  const isOpen = hasChildren && openGroupIds.includes(item.id);
                  const isSelfActive = !hasChildren && activeNavId === item.id;

                  return (
                    <li key={item.id} className="nav-item">
                      <button
                        type="button"
                        className={`nav-link${isSelfActive ? ' is-active' : ''}${isChildActive ? ' has-active-child' : ''}`}
                        aria-expanded={hasChildren ? isOpen : undefined}
                        aria-controls={hasChildren ? `submenu-${item.id}` : undefined}
                        aria-current={isSelfActive ? 'page' : undefined}
                        onClick={(e) => {
                          if (effectiveCollapsed) {
                            if (hasChildren) {
                              openRailFlyout(item, e.currentTarget);
                            } else {
                              handleSelectNav(item.id);
                            }
                            return;
                          }
                          if (hasChildren) {
                            handleToggleGroup(item.id);
                          } else {
                            handleSelectNav(item.id);
                          }
                        }}
                        onMouseEnter={(e) => {
                          if (!effectiveCollapsed) return;
                          if (hasChildren) {
                            setTooltip(null);
                            openRailFlyout(item, e.currentTarget);
                          } else {
                            setFlyout(null);
                            showRailTooltip(e.currentTarget, item.label);
                          }
                        }}
                        onMouseLeave={() => {
                          setTooltip(null);
                          if (hasChildren) {
                            scheduleCloseFlyout();
                          }
                        }}
                      >
                        <i className={`${item.icon} nav-icon`} aria-hidden="true" />
                        <span className="nav-label">{item.label}</span>
                        {hasChildren && (
                          <i className="ri-arrow-right-s-line nav-chevron" aria-hidden="true" />
                        )}
                      </button>

                      {hasChildren && (
                        <div
                          className={`nav-sublist-wrap${isOpen ? ' is-open' : ''}`}
                          id={`submenu-${item.id}`}
                        >
                          <ul className="nav-sublist">
                            {item.children!.map((child) => {
                              const childActive = activeNavId === child.id;
                              return (
                                <li key={child.id}>
                                  <button
                                    type="button"
                                    className={`nav-sublink${childActive ? ' is-active' : ''}`}
                                    aria-current={childActive ? 'page' : undefined}
                                    onClick={() => handleSelectNav(child.id)}
                                  >
                                    {child.label}
                                  </button>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </nav>

        {/* User Profile Card */}
        <div className="sidebar-footer">
          <div className="user-profile-wrapper" id="userProfileWrapper" ref={userProfileRef}>
            <button
              type="button"
              className="user-card"
              id="userProfileBtn"
              aria-haspopup="menu"
              aria-expanded={userDropdownOpen}
              aria-controls="userMenuDropdown"
              onClick={(e) => {
                e.stopPropagation();
                setWorkspaceDropdownOpen(false);
                setFlyout(null);
                setUserDropdownOpen((o) => !o);
              }}
              onMouseEnter={(e) => showRailTooltip(e.currentTarget, 'Elena Vance · Principal Admin')}
              onMouseLeave={() => setTooltip(null)}
            >
              <span className="user-avatar" aria-hidden="true">
                EV
              </span>
              <span className="user-info">
                <span className="user-name">Elena Vance</span>
                <span className="user-role">Principal Admin</span>
              </span>
              <i className="ri-more-2-fill user-menu-icon" aria-hidden="true" />
            </button>

            <div
              className="user-dropdown"
              id="userMenuDropdown"
              role="menu"
              aria-label="Account options"
              hidden={!userDropdownOpen}
            >
              <div className="user-dropdown-summary">
                <span className="user-dropdown-name">Elena Vance</span>
                <span className="user-dropdown-email">elena.vance@metaskillgroup.io</span>
              </div>
              <div className="dropdown-divider" />
              <button
                type="button"
                className="dropdown-item"
                role="menuitem"
                onClick={() => {
                  setUserDropdownOpen(false);
                  handleSelectNav('settings');
                }}
              >
                <i className="ri-user-settings-line" aria-hidden="true" />
                <span>Account Preferences</span>
              </button>
              <button
                type="button"
                className="dropdown-item"
                role="menuitem"
                onClick={() => {
                  setUserDropdownOpen(false);
                  setDownloadModalOpen(true);
                }}
              >
                <i className="ri-folder-zip-line" aria-hidden="true" />
                <span>Download Project Files</span>
              </button>
              <div className="dropdown-divider" />
              <button
                type="button"
                className="dropdown-item is-danger"
                role="menuitem"
                onClick={() => {
                  setUserDropdownOpen(false);
                  pushToast('Session locked for Elena Vance');
                }}
              >
                <i className="ri-logout-box-r-line" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Dashboard Viewport */}
      <div className="main-wrapper">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="icon-btn mobile-menu-btn"
              id="mobileMenuBtn"
              aria-label="Open navigation menu"
              aria-expanded={isMobileOpen}
              aria-controls="sidebar"
              onClick={() => setIsMobileOpen(true)}
            >
              <i className="ri-menu-2-line" aria-hidden="true" />
            </button>

            <nav className="breadcrumbs" aria-label="Breadcrumb">
              <span className="breadcrumb-item" id="breadcrumbWorkspace">
                {activeWorkspace.name}
              </span>
              <span className="breadcrumb-sep" aria-hidden="true">
                /
              </span>
              <span className="breadcrumb-item" id="breadcrumbGroup">
                {navContext.parent ? navContext.parent.label : navContext.group.label}
              </span>
              <span className="breadcrumb-sep" aria-hidden="true">
                /
              </span>
              <span className="breadcrumb-current" id="breadcrumbPage">
                {navContext.item.label}
              </span>
            </nav>
          </div>

          <div className="topbar-actions">
            <button
              type="button"
              className="btn-primary"
              id="primaryActionBtn"
              onClick={() => setDownloadModalOpen(true)}
            >
              <i className="ri-folder-zip-line" aria-hidden="true" />
              <span>Download Project ZIP</span>
            </button>
          </div>
        </header>

        <main className="main-content" id="mainContent">
          <section className="page-header" aria-labelledby="pageTitle">
            <div className="page-header-copy">
              <h1 className="page-title" id="pageTitle">
                {activeView.title}
              </h1>
              <p className="page-description" id="pageDescription">
                {activeView.description}
              </p>
              <div className="page-meta" id="pageMeta">
                <span>{activeWorkspace.name}</span>
                <span aria-hidden="true">·</span>
                <span>{activeWorkspace.quarter}</span>
                <span aria-hidden="true">·</span>
                <span>Updated just now</span>
              </div>
            </div>

            <div className="page-header-controls">
              <button
                type="button"
                className="btn-secondary"
                id="secondaryActionBtn"
                onClick={() =>
                  pushToast(`${activeView.secondaryAction} draft initialized for ${activeWorkspace.name}`)
                }
              >
                <i className="ri-add-line" aria-hidden="true" />
                <span id="secondaryActionLabel">{activeView.secondaryAction}</span>
              </button>
            </div>
          </section>

          {/* 4-Column KPI Strip */}
          <section className="kpi-grid" id="kpiGrid" aria-label="Key workspace metrics">
            {activeWorkspace.metrics.map((metric) => (
              <article key={metric.label} className="kpi-card">
                <div className="kpi-label">{metric.label}</div>
                <div className="kpi-value-row">
                  <span className="kpi-value">{metric.value}</span>
                  <span
                    className={`kpi-delta ${metric.tone === 'warning' ? 'is-warning' : 'is-positive'}`}
                  >
                    {metric.delta}
                  </span>
                </div>
                <div className="kpi-context">{metric.context}</div>
              </article>
            ))}
          </section>

          {/* Two-Column Operations Grid */}
          <section className="workspace-grid">
            <div className="panel panel-table">
              <div className="panel-header">
                <div>
                  <h2 className="panel-title" id="tableTitle">
                    {activeView.tableTitle}
                  </h2>
                  <p className="panel-subtitle" id="tableSubtitle">
                    {activeView.tableSubtitle}
                  </p>
                </div>
                <div className="panel-controls">
                  <label className="search-field" htmlFor="tableSearchInput">
                    <i className="ri-search-line" aria-hidden="true" />
                    <input
                      type="search"
                      id="tableSearchInput"
                      placeholder="Filter records..."
                      autoComplete="off"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </label>
                  <div
                    className="segmented-tabs"
                    id="statusFilterTabs"
                    role="tablist"
                    aria-label="Filter by status"
                  >
                    {(['all', 'Active', 'Review'] as const).map((status) => (
                      <button
                        key={status}
                        type="button"
                        className={`segmented-tab${statusFilter === status ? ' is-active' : ''}`}
                        role="tab"
                        aria-selected={statusFilter === status}
                        onClick={() => setStatusFilter(status)}
                      >
                        {status === 'all' ? 'All' : status}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="table-scroll">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th scope="col">Record</th>
                      <th scope="col">Lead / Owner</th>
                      <th scope="col">Status</th>
                      <th scope="col" className="text-right">
                        Metric
                      </th>
                      <th scope="col" className="text-right">
                        Updated
                      </th>
                    </tr>
                  </thead>
                  <tbody id="dataTableBody">
                    {filteredRows.map((row) => (
                      <tr key={row.code}>
                        <td>
                          <div className="record-cell">
                            <span className="record-name">{row.name}</span>
                            <span className="record-code">{row.code}</span>
                          </div>
                        </td>
                        <td>{row.owner}</td>
                        <td>
                          <span
                            className={`status-label ${row.status === 'Active' ? 'is-active' : 'is-review'}`}
                          >
                            <i
                              className={
                                row.status === 'Active' ? 'ri-checkbox-circle-line' : 'ri-time-line'
                              }
                              aria-hidden="true"
                            />
                            <span>{row.status}</span>
                          </span>
                        </td>
                        <td className="text-right">{row.metric}</td>
                        <td className="text-right">{row.updated}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {filteredRows.length === 0 && (
                <div className="table-empty" id="tableEmptyState">
                  <i className="ri-inbox-2-line" aria-hidden="true" />
                  <p className="table-empty-title">No matching records</p>
                  <p className="table-empty-copy">
                    Adjust your search query or clear the status filter to inspect all items.
                  </p>
                  <button
                    type="button"
                    className="btn-secondary"
                    id="resetFiltersBtn"
                    onClick={() => {
                      setSearchQuery('');
                      setStatusFilter('all');
                    }}
                  >
                    Reset Filters
                  </button>
                </div>
              )}
            </div>

            {/* Side Activity & Project Download Column */}
            <div className="panel panel-side">
              <div className="panel-header">
                <div>
                  <h2 className="panel-title">Recent Governance Activity</h2>
                  <p className="panel-subtitle">Chronological events within this workspace.</p>
                </div>
              </div>

              <ul className="activity-list" id="activityFeed">
                {ACTIVITY_FEED.map((event) => (
                  <li key={event.title} className="activity-item">
                    <div className="activity-title">{event.title}</div>
                    <div className="activity-meta">
                      {event.actor} · {activeWorkspace.shortCode} · {event.time}
                    </div>
                  </li>
                ))}
              </ul>

              <div className="panel-divider" />

              <div className="quick-actions">
                <h3 className="quick-actions-heading">Workspace Shortcuts</h3>
                <div className="quick-actions-grid" id="quickActionsList">
                  <button
                    type="button"
                    className="quick-action-btn"
                    onClick={() => handleSelectNav('active-cohorts')}
                  >
                    <span>
                      <i className="ri-book-open-line" aria-hidden="true" />
                      <span>Review Active Cohorts</span>
                    </span>
                    <i className="ri-arrow-right-s-line" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="quick-action-btn"
                    onClick={() => handleSelectNav('audit-logs')}
                  >
                    <span>
                      <i className="ri-shield-keyhole-line" aria-hidden="true" />
                      <span>Inspect Audit Logs</span>
                    </span>
                    <i className="ri-arrow-right-s-line" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="quick-action-btn"
                    onClick={() => setDownloadModalOpen(true)}
                  >
                    <span>
                      <i className="ri-download-2-line" aria-hidden="true" />
                      <span>Export Standalone Files</span>
                    </span>
                    <i className="ri-arrow-right-s-line" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </section>
        </main>
      </div>

      {/* Collapsed Rail Tooltip */}
      {tooltip && (
        <div
          className="rail-tooltip"
          id="railTooltip"
          role="tooltip"
          style={{ top: `${tooltip.top}px`, left: `${tooltip.left}px` }}
        >
          {tooltip.text}
        </div>
      )}

      {/* Collapsed Rail Flyout */}
      {flyout && (
        <div
          className="rail-flyout"
          id="railFlyout"
          role="menu"
          aria-label="Section submenu"
          ref={flyoutRef}
          style={{ top: `${flyout.top}px`, left: `${flyout.left}px` }}
          onMouseEnter={() => {
            if (flyoutCloseTimer.current) {
              window.clearTimeout(flyoutCloseTimer.current);
              flyoutCloseTimer.current = null;
            }
          }}
          onMouseLeave={scheduleCloseFlyout}
        >
          <div className="rail-flyout-header" id="railFlyoutTitle">
            {flyout.item.label}
          </div>
          <div className="rail-flyout-list" id="railFlyoutList">
            {flyout.item.children?.map((child) => {
              const active = activeNavId === child.id;
              return (
                <button
                  key={child.id}
                  type="button"
                  className={`rail-flyout-item${active ? ' is-active' : ''}`}
                  role="menuitem"
                  onClick={() => handleSelectNav(child.id)}
                >
                  <span>{child.label}</span>
                  {active && <i className="ri-check-line" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Download Project Bundle Modal */}
      {downloadModalOpen && (
        <div
          className="download-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="downloadModalTitle"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDownloadModalOpen(false);
          }}
        >
          <div className="download-modal">
            <div className="download-modal-header">
              <div>
                <h2 className="download-modal-title" id="downloadModalTitle">
                  Download MetaSkillGroup Project Files
                </h2>
                <p className="download-modal-subtitle">
                  Complete standalone HTML, CSS, and JavaScript bundle ready for Windows extraction.
                </p>
              </div>
              <button
                type="button"
                className="icon-btn"
                aria-label="Close download modal"
                onClick={() => setDownloadModalOpen(false)}
              >
                <i className="ri-close-line" aria-hidden="true" />
              </button>
            </div>

            <div className="download-modal-body">
              <div className="download-zip-card">
                <div className="download-zip-info">
                  <span className="download-zip-icon" aria-hidden="true">
                    <i className="ri-folder-zip-fill" />
                  </span>
                  <div>
                    <div className="download-zip-name">msg-admin-workspace-sidebar.zip</div>
                    <div className="download-zip-meta">
                      Folder archive · index.html, style.css, script.js
                    </div>
                  </div>
                </div>
                <a
                  href="/downloads/msg-admin-workspace-sidebar.zip"
                  download="msg-admin-workspace-sidebar.zip"
                  className="btn-primary"
                  onClick={() => pushToast('Downloading msg-admin-workspace-sidebar.zip')}
                >
                  <i className="ri-download-2-line" aria-hidden="true" />
                  <span>Download ZIP</span>
                </a>
              </div>

              <div className="download-files-section">
                <div className="download-files-label">Individual Source Files</div>
                <div className="download-file-list">
                  {[
                    {
                      name: 'index.html',
                      desc: 'HTML5 layout, Google Font Inter, Remix Icon CDN',
                      href: '/downloads/index.html',
                      icon: 'ri-html5-line',
                    },
                    {
                      name: 'style.css',
                      desc: 'Design tokens, icon rail, flyouts & responsive breakpoints',
                      href: '/downloads/style.css',
                      icon: 'ri-css3-line',
                    },
                    {
                      name: 'script.js',
                      desc: 'Workspace switcher, nested menus, localStorage & accessibility',
                      href: '/downloads/script.js',
                      icon: 'ri-javascript-line',
                    },
                  ].map((file) => (
                    <div key={file.name} className="download-file-row">
                      <div className="download-file-meta">
                        <i className={file.icon} aria-hidden="true" />
                        <div>
                          <div className="download-file-path">
                            msg-admin-workspace-sidebar/{file.name}
                          </div>
                          <div className="download-file-desc">{file.desc}</div>
                        </div>
                      </div>
                      <a
                        href={file.href}
                        download={file.name}
                        className="btn-secondary"
                        onClick={() => pushToast(`Downloading ${file.name}`)}
                      >
                        <i className="ri-download-line" aria-hidden="true" />
                        <span>Download</span>
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="download-modal-footer">
              <a
                href="/msg-admin-workspace-sidebar/index.html"
                className="download-standalone-link"
              >
                <i className="ri-external-link-line" aria-hidden="true" />
                <span>Open Standalone HTML Version</span>
              </a>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setDownloadModalOpen(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Region */}
      <div className="toast-region" id="toastRegion" aria-live="polite" aria-atomic="true">
        {toasts.map((toast) => (
          <div key={toast.id} className="toast">
            <i className="ri-information-line" aria-hidden="true" />
            <span>{toast.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
