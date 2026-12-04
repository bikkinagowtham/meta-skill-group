/* ==========================================================================
   MetaSkillGroup Admin Workspace Sidebar — Application Logic
   ========================================================================== */

(function () {
  "use strict";

  const STORAGE_KEYS = {
    COLLAPSED: "msg_sidebar_collapsed",
    WORKSPACE: "msg_active_workspace",
    ACTIVE_NAV: "msg_active_nav"
  };

  /* --------------------------------------------------------------------------
     Workspace & Navigation Data Arrays
     -------------------------------------------------------------------------- */

  const WORKSPACES = [
    {
      id: "msg-hq",
      name: "MetaSkillGroup HQ",
      shortCode: "MS",
      color: "#2563eb",
      subtitle: "Enterprise Admin · 142 seats",
      quarter: "Q4 Operations",
      metrics: [
        { label: "Active Enterprise Seats", value: "1,428", delta: "+12.4%", tone: "positive", context: "vs. prior 30 days" },
        { label: "Cohort Completion Rate", value: "91.6%", delta: "+3.2%", tone: "positive", context: "Across 18 cohorts" },
        { label: "Pending Rubric Reviews", value: "24", delta: "6 urgent", tone: "warning", context: "Due within 48 hours" },
        { label: "Quarterly Contract ARR", value: "$482,900", delta: "+8.9%", tone: "positive", context: "Verified billing ledger" }
      ]
    },
    {
      id: "academy-ops",
      name: "Academy Operations",
      shortCode: "AO",
      color: "#4f46e5",
      subtitle: "Cohort Delivery · 38 programs",
      quarter: "Winter Term",
      metrics: [
        { label: "Enrolled Cohort Learners", value: "864", delta: "+18.1%", tone: "positive", context: "Across 38 active tracks" },
        { label: "Live Session Attendance", value: "94.2%", delta: "+1.9%", tone: "positive", context: "Weekly mentor labs" },
        { label: "Mentor Hours Scheduled", value: "312h", delta: "14 open", tone: "warning", context: "Next 7 calendar days" },
        { label: "Capstone Pass Rate", value: "88.4%", delta: "+4.1%", tone: "positive", context: "Peer & faculty verified" }
      ]
    },
    {
      id: "enterprise-talent",
      name: "Enterprise Talent",
      shortCode: "ET",
      color: "#0d9488",
      subtitle: "B2B Partnerships · 24 clients",
      quarter: "FY26 Accounts",
      metrics: [
        { label: "Active Client Accounts", value: "24", delta: "+3 new", tone: "positive", context: "Mid-market & Fortune 500" },
        { label: "Seat Utilization", value: "87.5%", delta: "+5.0%", tone: "positive", context: "Licensed seats active" },
        { label: "Renewals Upcoming", value: "5", delta: "30 days", tone: "warning", context: "Requires executive review" },
        { label: "Net Expansion Value", value: "$194,500", delta: "+14.2%", tone: "positive", context: "Upsell pathways" }
      ]
    },
    {
      id: "certification-lab",
      name: "Certification Lab",
      shortCode: "CL",
      color: "#334155",
      subtitle: "Assessments · 18 tracks",
      quarter: "Exam Cycle 09",
      metrics: [
        { label: "Credentials Issued", value: "2,190", delta: "+9.7%", tone: "positive", context: "Cryptographically signed" },
        { label: "First-Attempt Pass Rate", value: "79.8%", delta: "+2.4%", tone: "positive", context: "Calibrated rubric score" },
        { label: "Proctored Flags", value: "11", delta: "4 pending", tone: "warning", context: "Awaiting reviewer audit" },
        { label: "Active Exam Tracks", value: "18", delta: "+2 tracks", tone: "positive", context: "Cloud, Data & Leadership" }
      ]
    }
  ];

  const MENU_GROUPS = [
    {
      id: "core",
      label: "Core Workspace",
      items: [
        {
          id: "overview",
          label: "Overview",
          icon: "ri-dashboard-3-line"
        },
        {
          id: "analytics",
          label: "Executive Analytics",
          icon: "ri-bar-chart-box-line",
          children: [
            { id: "enrollment-velocity", label: "Enrollment Velocity" },
            { id: "completion-retention", label: "Completion & Retention" },
            { id: "revenue-attribution", label: "Revenue Attribution" }
          ]
        }
      ]
    },
    {
      id: "learning",
      label: "Learning & Programs",
      items: [
        {
          id: "programs",
          label: "Programs & Curricula",
          icon: "ri-book-open-line",
          children: [
            { id: "active-cohorts", label: "Active Cohorts" },
            { id: "skill-pathways", label: "Skill Pathways" },
            { id: "assessment-rubrics", label: "Assessment Rubrics" }
          ]
        },
        {
          id: "instructors",
          label: "Instructors & Mentors",
          icon: "ri-user-star-line",
          children: [
            { id: "faculty-directory", label: "Faculty Directory" },
            { id: "session-scheduling", label: "Session Scheduling" }
          ]
        },
        {
          id: "learners",
          label: "Learners & Alumni",
          icon: "ri-team-line"
        }
      ]
    },
    {
      id: "enterprise",
      label: "Enterprise & Billing",
      items: [
        {
          id: "client-accounts",
          label: "Client Accounts",
          icon: "ri-building-4-line",
          children: [
            { id: "org-directory", label: "Organization Directory" },
            { id: "seat-allocations", label: "Seat Allocations" }
          ]
        },
        {
          id: "billing",
          label: "Billing & Invoices",
          icon: "ri-bank-card-line"
        }
      ]
    },
    {
      id: "governance",
      label: "System & Governance",
      items: [
        {
          id: "security",
          label: "Access & Security",
          icon: "ri-shield-keyhole-line",
          children: [
            { id: "roles-permissions", label: "Roles & Permissions" },
            { id: "audit-logs", label: "Audit Logs" }
          ]
        },
        {
          id: "settings",
          label: "Workspace Settings",
          icon: "ri-settings-4-line"
        }
      ]
    }
  ];

  const VIEW_CONTENT = {
    overview: {
      title: "Workspace Overview",
      description: "Monitor cohort throughput, instructor utilization, and enterprise skill readiness across active accounts.",
      primaryAction: "Export Report",
      secondaryAction: "New Cohort",
      tableTitle: "Active Program Operations",
      tableSubtitle: "Real-time delivery status across flagship MetaSkillGroup cohorts.",
      rows: [
        { name: "Applied AI Systems Architecture", code: "MSG-AI-401", owner: "Dr. Marcus Chen", status: "Active", metric: "94.2% completion", updated: "12 mins ago" },
        { name: "Enterprise Cloud Reliability", code: "MSG-CLD-218", owner: "Priya Nair", status: "Active", metric: "89.7% completion", updated: "45 mins ago" },
        { name: "Executive Product Strategy", code: "MSG-PRD-305", owner: "Hannah Lindqvist", status: "Review", metric: "76.4% completion", updated: "2 hours ago" },
        { name: "Data Engineering Pipelines", code: "MSG-DAT-112", owner: "Devon Brooks", status: "Active", metric: "92.1% completion", updated: "3 hours ago" },
        { name: "Security Governance & SOC2", code: "MSG-SEC-504", owner: "Tariq Al-Mansoor", status: "Review", metric: "68.0% completion", updated: "Yesterday" }
      ]
    },
    "enrollment-velocity": {
      title: "Enrollment Velocity",
      description: "Track weekly seat activation rates, onboarding completion, and enterprise cohort ramp timelines.",
      primaryAction: "Export CSV",
      secondaryAction: "Add Target",
      tableTitle: "Onboarding & Activation Pipelines",
      tableSubtitle: "Seat uptake velocity by enterprise partner cohort.",
      rows: [
        { name: "Northstar Logistics Cohort B", code: "ENR-881", owner: "Claire Donovan", status: "Active", metric: "148 / 150 seats", updated: "18 mins ago" },
        { name: "Vanguard FinTech Engineering", code: "ENR-879", owner: "Samuel Okafor", status: "Active", metric: "92 / 100 seats", updated: "1 hour ago" },
        { name: "Helios Biotech Leadership", code: "ENR-874", owner: "Elena Vance", status: "Review", metric: "34 / 60 seats", updated: "4 hours ago" },
        { name: "Meridian Retail Analytics", code: "ENR-870", owner: "Liam Gallagher", status: "Active", metric: "110 / 110 seats", updated: "Yesterday" }
      ]
    },
    "completion-retention": {
      title: "Completion & Retention",
      description: "Analyze milestone persistence, module drop-off thresholds, and mentor intervention effectiveness.",
      primaryAction: "Download Digest",
      secondaryAction: "Schedule Review",
      tableTitle: "Cohort Persistence Benchmarks",
      tableSubtitle: "Module-by-module retention rates across active tracks.",
      rows: [
        { name: "Week 6 Capstone Readiness", code: "RET-206", owner: "Dr. Marcus Chen", status: "Active", metric: "93.4% retained", updated: "25 mins ago" },
        { name: "Distributed Systems Lab 4", code: "RET-204", owner: "Priya Nair", status: "Active", metric: "90.8% retained", updated: "2 hours ago" },
        { name: "Executive Communication Sprint", code: "RET-199", owner: "Hannah Lindqvist", status: "Review", metric: "78.5% retained", updated: "6 hours ago" },
        { name: "SQL & Warehouse Modeling", code: "RET-195", owner: "Devon Brooks", status: "Active", metric: "95.1% retained", updated: "Yesterday" }
      ]
    },
    "revenue-attribution": {
      title: "Revenue Attribution",
      description: "Reconcile contracted ARR, seat expansion upgrades, and departmental training budgets.",
      primaryAction: "Export Ledger",
      secondaryAction: "Create Forecast",
      tableTitle: "Contracted Revenue Streams",
      tableSubtitle: "Verified quarterly revenue allocated across program lines.",
      rows: [
        { name: "Enterprise AI Transformation", code: "REV-Q4-01", owner: "Finance Ops", status: "Active", metric: "$184,000", updated: "Today" },
        { name: "Platform Engineering Bootcamp", code: "REV-Q4-02", owner: "Finance Ops", status: "Active", metric: "$142,500", updated: "Today" },
        { name: "Cybersecurity Readiness Suite", code: "REV-Q4-03", owner: "Billing Team", status: "Review", metric: "$89,400", updated: "Yesterday" },
        { name: "Product Leadership Fellowship", code: "REV-Q4-04", owner: "Finance Ops", status: "Active", metric: "$67,000", updated: "2 days ago" }
      ]
    },
    "active-cohorts": {
      title: "Active Cohorts",
      description: "Coordinate live cohorts, facilitator assignments, and milestone submission windows.",
      primaryAction: "Export Roster",
      secondaryAction: "Launch Cohort",
      tableTitle: "Live Cohort Schedule",
      tableSubtitle: "Currently running cohorts and active learner capacity.",
      rows: [
        { name: "Cohort 24 · Applied ML Ops", code: "COH-24A", owner: "Dr. Marcus Chen", status: "Active", metric: "48 learners", updated: "10 mins ago" },
        { name: "Cohort 25 · Kubernetes Production", code: "COH-25B", owner: "Priya Nair", status: "Active", metric: "62 learners", updated: "1 hour ago" },
        { name: "Cohort 26 · Product Discovery", code: "COH-26C", owner: "Hannah Lindqvist", status: "Review", metric: "29 learners", updated: "3 hours ago" },
        { name: "Cohort 27 · Modern Data Stack", code: "COH-27A", owner: "Devon Brooks", status: "Active", metric: "54 learners", updated: "Yesterday" }
      ]
    },
    "skill-pathways": {
      title: "Skill Pathways",
      description: "Structure progressive competency ladders and prerequisite verification across technical domains.",
      primaryAction: "Export Matrix",
      secondaryAction: "New Pathway",
      tableTitle: "Published Competency Pathways",
      tableSubtitle: "Curriculum blueprints mapped to enterprise role frameworks.",
      rows: [
        { name: "Staff AI Systems Engineer", code: "PTH-AI-01", owner: "Curriculum Board", status: "Active", metric: "14 modules", updated: "2 hours ago" },
        { name: "Cloud Infrastructure Architect", code: "PTH-CLD-03", owner: "Curriculum Board", status: "Active", metric: "12 modules", updated: "Yesterday" },
        { name: "Principal Analytics Lead", code: "PTH-DAT-02", owner: "Devon Brooks", status: "Review", metric: "10 modules", updated: "3 days ago" }
      ]
    },
    "assessment-rubrics": {
      title: "Assessment Rubrics",
      description: "Calibrate grading criteria, peer review standards, and automated code evaluation thresholds.",
      primaryAction: "Export Rubrics",
      secondaryAction: "New Rubric",
      tableTitle: "Active Grading Rubrics",
      tableSubtitle: "Versioned evaluation standards used by instructors and reviewers.",
      rows: [
        { name: "System Design Oral Defense v3", code: "RUB-301", owner: "Dr. Marcus Chen", status: "Active", metric: "24 criteria", updated: "35 mins ago" },
        { name: "Production Terraform Audit", code: "RUB-214", owner: "Priya Nair", status: "Active", metric: "18 criteria", updated: "5 hours ago" },
        { name: "Executive Strategy Memo", code: "RUB-109", owner: "Hannah Lindqvist", status: "Review", metric: "12 criteria", updated: "2 days ago" }
      ]
    },
    "faculty-directory": {
      title: "Faculty Directory",
      description: "Manage lead instructors, industry mentors, office-hour availability, and satisfaction scores.",
      primaryAction: "Export Faculty",
      secondaryAction: "Invite Mentor",
      tableTitle: "Verified Instructors & Mentors",
      tableSubtitle: "Active teaching roster and current cohort load.",
      rows: [
        { name: "Dr. Marcus Chen", code: "FAC-104", owner: "AI Architecture Lead", status: "Active", metric: "4.92 / 5.0 rating", updated: "15 mins ago" },
        { name: "Priya Nair", code: "FAC-118", owner: "Cloud & SRE Principal", status: "Active", metric: "4.88 / 5.0 rating", updated: "1 hour ago" },
        { name: "Hannah Lindqvist", code: "FAC-126", owner: "Product Strategy", status: "Active", metric: "4.84 / 5.0 rating", updated: "3 hours ago" },
        { name: "Tariq Al-Mansoor", code: "FAC-131", owner: "Security Governance", status: "Review", metric: "Onboarding", updated: "Yesterday" }
      ]
    },
    "session-scheduling": {
      title: "Session Scheduling",
      description: "Coordinate live workshops, timezone-balanced mentor clinics, and recording distribution.",
      primaryAction: "Sync Calendar",
      secondaryAction: "Book Session",
      tableTitle: "Upcoming Live Sessions",
      tableSubtitle: "Scheduled synchronous workshops for the next 7 days.",
      rows: [
        { name: "Distributed Inference Scaling Lab", code: "SES-901", owner: "Dr. Marcus Chen", status: "Active", metric: "Thu 10:00 UTC", updated: "Confirmed" },
        { name: "Zero-Downtime Migrations Clinic", code: "SES-904", owner: "Priya Nair", status: "Active", metric: "Fri 15:00 UTC", updated: "Confirmed" },
        { name: "Boardroom Metrics Storytelling", code: "SES-909", owner: "Hannah Lindqvist", status: "Review", metric: "Mon 13:30 UTC", updated: "Awaiting deck" }
      ]
    },
    learners: {
      title: "Learners & Alumni",
      description: "Search individual learner progress, credential attainment, and alumni community engagement.",
      primaryAction: "Export Directory",
      secondaryAction: "Enroll Learner",
      tableTitle: "Learner Progress Roster",
      tableSubtitle: "Representative active participants across enterprise accounts.",
      rows: [
        { name: "Jordan Alvarez", code: "LRN-4402", owner: "Northstar Logistics", status: "Active", metric: "96% complete", updated: "14 mins ago" },
        { name: "Mei-Ling Zhou", code: "LRN-4418", owner: "Vanguard FinTech", status: "Active", metric: "91% complete", updated: "42 mins ago" },
        { name: "Arjun Kapoor", code: "LRN-4429", owner: "Meridian Retail", status: "Review", metric: "58% complete", updated: "3 hours ago" },
        { name: "Sofia Lindstrom", code: "LRN-4451", owner: "Helios Biotech", status: "Active", metric: "88% complete", updated: "Yesterday" }
      ]
    },
    "org-directory": {
      title: "Organization Directory",
      description: "Oversee enterprise client tenants, executive sponsors, and contract health metrics.",
      primaryAction: "Export Accounts",
      secondaryAction: "Add Client",
      tableTitle: "Enterprise Client Tenants",
      tableSubtitle: "Active B2B organizations provisioned on MetaSkillGroup.",
      rows: [
        { name: "Northstar Logistics Corp", code: "ORG-101", owner: "Claire Donovan", status: "Active", metric: "150 seats", updated: "Today" },
        { name: "Vanguard FinTech Group", code: "ORG-108", owner: "Samuel Okafor", status: "Active", metric: "100 seats", updated: "Today" },
        { name: "Helios Biotech Labs", code: "ORG-115", owner: "Elena Vance", status: "Review", metric: "60 seats", updated: "2 days ago" },
        { name: "Meridian Retail Systems", code: "ORG-122", owner: "Liam Gallagher", status: "Active", metric: "110 seats", updated: "3 days ago" }
      ]
    },
    "seat-allocations": {
      title: "Seat Allocations",
      description: "Reclaim dormant seats, rebalance departmental quotas, and provision burst licenses.",
      primaryAction: "Download Audit",
      secondaryAction: "Allocate Seats",
      tableTitle: "Departmental License Quotas",
      tableSubtitle: "Seat utilization vs. contracted capacity per tenant.",
      rows: [
        { name: "Platform Engineering Pool", code: "SEAT-01", owner: "Northstar Logistics", status: "Active", metric: "98% utilized", updated: "1 hour ago" },
        { name: "Data Science & ML Pool", code: "SEAT-02", owner: "Vanguard FinTech", status: "Active", metric: "92% utilized", updated: "4 hours ago" },
        { name: "Leadership Academy Pool", code: "SEAT-03", owner: "Helios Biotech", status: "Review", metric: "56% utilized", updated: "Yesterday" }
      ]
    },
    billing: {
      title: "Billing & Invoices",
      description: "Inspect invoice settlement statuses, purchase order references, and upcoming renewal dates.",
      primaryAction: "Download Statements",
      secondaryAction: "New Invoice",
      tableTitle: "Recent Enterprise Invoices",
      tableSubtitle: "Settled and pending billing statements across workspaces.",
      rows: [
        { name: "INV-2026-1104 · Northstar Logistics", code: "PO-88412", owner: "Accounts Receivable", status: "Active", metric: "$84,000", updated: "Paid Dec 01" },
        { name: "INV-2026-1109 · Vanguard FinTech", code: "PO-77201", owner: "Accounts Receivable", status: "Active", metric: "$62,500", updated: "Paid Nov 28" },
        { name: "INV-2026-1114 · Helios Biotech", code: "PO-66190", owner: "Billing Ops", status: "Review", metric: "$38,400", updated: "Net 15 due" }
      ]
    },
    "roles-permissions": {
      title: "Roles & Permissions",
      description: "Configure RBAC policies, workspace administrator scopes, and SSO group mappings.",
      primaryAction: "Export Policy",
      secondaryAction: "Create Role",
      tableTitle: "Workspace Access Roles",
      tableSubtitle: "Defined permission boundaries enforced across admin routes.",
      rows: [
        { name: "Principal Workspace Admin", code: "ROLE-ADMIN", owner: "Security Team", status: "Active", metric: "4 members", updated: "Verified" },
        { name: "Program Operations Manager", code: "ROLE-OPS", owner: "Academy Ops", status: "Active", metric: "12 members", updated: "Verified" },
        { name: "External Rubric Reviewer", code: "ROLE-REV", owner: "Certification Lab", status: "Review", metric: "19 members", updated: "Audit due" }
      ]
    },
    "audit-logs": {
      title: "Audit Logs",
      description: "Review immutable security events, role modifications, and workspace export history.",
      primaryAction: "Export JSONL",
      secondaryAction: "Verify Chain",
      tableTitle: "Immutable Security Event Log",
      tableSubtitle: "Chronological administrative actions recorded across tenants.",
      rows: [
        { name: "Role permission updated · Certification Lab", code: "EVT-9821", owner: "elena.vance@metaskillgroup.io", status: "Active", metric: "200 OK", updated: "8 mins ago" },
        { name: "SSO SAML certificate rotated", code: "EVT-9819", owner: "security-bot@metaskillgroup.io", status: "Active", metric: "200 OK", updated: "2 hours ago" },
        { name: "Bulk seat export triggered", code: "EVT-9814", owner: "claire.donovan@northstar.io", status: "Review", metric: "Reviewed", updated: "Yesterday" }
      ]
    },
    settings: {
      title: "Workspace Settings",
      description: "Configure default workspace identity, notification routing, and sidebar navigation preferences.",
      primaryAction: "Save Settings",
      secondaryAction: "Reset Defaults",
      tableTitle: "Configuration Parameters",
      tableSubtitle: "Active tenant configuration values and compliance toggles.",
      rows: [
        { name: "Sidebar Collapse Persistence", code: "CFG-UI-01", owner: "Local Storage", status: "Active", metric: "Enabled", updated: "Synced" },
        { name: "SSO Enforcement (SAML 2.0)", code: "CFG-SEC-04", owner: "Identity Provider", status: "Active", metric: "Required", updated: "Verified" },
        { name: "Automated Digest Cadence", code: "CFG-NOTIF-02", owner: "Workspace Admin", status: "Active", metric: "Weekly Mon", updated: "Active" }
      ]
    }
  };

  const ACTIVITY_FEED = [
    { title: "Cohort 24 rubric calibration approved", actor: "Dr. Marcus Chen", time: "14 mins ago" },
    { title: "18 enterprise seats provisioned for Northstar", actor: "Elena Vance", time: "1 hour ago" },
    { title: "Q4 revenue ledger reconciled with Stripe", actor: "Finance Ops", time: "3 hours ago" },
    { title: "SAML 2.0 metadata certificate verified", actor: "Security Bot", time: "Yesterday" }
  ];

  /* --------------------------------------------------------------------------
     Application State
     -------------------------------------------------------------------------- */

  const state = {
    activeWorkspaceId: safeGetStorage(STORAGE_KEYS.WORKSPACE, WORKSPACES[0].id),
    activeNavId: safeGetStorage(STORAGE_KEYS.ACTIVE_NAV, "overview"),
    isCollapsed: safeGetStorage(STORAGE_KEYS.COLLAPSED, "false") === "true",
    openGroupIds: new Set(),
    searchQuery: "",
    statusFilter: "all",
    flyoutParentId: null
  };

  /* --------------------------------------------------------------------------
     DOM References
     -------------------------------------------------------------------------- */

  const dom = {
    appShell: document.getElementById("appShell"),
    sidebar: document.getElementById("sidebar"),
    sidebarOverlay: document.getElementById("sidebarOverlay"),
    collapseBtn: document.getElementById("collapseBtn"),
    collapseIcon: document.getElementById("collapseIcon"),
    mobileMenuBtn: document.getElementById("mobileMenuBtn"),
    mobileCloseBtn: document.getElementById("mobileCloseBtn"),
    brandHomeLink: document.getElementById("brandHomeLink"),
    workspaceSwitcher: document.getElementById("workspaceSwitcher"),
    workspaceSwitcherBtn: document.getElementById("workspaceSwitcherBtn"),
    workspaceAvatar: document.getElementById("workspaceAvatar"),
    workspaceName: document.getElementById("workspaceName"),
    workspaceSubtitle: document.getElementById("workspaceSubtitle"),
    workspaceDropdown: document.getElementById("workspaceDropdown"),
    workspaceList: document.getElementById("workspaceList"),
    sidebarNav: document.getElementById("sidebarNav"),
    userProfileWrapper: document.getElementById("userProfileWrapper"),
    userProfileBtn: document.getElementById("userProfileBtn"),
    userMenuDropdown: document.getElementById("userMenuDropdown"),
    breadcrumbWorkspace: document.getElementById("breadcrumbWorkspace"),
    breadcrumbGroup: document.getElementById("breadcrumbGroup"),
    breadcrumbPage: document.getElementById("breadcrumbPage"),
    primaryActionBtn: document.getElementById("primaryActionBtn"),
    primaryActionLabel: document.getElementById("primaryActionLabel"),
    secondaryActionBtn: document.getElementById("secondaryActionBtn"),
    secondaryActionLabel: document.getElementById("secondaryActionLabel"),
    pageTitle: document.getElementById("pageTitle"),
    pageDescription: document.getElementById("pageDescription"),
    pageMeta: document.getElementById("pageMeta"),
    kpiGrid: document.getElementById("kpiGrid"),
    tableTitle: document.getElementById("tableTitle"),
    tableSubtitle: document.getElementById("tableSubtitle"),
    tableSearchInput: document.getElementById("tableSearchInput"),
    statusFilterTabs: document.getElementById("statusFilterTabs"),
    dataTableBody: document.getElementById("dataTableBody"),
    tableEmptyState: document.getElementById("tableEmptyState"),
    resetFiltersBtn: document.getElementById("resetFiltersBtn"),
    activityFeed: document.getElementById("activityFeed"),
    quickActionsList: document.getElementById("quickActionsList"),
    railTooltip: document.getElementById("railTooltip"),
    railFlyout: document.getElementById("railFlyout"),
    railFlyoutTitle: document.getElementById("railFlyoutTitle"),
    railFlyoutList: document.getElementById("railFlyoutList"),
    toastRegion: document.getElementById("toastRegion")
  };

  let flyoutCloseTimer = null;

  /* --------------------------------------------------------------------------
     Utilities
     -------------------------------------------------------------------------- */

  function safeGetStorage(key, fallback) {
    try {
      const value = window.localStorage.getItem(key);
      return value !== null ? value : fallback;
    } catch (_err) {
      return fallback;
    }
  }

  function safeSetStorage(key, value) {
    try {
      window.localStorage.setItem(key, String(value));
    } catch (_err) {
      // Ignore storage errors in restricted contexts
    }
  }

  function isDesktopRailViewport() {
    return window.innerWidth > 1024;
  }

  function findNavContext(navId) {
    for (const group of MENU_GROUPS) {
      for (const item of group.items) {
        if (item.id === navId) {
          return { group, parent: null, item };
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
    return {
      group: MENU_GROUPS[0],
      parent: null,
      item: MENU_GROUPS[0].items[0]
    };
  }

  function getActiveWorkspace() {
    return WORKSPACES.find((w) => w.id === state.activeWorkspaceId) || WORKSPACES[0];
  }

  /* --------------------------------------------------------------------------
     Workspace Switcher
     -------------------------------------------------------------------------- */

  function renderWorkspaces() {
    const active = getActiveWorkspace();
    dom.workspaceAvatar.textContent = active.shortCode;
    dom.workspaceAvatar.style.backgroundColor = active.color;
    dom.workspaceName.textContent = active.name;
    dom.workspaceSubtitle.textContent = active.subtitle;

    dom.workspaceList.innerHTML = "";
    WORKSPACES.forEach((ws) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "workspace-option" + (ws.id === active.id ? " is-selected" : "");
      btn.setAttribute("role", "option");
      btn.setAttribute("aria-selected", ws.id === active.id ? "true" : "false");

      const avatar = document.createElement("span");
      avatar.className = "workspace-avatar";
      avatar.style.backgroundColor = ws.color;
      avatar.textContent = ws.shortCode;

      const meta = document.createElement("span");
      meta.className = "workspace-meta";

      const name = document.createElement("span");
      name.className = "workspace-name";
      name.textContent = ws.name;

      const sub = document.createElement("span");
      sub.className = "workspace-subtitle";
      sub.textContent = ws.subtitle;

      meta.appendChild(name);
      meta.appendChild(sub);

      const check = document.createElement("i");
      check.className = "ri-check-line workspace-option-check";
      check.setAttribute("aria-hidden", "true");

      btn.appendChild(avatar);
      btn.appendChild(meta);
      btn.appendChild(check);

      btn.addEventListener("click", () => {
        selectWorkspace(ws.id);
        toggleWorkspaceDropdown(false);
      });

      dom.workspaceList.appendChild(btn);
    });
  }

  function selectWorkspace(workspaceId) {
    state.activeWorkspaceId = workspaceId;
    safeSetStorage(STORAGE_KEYS.WORKSPACE, workspaceId);
    renderWorkspaces();
    renderDashboard();
    const ws = getActiveWorkspace();
    showToast("Switched to " + ws.name);
  }

  function toggleWorkspaceDropdown(forceState) {
    const isOpen = typeof forceState === "boolean"
      ? forceState
      : dom.workspaceDropdown.hasAttribute("hidden");

    if (isOpen) {
      toggleUserDropdown(false);
      closeFlyout();
      dom.workspaceDropdown.removeAttribute("hidden");
      dom.workspaceSwitcherBtn.setAttribute("aria-expanded", "true");
    } else {
      dom.workspaceDropdown.setAttribute("hidden", "");
      dom.workspaceSwitcherBtn.setAttribute("aria-expanded", "false");
    }
  }

  /* --------------------------------------------------------------------------
     Navigation Menu & Nested Accordion
     -------------------------------------------------------------------------- */

  function ensureActiveParentOpen() {
    const context = findNavContext(state.activeNavId);
    if (context.parent) {
      state.openGroupIds.add(context.parent.id);
    }
  }

  function renderNavigation() {
    ensureActiveParentOpen();
    dom.sidebarNav.innerHTML = "";

    MENU_GROUPS.forEach((group) => {
      const groupSection = document.createElement("section");
      groupSection.className = "nav-group";
      groupSection.setAttribute("aria-label", group.label);

      const groupLabel = document.createElement("div");
      groupLabel.className = "nav-group-label";
      groupLabel.textContent = group.label;
      groupSection.appendChild(groupLabel);

      const list = document.createElement("ul");
      list.className = "nav-list";

      group.items.forEach((item) => {
        const li = document.createElement("li");
        li.className = "nav-item";

        const hasChildren = Array.isArray(item.children) && item.children.length > 0;
        const isChildActive = hasChildren && item.children.some((c) => c.id === state.activeNavId);
        const isOpen = hasChildren && state.openGroupIds.has(item.id);
        const isSelfActive = !hasChildren && state.activeNavId === item.id;

        const button = document.createElement("button");
        button.type = "button";
        button.className = "nav-link";
        if (isSelfActive) button.classList.add("is-active");
        if (isChildActive) button.classList.add("has-active-child");
        button.dataset.navId = item.id;
        button.dataset.tooltip = item.label;

        if (hasChildren) {
          button.setAttribute("aria-expanded", isOpen ? "true" : "false");
          button.setAttribute("aria-controls", "submenu-" + item.id);
        } else if (isSelfActive) {
          button.setAttribute("aria-current", "page");
        }

        const icon = document.createElement("i");
        icon.className = item.icon + " nav-icon";
        icon.setAttribute("aria-hidden", "true");

        const label = document.createElement("span");
        label.className = "nav-label";
        label.textContent = item.label;

        button.appendChild(icon);
        button.appendChild(label);

        if (hasChildren) {
          const chevron = document.createElement("i");
          chevron.className = "ri-arrow-right-s-line nav-chevron";
          chevron.setAttribute("aria-hidden", "true");
          button.appendChild(chevron);
        }

        button.addEventListener("click", () => {
          if (state.isCollapsed && isDesktopRailViewport()) {
            if (hasChildren) {
              openFlyout(item, button);
            } else {
              setActiveNav(item.id);
            }
            return;
          }

          if (hasChildren) {
            toggleGroup(item.id);
          } else {
            setActiveNav(item.id);
          }
        });

        button.addEventListener("mouseenter", () => {
          if (!state.isCollapsed || !isDesktopRailViewport()) return;
          if (hasChildren) {
            hideTooltip();
            openFlyout(item, button);
          } else {
            closeFlyout();
            showTooltip(button, item.label);
          }
        });

        button.addEventListener("mouseleave", () => {
          hideTooltip();
          if (hasChildren) {
            scheduleCloseFlyout();
          }
        });

        li.appendChild(button);

        if (hasChildren) {
          const subWrap = document.createElement("div");
          subWrap.className = "nav-sublist-wrap" + (isOpen ? " is-open" : "");
          subWrap.id = "submenu-" + item.id;

          const subList = document.createElement("ul");
          subList.className = "nav-sublist";

          item.children.forEach((child) => {
            const subLi = document.createElement("li");
            const subBtn = document.createElement("button");
            subBtn.type = "button";
            subBtn.className = "nav-sublink" + (state.activeNavId === child.id ? " is-active" : "");
            subBtn.textContent = child.label;
            subBtn.dataset.navId = child.id;
            if (state.activeNavId === child.id) {
              subBtn.setAttribute("aria-current", "page");
            }

            subBtn.addEventListener("click", () => {
              setActiveNav(child.id);
            });

            subLi.appendChild(subBtn);
            subList.appendChild(subLi);
          });

          subWrap.appendChild(subList);
          li.appendChild(subWrap);
        }

        list.appendChild(li);
      });

      groupSection.appendChild(list);
      dom.sidebarNav.appendChild(groupSection);
    });
  }

  function toggleGroup(groupItemId) {
    if (state.openGroupIds.has(groupItemId)) {
      state.openGroupIds.delete(groupItemId);
    } else {
      state.openGroupIds.add(groupItemId);
    }
    renderNavigation();
  }

  function setActiveNav(navId) {
    state.activeNavId = navId;
    state.searchQuery = "";
    state.statusFilter = "all";
    dom.tableSearchInput.value = "";
    updateFilterTabButtons();
    safeSetStorage(STORAGE_KEYS.ACTIVE_NAV, navId);

    ensureActiveParentOpen();
    renderNavigation();
    renderDashboard();
    closeFlyout();
    closeMobileDrawer();
  }

  /* --------------------------------------------------------------------------
     Sidebar Collapse / Expand & Persistence
     -------------------------------------------------------------------------- */

  function applyCollapseState() {
    const collapsed = state.isCollapsed && isDesktopRailViewport();
    dom.appShell.classList.toggle("is-collapsed", collapsed);
    dom.collapseBtn.setAttribute("aria-expanded", collapsed ? "false" : "true");
    dom.collapseBtn.setAttribute("aria-label", collapsed ? "Expand sidebar" : "Collapse sidebar");
    dom.collapseBtn.dataset.tooltip = collapsed ? "Expand sidebar" : "Collapse sidebar";
    dom.collapseIcon.className = collapsed ? "ri-sidebar-unfold-line" : "ri-sidebar-fold-line";

    if (!collapsed) {
      hideTooltip();
      closeFlyout();
    }
  }

  function toggleSidebarCollapse() {
    state.isCollapsed = !state.isCollapsed;
    safeSetStorage(STORAGE_KEYS.COLLAPSED, state.isCollapsed ? "true" : "false");
    toggleWorkspaceDropdown(false);
    toggleUserDropdown(false);
    applyCollapseState();
  }

  /* --------------------------------------------------------------------------
     Collapsed Rail Tooltips & Flyouts
     -------------------------------------------------------------------------- */

  function showTooltip(targetEl, text) {
    if (!state.isCollapsed || !isDesktopRailViewport() || !text) return;
    const rect = targetEl.getBoundingClientRect();
    dom.railTooltip.textContent = text;
    dom.railTooltip.style.top = rect.top + rect.height / 2 + "px";
    dom.railTooltip.style.left = rect.right + 10 + "px";
    dom.railTooltip.removeAttribute("hidden");
  }

  function hideTooltip() {
    dom.railTooltip.setAttribute("hidden", "");
  }

  function openFlyout(parentItem, triggerEl) {
    if (flyoutCloseTimer) {
      clearTimeout(flyoutCloseTimer);
      flyoutCloseTimer = null;
    }

    state.flyoutParentId = parentItem.id;
    dom.railFlyoutTitle.textContent = parentItem.label;
    dom.railFlyoutList.innerHTML = "";

    parentItem.children.forEach((child) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "rail-flyout-item" + (state.activeNavId === child.id ? " is-active" : "");
      btn.setAttribute("role", "menuitem");
      btn.textContent = child.label;

      if (state.activeNavId === child.id) {
        const dot = document.createElement("i");
        dot.className = "ri-check-line";
        dot.setAttribute("aria-hidden", "true");
        btn.appendChild(dot);
      }

      btn.addEventListener("click", () => {
        setActiveNav(child.id);
      });

      dom.railFlyoutList.appendChild(btn);
    });

    const rect = triggerEl.getBoundingClientRect();
    dom.railFlyout.removeAttribute("hidden");
    const maxTop = window.innerHeight - dom.railFlyout.offsetHeight - 12;
    dom.railFlyout.style.top = Math.max(12, Math.min(rect.top, maxTop)) + "px";
    dom.railFlyout.style.left = rect.right + 10 + "px";
  }

  function scheduleCloseFlyout() {
    if (flyoutCloseTimer) clearTimeout(flyoutCloseTimer);
    flyoutCloseTimer = setTimeout(() => {
      closeFlyout();
    }, 140);
  }

  function closeFlyout() {
    state.flyoutParentId = null;
    dom.railFlyout.setAttribute("hidden", "");
  }

  /* --------------------------------------------------------------------------
     Mobile Drawer & Overlay
     -------------------------------------------------------------------------- */

  function openMobileDrawer() {
    dom.appShell.classList.add("is-mobile-open");
    dom.sidebarOverlay.classList.add("is-visible");
    dom.sidebarOverlay.setAttribute("aria-hidden", "false");
    dom.mobileMenuBtn.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
  }

  function closeMobileDrawer() {
    dom.appShell.classList.remove("is-mobile-open");
    dom.sidebarOverlay.classList.remove("is-visible");
    dom.sidebarOverlay.setAttribute("aria-hidden", "true");
    dom.mobileMenuBtn.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  }

  /* --------------------------------------------------------------------------
     User Profile Dropdown
     -------------------------------------------------------------------------- */

  function toggleUserDropdown(forceState) {
    const isOpen = typeof forceState === "boolean"
      ? forceState
      : dom.userMenuDropdown.hasAttribute("hidden");

    if (isOpen) {
      toggleWorkspaceDropdown(false);
      closeFlyout();
      dom.userMenuDropdown.removeAttribute("hidden");
      dom.userProfileBtn.setAttribute("aria-expanded", "true");
    } else {
      dom.userMenuDropdown.setAttribute("hidden", "");
      dom.userProfileBtn.setAttribute("aria-expanded", "false");
    }
  }

  /* --------------------------------------------------------------------------
     Main Dashboard Rendering
     -------------------------------------------------------------------------- */

  function renderDashboard() {
    const workspace = getActiveWorkspace();
    const context = findNavContext(state.activeNavId);
    const view = VIEW_CONTENT[state.activeNavId] || VIEW_CONTENT.overview;

    // Breadcrumbs & Header
    dom.breadcrumbWorkspace.textContent = workspace.name;
    dom.breadcrumbGroup.textContent = context.parent ? context.parent.label : context.group.label;
    dom.breadcrumbPage.textContent = context.item.label;

    dom.pageTitle.textContent = view.title;
    dom.pageDescription.textContent = view.description;
    dom.pageMeta.innerHTML = "";
    [workspace.name, workspace.quarter, "Updated just now"].forEach((part, idx) => {
      if (idx > 0) {
        const sep = document.createElement("span");
        sep.setAttribute("aria-hidden", "true");
        sep.textContent = "·";
        dom.pageMeta.appendChild(sep);
      }
      const span = document.createElement("span");
      span.textContent = part;
      dom.pageMeta.appendChild(span);
    });

    dom.primaryActionLabel.textContent = view.primaryAction;
    dom.secondaryActionLabel.textContent = view.secondaryAction;
    dom.tableTitle.textContent = view.tableTitle;
    dom.tableSubtitle.textContent = view.tableSubtitle;

    // KPI Cards
    dom.kpiGrid.innerHTML = "";
    workspace.metrics.forEach((metric) => {
      const card = document.createElement("article");
      card.className = "kpi-card";

      const label = document.createElement("div");
      label.className = "kpi-label";
      label.textContent = metric.label;

      const valueRow = document.createElement("div");
      valueRow.className = "kpi-value-row";

      const value = document.createElement("span");
      value.className = "kpi-value";
      value.textContent = metric.value;

      const delta = document.createElement("span");
      delta.className = "kpi-delta " + (metric.tone === "warning" ? "is-warning" : "is-positive");
      delta.textContent = metric.delta;

      valueRow.appendChild(value);
      valueRow.appendChild(delta);

      const ctx = document.createElement("div");
      ctx.className = "kpi-context";
      ctx.textContent = metric.context;

      card.appendChild(label);
      card.appendChild(valueRow);
      card.appendChild(ctx);
      dom.kpiGrid.appendChild(card);
    });

    renderTableRows(view.rows);
    renderActivityFeed();
    renderQuickActions();
  }

  function renderTableRows(rows) {
    const q = state.searchQuery.trim().toLowerCase();
    const filtered = rows.filter((row) => {
      const matchesStatus = state.statusFilter === "all" || row.status === state.statusFilter;
      const matchesQuery =
        !q ||
        row.name.toLowerCase().includes(q) ||
        row.code.toLowerCase().includes(q) ||
        row.owner.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });

    dom.dataTableBody.innerHTML = "";

    if (filtered.length === 0) {
      dom.tableEmptyState.removeAttribute("hidden");
      return;
    }

    dom.tableEmptyState.setAttribute("hidden", "");

    filtered.forEach((row) => {
      const tr = document.createElement("tr");

      const tdRecord = document.createElement("td");
      const cell = document.createElement("div");
      cell.className = "record-cell";
      const rName = document.createElement("span");
      rName.className = "record-name";
      rName.textContent = row.name;
      const rCode = document.createElement("span");
      rCode.className = "record-code";
      rCode.textContent = row.code;
      cell.appendChild(rName);
      cell.appendChild(rCode);
      tdRecord.appendChild(cell);

      const tdOwner = document.createElement("td");
      tdOwner.textContent = row.owner;

      const tdStatus = document.createElement("td");
      const statusSpan = document.createElement("span");
      statusSpan.className = "status-label " + (row.status === "Active" ? "is-active" : "is-review");
      const statusIcon = document.createElement("i");
      statusIcon.className = row.status === "Active" ? "ri-checkbox-circle-line" : "ri-time-line";
      statusIcon.setAttribute("aria-hidden", "true");
      const statusText = document.createElement("span");
      statusText.textContent = row.status;
      statusSpan.appendChild(statusIcon);
      statusSpan.appendChild(statusText);
      tdStatus.appendChild(statusSpan);

      const tdMetric = document.createElement("td");
      tdMetric.className = "text-right";
      tdMetric.textContent = row.metric;

      const tdUpdated = document.createElement("td");
      tdUpdated.className = "text-right";
      tdUpdated.textContent = row.updated;

      tr.appendChild(tdRecord);
      tr.appendChild(tdOwner);
      tr.appendChild(tdStatus);
      tr.appendChild(tdMetric);
      tr.appendChild(tdUpdated);
      dom.dataTableBody.appendChild(tr);
    });
  }

  function renderActivityFeed() {
    const workspace = getActiveWorkspace();
    dom.activityFeed.innerHTML = "";
    ACTIVITY_FEED.forEach((event) => {
      const li = document.createElement("li");
      li.className = "activity-item";

      const title = document.createElement("div");
      title.className = "activity-title";
      title.textContent = event.title;

      const meta = document.createElement("div");
      meta.className = "activity-meta";
      meta.textContent = event.actor + " · " + workspace.shortCode + " · " + event.time;

      li.appendChild(title);
      li.appendChild(meta);
      dom.activityFeed.appendChild(li);
    });
  }

  function renderQuickActions() {
    const shortcuts = [
      { label: "Review Active Cohorts", icon: "ri-book-open-line", navId: "active-cohorts" },
      { label: "Inspect Audit Logs", icon: "ri-shield-keyhole-line", navId: "audit-logs" },
      { label: "Manage Seat Allocations", icon: "ri-building-4-line", navId: "seat-allocations" }
    ];

    dom.quickActionsList.innerHTML = "";
    shortcuts.forEach((item) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "quick-action-btn";

      const left = document.createElement("span");
      const icon = document.createElement("i");
      icon.className = item.icon;
      icon.setAttribute("aria-hidden", "true");
      const label = document.createElement("span");
      label.textContent = item.label;
      left.appendChild(icon);
      left.appendChild(label);

      const arrow = document.createElement("i");
      arrow.className = "ri-arrow-right-s-line";
      arrow.setAttribute("aria-hidden", "true");

      btn.appendChild(left);
      btn.appendChild(arrow);

      btn.addEventListener("click", () => {
        setActiveNav(item.navId);
      });

      dom.quickActionsList.appendChild(btn);
    });
  }

  function updateFilterTabButtons() {
    const tabs = dom.statusFilterTabs.querySelectorAll(".segmented-tab");
    tabs.forEach((tab) => {
      const active = tab.dataset.status === state.statusFilter;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", active ? "true" : "false");
    });
  }

  function showToast(message) {
    const toast = document.createElement("div");
    toast.className = "toast";

    const icon = document.createElement("i");
    icon.className = "ri-information-line";
    icon.setAttribute("aria-hidden", "true");

    const text = document.createElement("span");
    text.textContent = message;

    toast.appendChild(icon);
    toast.appendChild(text);
    dom.toastRegion.appendChild(toast);

    setTimeout(() => {
      toast.remove();
    }, 3000);
  }

  /* --------------------------------------------------------------------------
     Event Listeners
     -------------------------------------------------------------------------- */

  function bindEvents() {
    // Brand home link
    dom.brandHomeLink.addEventListener("click", (e) => {
      e.preventDefault();
      setActiveNav("overview");
    });

    // Sidebar collapse toggle
    dom.collapseBtn.addEventListener("click", toggleSidebarCollapse);
    dom.collapseBtn.addEventListener("mouseenter", () => {
      showTooltip(dom.collapseBtn, dom.collapseBtn.dataset.tooltip);
    });
    dom.collapseBtn.addEventListener("mouseleave", hideTooltip);

    // Workspace switcher
    dom.workspaceSwitcherBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleWorkspaceDropdown();
    });
    dom.workspaceSwitcherBtn.addEventListener("mouseenter", () => {
      const ws = getActiveWorkspace();
      showTooltip(dom.workspaceSwitcherBtn, ws.name);
    });
    dom.workspaceSwitcherBtn.addEventListener("mouseleave", hideTooltip);

    // User profile dropdown
    dom.userProfileBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleUserDropdown();
    });
    dom.userProfileBtn.addEventListener("mouseenter", () => {
      showTooltip(dom.userProfileBtn, dom.userProfileBtn.dataset.tooltip);
    });
    dom.userProfileBtn.addEventListener("mouseleave", hideTooltip);

    dom.userMenuDropdown.querySelectorAll("[data-user-action]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const action = btn.dataset.userAction;
        toggleUserDropdown(false);
        if (action === "settings") {
          setActiveNav("settings");
        } else if (action === "audit") {
          setActiveNav("audit-logs");
        } else if (action === "signout") {
          showToast("Session locked for Elena Vance");
        }
      });
    });

    // Mobile drawer controls
    dom.mobileMenuBtn.addEventListener("click", openMobileDrawer);
    dom.mobileCloseBtn.addEventListener("click", closeMobileDrawer);
    dom.sidebarOverlay.addEventListener("click", closeMobileDrawer);

    // Flyout hover persistence
    dom.railFlyout.addEventListener("mouseenter", () => {
      if (flyoutCloseTimer) {
        clearTimeout(flyoutCloseTimer);
        flyoutCloseTimer = null;
      }
    });
    dom.railFlyout.addEventListener("mouseleave", scheduleCloseFlyout);

    // Table search & status filter
    dom.tableSearchInput.addEventListener("input", (e) => {
      state.searchQuery = e.target.value;
      const view = VIEW_CONTENT[state.activeNavId] || VIEW_CONTENT.overview;
      renderTableRows(view.rows);
    });

    dom.statusFilterTabs.querySelectorAll(".segmented-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        state.statusFilter = tab.dataset.status;
        updateFilterTabButtons();
        const view = VIEW_CONTENT[state.activeNavId] || VIEW_CONTENT.overview;
        renderTableRows(view.rows);
      });
    });

    dom.resetFiltersBtn.addEventListener("click", () => {
      state.searchQuery = "";
      state.statusFilter = "all";
      dom.tableSearchInput.value = "";
      updateFilterTabButtons();
      const view = VIEW_CONTENT[state.activeNavId] || VIEW_CONTENT.overview;
      renderTableRows(view.rows);
    });

    // Header actions
    dom.primaryActionBtn.addEventListener("click", () => {
      const ws = getActiveWorkspace();
      showToast(dom.primaryActionLabel.textContent + " queued for " + ws.name);
    });

    dom.secondaryActionBtn.addEventListener("click", () => {
      showToast(dom.secondaryActionLabel.textContent + " draft initialized");
    });

    // Outside click closes popovers & flyouts
    document.addEventListener("click", (e) => {
      if (!dom.workspaceSwitcher.contains(e.target)) {
        toggleWorkspaceDropdown(false);
      }
      if (!dom.userProfileWrapper.contains(e.target)) {
        toggleUserDropdown(false);
      }
      if (!dom.railFlyout.contains(e.target) && !dom.sidebarNav.contains(e.target)) {
        closeFlyout();
      }
    });

    // Keyboard accessibility (Escape & Ctrl/Cmd+B)
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        toggleWorkspaceDropdown(false);
        toggleUserDropdown(false);
        closeFlyout();
        closeMobileDrawer();
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "b") {
        if (isDesktopRailViewport()) {
          e.preventDefault();
          toggleSidebarCollapse();
        }
      }
    });

    // Responsive resize handling
    window.addEventListener("resize", () => {
      if (isDesktopRailViewport()) {
        closeMobileDrawer();
      }
      applyCollapseState();
    });
  }

  /* --------------------------------------------------------------------------
     Initialize
     -------------------------------------------------------------------------- */

  function init() {
    applyCollapseState();
    renderWorkspaces();
    renderNavigation();
    renderDashboard();
    bindEvents();
  }

  init();
})();
