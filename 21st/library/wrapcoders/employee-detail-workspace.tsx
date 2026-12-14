"use client";

import { useEffect, useId, useMemo, useState, type ReactNode } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  Banknote,
  BarChart3,
  Bell,
  Bookmark,
  BookMarked,
  BookOpen,
  Briefcase,
  Building2,
  Calendar,
  CalendarDays,
  Check,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  CreditCard,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileSignature,
  FileText,
  Folder,
  FolderOpen,
  GraduationCap,
  HardDrive,
  Hash,
  HelpCircle,
  Home,
  Laptop,
  Layers,
  LayoutGrid,
  List,
  LogOut,
  Mail,
  MapPin,
  Menu,
  MoreHorizontal,
  Pencil,
  Phone,
  Plus,
  Receipt,
  Search,
  Send,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  StickyNote,
  Trash2,
  User,
  UserCheck,
  UserSearch,
  Wallet,
  X,
} from "lucide-react";

/**
 * Merges Tailwind CSS class names cleanly.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Primary left-rail navigation route identifiers.
 */
export type NavRouteId =
  | "dashboard"
  | "calendar"
  | "tasks"
  | "recruitment"
  | "employee"
  | "attendance"
  | "organization"
  | "payroll-overview"
  | "reports"
  | "settings"
  | "docs"
  | "help";

/**
 * Employee detail workspace sub-tab identifiers.
 */
export type DetailTabId =
  | "personal"
  | "contract"
  | "payroll"
  | "time"
  | "assets"
  | "document"
  | "training"
  | "finance";

/**
 * Employee route display mode: single employee detail or full directory.
 */
export type ViewMode = "detail" | "directory";

/**
 * Right-rail quick-tool panel identifiers.
 */
export type RightToolId =
  | "quick-note"
  | "notes"
  | "files"
  | "folders"
  | "drive"
  | "wiki"
  | "bookmarks";

/**
 * Employee lifecycle status.
 */
export type EmployeeStatus = "Active" | "On Leave" | "Onboarding";

/**
 * Personal profile information fields for an employee.
 */
export interface PersonalProfile {
  fullName: string;
  gender: string;
  maritalStatus: string;
  religion: string;
  placeOfBirth: string;
  birthdate: string;
  bloodType: string;
  age: number;
}

/**
 * Residential and citizen identification address fields.
 */
export interface AddressProfile {
  residentialAddress: string;
  residentialNote: string;
  citizenIdAddress: string;
  citizenIdNote: string;
}

/**
 * Direct and secondary contact details.
 */
export interface ContactProfile {
  phoneNumber: string;
  email: string;
  otherContact: string;
}

/**
 * Core employment overview attributes.
 */
export interface EmploymentOverview {
  dateStarted: string;
  jobRole: string;
  jobLevel: string;
  employmentStatus: string;
  department: string;
}

/**
 * Employment contract terms and compensation snapshot.
 */
export interface ContractDetails {
  contractNumber: string;
  contractType: string;
  startDate: string;
  endDate: string;
  probationStatus: string;
  baseSalary: string;
  workLocation: string;
  noticePeriod: string;
  renewalTarget: string;
  milestones: Array<{
    id: string;
    title: string;
    date: string;
    status: "Completed" | "Upcoming";
  }>;
}

/**
 * Payroll earnings, deductions, banking, and payslip history.
 */
export interface PayrollRecord {
  payPeriod: string;
  payFrequency: string;
  grossPay: string;
  deductionsTotal: string;
  netPay: string;
  bankName: string;
  accountLastFour: string;
  fullAccountNumber: string;
  taxCode: string;
  earnings: Array<{ label: string; amount: string }>;
  deductions: Array<{ label: string; amount: string }>;
  history: Array<{
    id: string;
    period: string;
    paidOn: string;
    netAmount: string;
    status: "Paid" | "Scheduled";
  }>;
}

/**
 * Shift schedule, attendance logs, and leave balances.
 */
export interface TimeRecord {
  shiftPattern: string;
  weeklyHours: string;
  annualLeaveRemaining: number;
  sickLeaveRemaining: number;
  personalLeaveRemaining: number;
  logs: Array<{
    id: string;
    date: string;
    clockIn: string;
    clockOut: string;
    hours: string;
    status: "On Time" | "Remote" | "Late";
  }>;
  leaveRequests: Array<{
    id: string;
    type: string;
    dates: string;
    reason: string;
    status: "Approved" | "Pending";
  }>;
}

/**
 * Hardware or equipment assigned to an employee.
 */
export interface AssetItem {
  id: string;
  name: string;
  category: string;
  serialNumber: string;
  assignedDate: string;
  condition: string;
  status: "Assigned" | "Returned";
}

/**
 * HR document stored in an employee profile.
 */
export interface DocumentItem {
  id: string;
  title: string;
  category: "Identity" | "Contract" | "Payroll" | "Compliance";
  uploadedAt: string;
  fileSize: string;
  verified: boolean;
}

/**
 * Learning and compliance training course entry.
 */
export interface TrainingCourse {
  id: string;
  title: string;
  category: string;
  dueDate: string;
  progress: number;
  status: "Completed" | "In Progress";
}

/**
 * Expense reimbursement or corporate card claim.
 */
export interface ExpenseItem {
  id: string;
  title: string;
  category: string;
  submittedAt: string;
  amount: string;
  status: "Approved" | "Pending" | "Reimbursed";
}

/**
 * Complete employee record displayed across Directory and Detail views.
 */
export interface EmployeeRecord {
  id: string;
  employeeCode: string;
  status: EmployeeStatus;
  lastClockedIn: string;
  lastMessaged: string;
  avatarUrl?: string;
  personal: PersonalProfile;
  address: AddressProfile;
  contact: ContactProfile;
  employment: EmploymentOverview;
  tags: string[];
  contract: ContractDetails;
  payroll: PayrollRecord;
  time: TimeRecord;
  assets: AssetItem[];
  documents: DocumentItem[];
  training: TrainingCourse[];
  expenses: ExpenseItem[];
  corporateCardLimit: string;
  corporateCardUsed: string;
}

/**
 * Props for the EmployeeDetailWorkspace component.
 */
export interface EmployeeDetailWorkspaceProps {
  /** Brand wordmark displayed in the top bar. */
  brandName?: string;
  /** Short workspace badge shown at the top of the left rail. */
  workspaceCode?: string;
  /** Custom employee dataset. Defaults to 32 realistic employee records. */
  employees?: EmployeeRecord[];
  /** Initial selected employee ID. */
  defaultEmployeeId?: string;
  /** Initial active navigation route. */
  defaultNavRoute?: NavRouteId;
  /** Initial active employee detail sub-tab. */
  defaultDetailTab?: DetailTabId;
  /** Initial view mode for the employee route. */
  defaultViewMode?: ViewMode;
  /** Whether to show the right quick-tool utility rail. */
  showRightRail?: boolean;
  /** Optional extra Tailwind classes on the outer shell. */
  className?: string;
  /** Callback fired when the active navigation route changes. */
  onNavigateRoute?: (route: NavRouteId) => void;
  /** Callback fired when an employee is selected. */
  onSelectEmployee?: (employee: EmployeeRecord) => void;
  /** Callback fired when an employee record is updated inline. */
  onUpdateEmployee?: (employee: EmployeeRecord) => void;
  /** Callback fired when an email is sent from the composer. */
  onSendEmail?: (payload: {
    employeeId: string;
    to: string;
    subject: string;
    message: string;
  }) => void;
}

interface RosterSeed {
  id: string;
  code: string;
  name: string;
  gender: string;
  maritalStatus: string;
  religion: string;
  birthPlace: string;
  birthdate: string;
  bloodType: string;
  age: number;
  role: string;
  level: string;
  department: string;
  employmentStatus: string;
  dateStarted: string;
  status: EmployeeStatus;
  lastClockedIn: string;
  lastMessaged: string;
  phone: string;
  email: string;
  residentialAddress: string;
  citizenIdAddress: string;
  tags: string[];
  salary: string;
}

const ROSTER_SEEDS: RosterSeed[] = [
  {
    id: "emp-07",
    code: "#EMP07",
    name: "Panji Dwi",
    gender: "Male",
    maritalStatus: "Single",
    religion: "Muslim",
    birthPlace: "Bandung",
    birthdate: "06 March 1997",
    bloodType: "B",
    age: 27,
    role: "Project Manager",
    level: "Manager Level",
    department: "Operations",
    employmentStatus: "Fulltime",
    dateStarted: "2020-Current (4 Years)",
    status: "Active",
    lastClockedIn: "A few seconds ago",
    lastMessaged: "2 Days ago",
    phone: "+62-921-019-112",
    email: "dwipanji@gmail.com",
    residentialAddress: "4517 Washington Ave. Manchester, Kentucky 39495",
    citizenIdAddress: "2715 Ash Dr. San Jose, South Dakota 83475",
    tags: ["Leadership", "Agile Delivery"],
    salary: "$8,400 / mo",
  },
  {
    id: "emp-08",
    code: "#EMP08",
    name: "Maya Lin",
    gender: "Female",
    maritalStatus: "Married",
    religion: "Buddhist",
    birthPlace: "Seattle",
    birthdate: "14 August 1994",
    bloodType: "O",
    age: 30,
    role: "Senior Product Designer",
    level: "Senior Level",
    department: "Design",
    employmentStatus: "Fulltime",
    dateStarted: "2021-Current (3 Years)",
    status: "Active",
    lastClockedIn: "12 minutes ago",
    lastMessaged: "1 Day ago",
    phone: "+1-206-555-0148",
    email: "maya.lin@tiimi.io",
    residentialAddress: "1842 Pine St. Seattle, Washington 98101",
    citizenIdAddress: "904 Cedar Ln. Bellevue, Washington 98004",
    tags: ["Design Systems", "Mentorship"],
    salary: "$9,200 / mo",
  },
  {
    id: "emp-09",
    code: "#EMP09",
    name: "Daniel Okafor",
    gender: "Male",
    maritalStatus: "Married",
    religion: "Christian",
    birthPlace: "Austin",
    birthdate: "22 November 1991",
    bloodType: "A",
    age: 33,
    role: "Staff Platform Engineer",
    level: "Staff Level",
    department: "Engineering",
    employmentStatus: "Fulltime",
    dateStarted: "2019-Current (5 Years)",
    status: "Active",
    lastClockedIn: "4 minutes ago",
    lastMessaged: "3 Hours ago",
    phone: "+1-512-555-0193",
    email: "daniel.okafor@tiimi.io",
    residentialAddress: "730 Congress Ave. Austin, Texas 78701",
    citizenIdAddress: "412 Oak Ridge Rd. Round Rock, Texas 78664",
    tags: ["Infrastructure", "Security"],
    salary: "$11,500 / mo",
  },
  {
    id: "emp-10",
    code: "#EMP10",
    name: "Sofia Alvarez",
    gender: "Female",
    maritalStatus: "Single",
    religion: "Catholic",
    birthPlace: "Denver",
    birthdate: "03 May 1998",
    bloodType: "AB",
    age: 26,
    role: "People Operations Specialist",
    level: "Mid Level",
    department: "Human Resources",
    employmentStatus: "Fulltime",
    dateStarted: "2022-Current (2 Years)",
    status: "On Leave",
    lastClockedIn: "Yesterday at 05:15 PM",
    lastMessaged: "4 Days ago",
    phone: "+1-303-555-0174",
    email: "sofia.alvarez@tiimi.io",
    residentialAddress: "2410 Blake St. Denver, Colorado 80205",
    citizenIdAddress: "118 Maple Ave. Boulder, Colorado 80302",
    tags: ["Onboarding", "Compliance"],
    salary: "$6,400 / mo",
  },
  {
    id: "emp-11",
    code: "#EMP11",
    name: "Hannah Novak",
    gender: "Female",
    maritalStatus: "Single",
    religion: "Christian",
    birthPlace: "Chicago",
    birthdate: "19 January 1996",
    bloodType: "O",
    age: 28,
    role: "Finance Controller",
    level: "Manager Level",
    department: "Finance",
    employmentStatus: "Fulltime",
    dateStarted: "2021-Current (3 Years)",
    status: "Active",
    lastClockedIn: "28 minutes ago",
    lastMessaged: "Today",
    phone: "+1-312-555-0126",
    email: "hannah.novak@tiimi.io",
    residentialAddress: "520 W Fulton St. Chicago, Illinois 60661",
    citizenIdAddress: "880 Lakeview Dr. Evanston, Illinois 60201",
    tags: ["Payroll Audit", "Budgeting"],
    salary: "$9,600 / mo",
  },
  {
    id: "emp-12",
    code: "#EMP12",
    name: "Rafi Pratama",
    gender: "Male",
    maritalStatus: "Single",
    religion: "Muslim",
    birthPlace: "Jakarta",
    birthdate: "29 September 1999",
    bloodType: "B",
    age: 25,
    role: "Frontend Engineer",
    level: "Junior Level",
    department: "Engineering",
    employmentStatus: "Fulltime",
    dateStarted: "2024-Current (6 Months)",
    status: "Onboarding",
    lastClockedIn: "9 minutes ago",
    lastMessaged: "Yesterday",
    phone: "+62-812-555-0188",
    email: "rafi.pratama@tiimi.io",
    residentialAddress: "149 Elmhurst Rd. San Mateo, California 94401",
    citizenIdAddress: "612 Sunset Blvd. Daly City, California 94015",
    tags: ["React", "Accessibility"],
    salary: "$6,800 / mo",
  },
];

const EXTRA_NAMES = [
  "Clara Bennett",
  "Marcus Reid",
  "Nadia Farouk",
  "Lucas Meyer",
  "Priya Nair",
  "Owen Brooks",
  "Tessa Kim",
  "Victor Morales",
  "Amara Mensah",
  "Ethan Cole",
  "Sora Takahashi",
  "Liam Murphy",
  "Elena Popescu",
  "Noah Patel",
  "Grace Cho",
  "Julian Vance",
  "Aisha Bello",
  "Caleb Foster",
  "Zoe Lindqvist",
  "Tariq Hassan",
  "Iris Novak",
  "Devon Price",
  "Mina Park",
  "Samuel Ortiz",
  "Freya Holm",
  "Kiran Rao",
];

const EXTRA_ROLES = [
  ["Account Executive", "Mid Level", "Sales", "$7,400 / mo"],
  ["Backend Engineer", "Senior Level", "Engineering", "$9,800 / mo"],
  ["Data Analyst", "Mid Level", "Operations", "$7,100 / mo"],
  ["Recruiting Partner", "Mid Level", "Human Resources", "$6,700 / mo"],
  ["UX Researcher", "Senior Level", "Design", "$8,900 / mo"],
  ["Payroll Specialist", "Mid Level", "Finance", "$6,900 / mo"],
] as const;

function buildEmployeeFromSeed(seed: RosterSeed, index: number): EmployeeRecord {
  const numPart = seed.code.replace("#EMP", "");
  return {
    id: seed.id,
    employeeCode: seed.code,
    status: seed.status,
    lastClockedIn: seed.lastClockedIn,
    lastMessaged: seed.lastMessaged,
    personal: {
      fullName: seed.name,
      gender: seed.gender,
      maritalStatus: seed.maritalStatus,
      religion: seed.religion,
      placeOfBirth: seed.birthPlace,
      birthdate: seed.birthdate,
      bloodType: seed.bloodType,
      age: seed.age,
    },
    address: {
      residentialAddress: seed.residentialAddress,
      residentialNote: "",
      citizenIdAddress: seed.citizenIdAddress,
      citizenIdNote:
        index === 0
          ? "Main entrance likely from Ash Drive. Check for a driveway or garage access."
          : "Primary legal address verified during onboarding review.",
    },
    contact: {
      phoneNumber: seed.phone,
      email: seed.email,
      otherContact: "Not Provided",
    },
    employment: {
      dateStarted: seed.dateStarted,
      jobRole: seed.role,
      jobLevel: seed.level,
      employmentStatus: seed.employmentStatus,
      department: seed.department,
    },
    tags: [...seed.tags],
    contract: {
      contractNumber: `CTR-2024-${numPart}`,
      contractType: "Permanent Fulltime",
      startDate: "15 Jan 2020",
      endDate: "Open-Ended",
      probationStatus: "Completed",
      baseSalary: seed.salary,
      workLocation: "Hybrid - Core HQ",
      noticePeriod: "30 Days",
      renewalTarget: "Annual Compensation Review (Jan 2027)",
      milestones: [
        {
          id: `${seed.id}-m1`,
          title: "Initial Offer & NDA Signed",
          date: "10 Jan 2020",
          status: "Completed",
        },
        {
          id: `${seed.id}-m2`,
          title: "Probation Sign-off",
          date: "15 Apr 2020",
          status: "Completed",
        },
        {
          id: `${seed.id}-m3`,
          title: "Annual Equity & Role Review",
          date: "15 Jan 2027",
          status: "Upcoming",
        },
      ],
    },
    payroll: {
      payPeriod: "December 2026",
      payFrequency: "Monthly (25th)",
      grossPay: seed.salary.replace(" / mo", ""),
      deductionsTotal: "$1,420",
      netPay: "$6,980",
      bankName: "National Trust Bank",
      accountLastFour: "4821",
      fullAccountNumber: "0048-9920-4821",
      taxCode: "TX-STANDARD-02",
      earnings: [
        { label: "Base Salary", amount: seed.salary.replace(" / mo", "") },
        { label: "Remote Stipend", amount: "$250" },
        { label: "Wellness Allowance", amount: "$150" },
      ],
      deductions: [
        { label: "Income Tax Withholding", amount: "$1,120" },
        { label: "Health Plan Contribution", amount: "$180" },
        { label: "Retirement Match (4%)", amount: "$120" },
      ],
      history: [
        {
          id: `${seed.id}-p1`,
          period: "November 2026",
          paidOn: "25 Nov 2026",
          netAmount: "$6,980",
          status: "Paid",
        },
        {
          id: `${seed.id}-p2`,
          period: "October 2026",
          paidOn: "25 Oct 2026",
          netAmount: "$6,980",
          status: "Paid",
        },
        {
          id: `${seed.id}-p3`,
          period: "December 2026",
          paidOn: "25 Dec 2026",
          netAmount: "$6,980",
          status: "Scheduled",
        },
      ],
    },
    time: {
      shiftPattern: "Mon - Fri, 09:00 AM - 05:30 PM",
      weeklyHours: "40h / week",
      annualLeaveRemaining: 14,
      sickLeaveRemaining: 6,
      personalLeaveRemaining: 3,
      logs: [
        {
          id: `${seed.id}-t1`,
          date: "07 Dec 2026",
          clockIn: "08:56 AM",
          clockOut: "Active",
          hours: "4h 12m",
          status: "On Time",
        },
        {
          id: `${seed.id}-t2`,
          date: "06 Dec 2026",
          clockIn: "09:02 AM",
          clockOut: "05:34 PM",
          hours: "8h 32m",
          status: "Remote",
        },
        {
          id: `${seed.id}-t3`,
          date: "05 Dec 2026",
          clockIn: "08:51 AM",
          clockOut: "05:28 PM",
          hours: "8h 37m",
          status: "On Time",
        },
      ],
      leaveRequests: [
        {
          id: `${seed.id}-lr1`,
          type: "Annual Leave",
          dates: "22 Dec - 24 Dec 2026",
          reason: "Family travel",
          status: "Approved",
        },
      ],
    },
    assets: [
      {
        id: `${seed.id}-a1`,
        name: "14-inch Developer Laptop",
        category: "Workstation",
        serialNumber: `SN-LAP-${numPart}01`,
        assignedDate: "20 Jan 2024",
        condition: "Excellent",
        status: "Assigned",
      },
      {
        id: `${seed.id}-a2`,
        name: "27-inch Studio Monitor",
        category: "Display",
        serialNumber: `SN-MON-${numPart}02`,
        assignedDate: "20 Jan 2024",
        condition: "Good",
        status: "Assigned",
      },
      {
        id: `${seed.id}-a3`,
        name: "Office Access Keycard",
        category: "Security",
        serialNumber: `KEY-${numPart}03`,
        assignedDate: "15 Jan 2020",
        condition: "Active",
        status: "Assigned",
      },
    ],
    documents: [
      {
        id: `${seed.id}-d1`,
        title: "Signed Employment Agreement",
        category: "Contract",
        uploadedAt: "15 Jan 2020",
        fileSize: "1.4 MB",
        verified: true,
      },
      {
        id: `${seed.id}-d2`,
        title: "Government National ID",
        category: "Identity",
        uploadedAt: "14 Jan 2020",
        fileSize: "840 KB",
        verified: true,
      },
      {
        id: `${seed.id}-d3`,
        title: "Tax Withholding Form",
        category: "Payroll",
        uploadedAt: "02 Feb 2024",
        fileSize: "520 KB",
        verified: true,
      },
      {
        id: `${seed.id}-d4`,
        title: "Direct Deposit Authorization",
        category: "Payroll",
        uploadedAt: "02 Feb 2024",
        fileSize: "410 KB",
        verified: true,
      },
      {
        id: `${seed.id}-d5`,
        title: "Information Security Policy Receipt",
        category: "Compliance",
        uploadedAt: "12 Mar 2025",
        fileSize: "390 KB",
        verified: true,
      },
      {
        id: `${seed.id}-d6`,
        title: "2025 Annual Performance Review",
        category: "Contract",
        uploadedAt: "18 Dec 2025",
        fileSize: "960 KB",
        verified: true,
      },
      {
        id: `${seed.id}-d7`,
        title: "Benefits Enrollment Confirmation",
        category: "Compliance",
        uploadedAt: "09 Jan 2026",
        fileSize: "620 KB",
        verified: true,
      },
      {
        id: `${seed.id}-d8`,
        title: "Emergency Contact Verification",
        category: "Identity",
        uploadedAt: "03 Jun 2026",
        fileSize: "310 KB",
        verified: false,
      },
    ],
    training: [
      {
        id: `${seed.id}-tr1`,
        title: "Workplace Security & Data Privacy 2026",
        category: "Compliance",
        dueDate: "30 Dec 2026",
        progress: 100,
        status: "Completed",
      },
      {
        id: `${seed.id}-tr2`,
        title: "Inclusive Leadership & Feedback",
        category: "Management",
        dueDate: "15 Jan 2027",
        progress: 65,
        status: "In Progress",
      },
      {
        id: `${seed.id}-tr3`,
        title: "Cross-Team Project Planning",
        category: "Operations",
        dueDate: "28 Feb 2027",
        progress: 40,
        status: "In Progress",
      },
    ],
    expenses: [
      {
        id: `${seed.id}-ex1`,
        title: "Team Offsite Lunch",
        category: "Meals",
        submittedAt: "02 Dec 2026",
        amount: "$145.00",
        status: "Approved",
      },
      {
        id: `${seed.id}-ex2`,
        title: "Ergonomic Keyboard",
        category: "Home Office",
        submittedAt: "18 Nov 2026",
        amount: "$189.00",
        status: "Reimbursed",
      },
    ],
    corporateCardLimit: "$2,500",
    corporateCardUsed: "$334",
  };
}

function createDefaultEmployees(): EmployeeRecord[] {
  const fullSeeds: RosterSeed[] = [...ROSTER_SEEDS];
  EXTRA_NAMES.forEach((name, idx) => {
    const codeNumber = idx + 13;
    const roleTuple = EXTRA_ROLES[idx % EXTRA_ROLES.length];
    const slug = name.toLowerCase().replace(/\s+/g, ".");
    const statuses: EmployeeStatus[] = ["Active", "Active", "Active", "On Leave", "Onboarding"];
    fullSeeds.push({
      id: `emp-${codeNumber}`,
      code: `#EMP${codeNumber}`,
      name,
      gender: idx % 2 === 0 ? "Female" : "Male",
      maritalStatus: idx % 3 === 0 ? "Married" : "Single",
      religion: "Prefer not to say",
      birthPlace: "Portland",
      birthdate: `1${idx % 9} April 199${2 + (idx % 7)}`,
      bloodType: ["A", "B", "O", "AB"][idx % 4],
      age: 25 + (idx % 12),
      role: roleTuple[0],
      level: roleTuple[1],
      department: roleTuple[2],
      employmentStatus: "Fulltime",
      dateStarted: `${2020 + (idx % 5)}-Current (${6 - (idx % 5)} Years)`,
      status: statuses[idx % statuses.length],
      lastClockedIn: `${(idx % 45) + 2} minutes ago`,
      lastMessaged: `${(idx % 5) + 1} Days ago`,
      phone: `+1-503-555-01${String(10 + idx).padStart(2, "0")}`,
      email: `${slug}@tiimi.io`,
      residentialAddress: `${120 + idx * 14} Oak St. Portland, Oregon 9720${idx % 9}`,
      citizenIdAddress: `${340 + idx * 8} River Rd. Eugene, Oregon 9740${idx % 9}`,
      tags: [roleTuple[2], "Fulltime"],
      salary: roleTuple[3],
    });
  });
  return fullSeeds.map((seed, index) => buildEmployeeFromSeed(seed, index));
}

const LEFT_MAIN_NAV: Array<{
  id: NavRouteId;
  label: string;
  breadcrumbParent: string;
  icon: typeof Home;
}> = [
  { id: "dashboard", label: "Dashboard", breadcrumbParent: "Workspace", icon: Home },
  { id: "calendar", label: "Schedule", breadcrumbParent: "Operations", icon: Calendar },
  { id: "tasks", label: "Tasks & Onboarding", breadcrumbParent: "Operations", icon: CheckSquare },
  { id: "recruitment", label: "Recruitment", breadcrumbParent: "Hiring", icon: UserSearch },
  { id: "employee", label: "Employee", breadcrumbParent: "Employee", icon: UserCheck },
  { id: "attendance", label: "Time & Attendance", breadcrumbParent: "Operations", icon: Clock },
  { id: "organization", label: "Organization", breadcrumbParent: "Company", icon: Building2 },
  { id: "payroll-overview", label: "Payroll Run", breadcrumbParent: "Finance", icon: Wallet },
  { id: "reports", label: "Reports", breadcrumbParent: "Analytics", icon: BarChart3 },
];

const LEFT_FOOTER_NAV: Array<{
  id: NavRouteId;
  label: string;
  breadcrumbParent: string;
  icon: typeof Settings;
}> = [
  { id: "settings", label: "Settings", breadcrumbParent: "Preferences", icon: Settings },
  { id: "docs", label: "HR Handbook", breadcrumbParent: "Resources", icon: BookOpen },
  { id: "help", label: "Help & Shortcuts", breadcrumbParent: "Support", icon: HelpCircle },
];

const DETAIL_TABS: Array<{
  id: DetailTabId;
  label: string;
  icon: typeof User;
}> = [
  { id: "personal", label: "Personal Information", icon: User },
  { id: "contract", label: "Contract", icon: FileSignature },
  { id: "payroll", label: "Payroll", icon: Banknote },
  { id: "time", label: "Time Management", icon: Clock },
  { id: "assets", label: "Assets", icon: Laptop },
  { id: "document", label: "Document", icon: FolderOpen },
  { id: "training", label: "Training", icon: GraduationCap },
  { id: "finance", label: "Finance", icon: Receipt },
];

const RIGHT_TOOLS: Array<{
  id: RightToolId;
  label: string;
  icon: typeof Plus;
}> = [
  { id: "quick-note", label: "Quick Note", icon: Plus },
  { id: "notes", label: "Notes", icon: StickyNote },
  { id: "files", label: "Files", icon: FileText },
  { id: "folders", label: "Folders", icon: Folder },
  { id: "drive", label: "Cloud Drive", icon: HardDrive },
  { id: "wiki", label: "Wiki", icon: BookMarked },
  { id: "bookmarks", label: "Bookmarks", icon: Bookmark },
];

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function StatusBadge({
  label,
  tone = "primary",
}: {
  label: string;
  tone?: "primary" | "secondary" | "destructive";
}) {
  const toneClasses = {
    primary: "border-primary/25 bg-primary/15 text-primary",
    secondary: "border-border bg-secondary text-secondary-foreground",
    destructive: "border-destructive/25 bg-destructive/15 text-destructive",
  }[tone];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-medium leading-normal",
        toneClasses
      )}
    >
      <span
        className={cn(
          "h-2 w-2 rounded-full",
          tone === "primary"
            ? "bg-primary"
            : tone === "destructive"
            ? "bg-destructive"
            : "bg-muted-foreground"
        )}
        aria-hidden="true"
      />
      <span>{label}</span>
    </span>
  );
}

function getStatusTone(status: string): "primary" | "secondary" | "destructive" {
  if (
    status === "Active" ||
    status === "Completed" ||
    status === "Approved" ||
    status === "Paid" ||
    status === "Reimbursed" ||
    status === "Assigned" ||
    status === "On Time"
  ) {
    return "primary";
  }
  if (status === "On Leave" || status === "Late" || status === "Returned") {
    return "destructive";
  }
  return "secondary";
}

function InfoField({
  label,
  value,
  className,
}: {
  label: string;
  value: string | number;
  className?: string;
}) {
  return (
    <div className={cn("min-w-0 py-2", className)}>
      <p className="text-sm font-normal leading-normal text-muted-foreground">
        {label}
      </p>
      <p className="mt-0.5 break-words text-sm font-semibold leading-normal text-foreground">
        {value}
      </p>
    </div>
  );
}

function SectionCard({
  icon: Icon,
  title,
  action,
  children,
  className,
}: {
  icon: typeof User;
  title: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "rounded-2xl border border-border bg-card p-4 text-card-foreground sm:p-6",
        className
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground">
            <Icon className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          </span>
          <h3 className="truncate text-base font-semibold leading-normal text-foreground">
            {title}
          </h3>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function ModalDialog({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-foreground/30 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.16 }}
            className="relative z-10 w-full max-w-lg rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-xl sm:p-6"
          >
            <div className="flex items-center justify-between gap-3 border-b border-border pb-3">
              <h3 className="text-lg font-semibold leading-normal text-foreground">
                {title}
              </h3>
              <button
                type="button"
                onClick={onClose}
                aria-label={`Close ${title}`}
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </button>
            </div>
            <div className="mt-4">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

/**
 * Full-route HR Employee Detail Workspace modeled on an enterprise people operations shell.
 * Includes working left-rail routes, Employee Directory <-> Detail toggle, 8 detail sub-tabs,
 * inline record editing, right quick-tool slide-over panel, and email/map/document modals.
 */
export function EmployeeDetailWorkspace({
  brandName = "tiimi",
  workspaceCode = "FIK",
  employees: initialEmployeesProp,
  defaultEmployeeId = "emp-07",
  defaultNavRoute = "employee",
  defaultDetailTab = "personal",
  defaultViewMode = "detail",
  showRightRail = true,
  className,
  onNavigateRoute,
  onSelectEmployee,
  onUpdateEmployee,
  onSendEmail,
}: EmployeeDetailWorkspaceProps) {
  const layoutGroupId = useId();
  const [employeeList, setEmployeeList] = useState<EmployeeRecord[]>(() =>
    initialEmployeesProp && initialEmployeesProp.length > 0
      ? initialEmployeesProp
      : createDefaultEmployees()
  );

  const [activeNavRoute, setActiveNavRoute] = useState<NavRouteId>(defaultNavRoute);
  const [activeDetailTab, setActiveDetailTab] = useState<DetailTabId>(defaultDetailTab);
  const [viewMode, setViewMode] = useState<ViewMode>(defaultViewMode);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>(() => {
    const initial =
      initialEmployeesProp && initialEmployeesProp.length > 0
        ? initialEmployeesProp
        : createDefaultEmployees();
    return initial.some((emp) => emp.id === defaultEmployeeId)
      ? defaultEmployeeId
      : initial[0]?.id ?? "emp-07";
  });

  // Shell UI states
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [rightRailExpanded, setRightRailExpanded] = useState(showRightRail);
  const [activeRightTool, setActiveRightTool] = useState<RightToolId | null>(null);
  const [quickCreateOpen, setQuickCreateOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [globalSearchQuery, setGlobalSearchQuery] = useState("");
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [moreActionsOpen, setMoreActionsOpen] = useState(false);
  const [actionToast, setActionToast] = useState<string | null>(null);

  // Notifications
  const [notifications, setNotifications] = useState([
    {
      id: "notif-1",
      title: "Panji Dwi clocked in on time",
      time: "Just now",
      unread: true,
    },
    {
      id: "notif-2",
      title: "Leave request approved for Sofia Alvarez",
      time: "42 mins ago",
      unread: true,
    },
    {
      id: "notif-3",
      title: "December payroll run ready for audit",
      time: "3 hours ago",
      unread: false,
    },
  ]);

  // Directory filters
  const [directorySearch, setDirectorySearch] = useState("");
  const [directoryDept, setDirectoryDept] = useState("All");
  const [directoryLayout, setDirectoryLayout] = useState<"grid" | "list">("grid");

  // Inline editors on Personal Information tab
  const [editingPersonal, setEditingPersonal] = useState(false);
  const [personalDraft, setPersonalDraft] = useState<PersonalProfile | null>(null);
  const [editingAddress, setEditingAddress] = useState(false);
  const [addressDraft, setAddressDraft] = useState<AddressProfile | null>(null);
  const [addingResNote, setAddingResNote] = useState(false);
  const [resNoteInput, setResNoteInput] = useState("");
  const [editingCitizenNote, setEditingCitizenNote] = useState(false);
  const [citizenNoteInput, setCitizenNoteInput] = useState("");
  const [editingContact, setEditingContact] = useState(false);
  const [contactDraft, setContactDraft] = useState<ContactProfile | null>(null);
  const [tagInput, setTagInput] = useState("");

  // Sub-tab interactive states
  const [revealBankAccount, setRevealBankAccount] = useState(false);
  const [leaveFormOpen, setLeaveFormOpen] = useState(false);
  const [leaveTypeInput, setLeaveTypeInput] = useState("Annual Leave");
  const [leaveDatesInput, setLeaveDatesInput] = useState("");
  const [leaveReasonInput, setLeaveReasonInput] = useState("");

  const [assetFormOpen, setAssetFormOpen] = useState(false);
  const [assetNameInput, setAssetNameInput] = useState("");
  const [assetCategoryInput, setAssetCategoryInput] = useState("Workstation");
  const [assetSerialInput, setAssetSerialInput] = useState("");

  const [docSearchQuery, setDocSearchQuery] = useState("");
  const [docCategoryFilter, setDocCategoryFilter] = useState("All");
  const [docFormOpen, setDocFormOpen] = useState(false);
  const [docTitleInput, setDocTitleInput] = useState("");
  const [docCategoryInput, setDocCategoryInput] =
    useState<DocumentItem["category"]>("Compliance");
  const [previewDoc, setPreviewDoc] = useState<DocumentItem | null>(null);

  const [expenseFormOpen, setExpenseFormOpen] = useState(false);
  const [expenseTitleInput, setExpenseTitleInput] = useState("");
  const [expenseCategoryInput, setExpenseCategoryInput] = useState("Travel");
  const [expenseAmountInput, setExpenseAmountInput] = useState("");

  // Modals
  const [emailModalOpen, setEmailModalOpen] = useState(false);
  const [emailSubject, setEmailSubject] = useState("");
  const [emailBody, setEmailBody] = useState("");
  const [mapPreview, setMapPreview] = useState<{
    label: string;
    address: string;
  } | null>(null);

  // Other route interactive states
  const [calendarCategory, setCalendarCategory] = useState("All");
  const [tasks, setTasks] = useState([
    {
      id: "task-1",
      title: "Verify Panji Dwi emergency contact document",
      owner: "HR Ops",
      due: "Today",
      done: false,
    },
    {
      id: "task-2",
      title: "Send onboarding kit to Rafi Pratama",
      owner: "IT Support",
      due: "Tomorrow",
      done: false,
    },
    {
      id: "task-3",
      title: "Approve Q4 training completion certificates",
      owner: "People Team",
      due: "12 Dec",
      done: true,
    },
  ]);
  const [taskFilter, setTaskFilter] = useState<"All" | "Open" | "Completed">("All");
  const [newTaskInput, setNewTaskInput] = useState("");

  const [workspacePrefs, setWorkspacePrefs] = useState({
    autoSaveDrafts: true,
    emailAlerts: true,
    compactTables: false,
    maskSensitiveIds: true,
  });

  // Right-rail interactive tool data
  const [quickNotes, setQuickNotes] = useState([
    {
      id: "qn-1",
      text: "Schedule Q1 project review with Panji Dwi next Tuesday.",
      updatedAt: "10 mins ago",
    },
    {
      id: "qn-2",
      text: "Check Manchester office parking badge renewal.",
      updatedAt: "Yesterday",
    },
  ]);
  const [quickNoteDraft, setQuickNoteDraft] = useState("");
  const [rightToolSearch, setRightToolSearch] = useState("");
  const [bookmarksList, setBookmarksList] = useState([
    { id: "bm-1", title: "Panji Dwi (#EMP07)", route: "employee" as NavRouteId, pinned: true },
    { id: "bm-2", title: "December Payroll Cycle", route: "payroll-overview" as NavRouteId, pinned: true },
    { id: "bm-3", title: "Q4 Hiring Pipeline", route: "recruitment" as NavRouteId, pinned: false },
  ]);

  const currentIndex = useMemo(() => {
    const idx = employeeList.findIndex((emp) => emp.id === selectedEmployeeId);
    return idx >= 0 ? idx : 0;
  }, [employeeList, selectedEmployeeId]);

  const activeEmployee = employeeList[currentIndex] ?? employeeList[0];

  const unreadCount = useMemo(
    () => notifications.filter((item) => item.unread).length,
    [notifications]
  );

  const showFeedback = (message: string) => {
    setActionToast(message);
  };

  useEffect(() => {
    if (!actionToast) return;
    const timer = window.setTimeout(() => setActionToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [actionToast]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
        setQuickCreateOpen(false);
        setSearchOpen(false);
        setNotificationsOpen(false);
        setProfileMenuOpen(false);
        setMoreActionsOpen(false);
        setEmailModalOpen(false);
        setMapPreview(null);
        setPreviewDoc(null);
        setActiveRightTool(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const resetInlineEditors = () => {
    setEditingPersonal(false);
    setEditingAddress(false);
    setAddingResNote(false);
    setEditingCitizenNote(false);
    setEditingContact(false);
    setLeaveFormOpen(false);
    setAssetFormOpen(false);
    setDocFormOpen(false);
    setExpenseFormOpen(false);
  };

  const handleNavigate = (route: NavRouteId) => {
    setActiveNavRoute(route);
    setMobileMenuOpen(false);
    setQuickCreateOpen(false);
    setNotificationsOpen(false);
    setProfileMenuOpen(false);
    onNavigateRoute?.(route);
  };

  const selectEmployee = (emp: EmployeeRecord, targetTab?: DetailTabId) => {
    setSelectedEmployeeId(emp.id);
    setActiveNavRoute("employee");
    setViewMode("detail");
    if (targetTab) {
      setActiveDetailTab(targetTab);
    }
    resetInlineEditors();
    onSelectEmployee?.(emp);
  };

  const cycleEmployee = (direction: -1 | 1) => {
    if (employeeList.length === 0) return;
    const nextIdx =
      (currentIndex + direction + employeeList.length) % employeeList.length;
    selectEmployee(employeeList[nextIdx]);
  };

  const commitEmployeeUpdate = (
    updater: (emp: EmployeeRecord) => EmployeeRecord,
    feedbackMessage?: string
  ) => {
    if (!activeEmployee) return;
    const updated = updater(activeEmployee);
    setEmployeeList((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item))
    );
    onUpdateEmployee?.(updated);
    if (feedbackMessage) {
      showFeedback(feedbackMessage);
    }
  };

  // Breadcrumb label calculation
  const breadcrumb = useMemo(() => {
    const allNav = [...LEFT_MAIN_NAV, ...LEFT_FOOTER_NAV];
    const currentNav = allNav.find((item) => item.id === activeNavRoute);
    if (activeNavRoute === "employee") {
      return viewMode === "detail"
        ? { parent: "Employee", child: "Employee Detail" }
        : { parent: "Employee", child: "Directory" };
    }
    return {
      parent: currentNav?.breadcrumbParent ?? "Workspace",
      child: currentNav?.label ?? "Overview",
    };
  }, [activeNavRoute, viewMode]);

  const globalSearchMatches = useMemo(() => {
    const query = globalSearchQuery.trim().toLowerCase();
    if (!query) return employeeList.slice(0, 5);
    return employeeList
      .filter(
        (emp) =>
          emp.personal.fullName.toLowerCase().includes(query) ||
          emp.employeeCode.toLowerCase().includes(query) ||
          emp.employment.jobRole.toLowerCase().includes(query) ||
          emp.employment.department.toLowerCase().includes(query)
      )
      .slice(0, 6);
  }, [employeeList, globalSearchQuery]);

  const filteredDirectory = useMemo(() => {
    const query = directorySearch.trim().toLowerCase();
    return employeeList.filter((emp) => {
      if (directoryDept !== "All" && emp.employment.department !== directoryDept) {
        return false;
      }
      if (!query) return true;
      return (
        emp.personal.fullName.toLowerCase().includes(query) ||
        emp.employeeCode.toLowerCase().includes(query) ||
        emp.employment.jobRole.toLowerCase().includes(query) ||
        emp.contact.email.toLowerCase().includes(query)
      );
    });
  }, [employeeList, directorySearch, directoryDept]);

  const departments = useMemo(() => {
    const set = new Set(employeeList.map((emp) => emp.employment.department));
    return ["All", ...Array.from(set)];
  }, [employeeList]);

  const handleAddTag = () => {
    const clean = tagInput.trim();
    if (!clean || !activeEmployee) return;
    if (activeEmployee.tags.some((t) => t.toLowerCase() === clean.toLowerCase())) {
      setTagInput("");
      return;
    }
    commitEmployeeUpdate(
      (emp) => ({ ...emp, tags: [...emp.tags, clean] }),
      `Added tag "${clean}"`
    );
    setTagInput("");
  };

  const handleSendEmailSubmit = () => {
    if (!activeEmployee || !emailSubject.trim() || !emailBody.trim()) return;
    onSendEmail?.({
      employeeId: activeEmployee.id,
      to: activeEmployee.contact.email,
      subject: emailSubject.trim(),
      message: emailBody.trim(),
    });
    commitEmployeeUpdate((emp) => ({
      ...emp,
      lastMessaged: "Just now",
    }));
    setEmailModalOpen(false);
    setEmailSubject("");
    setEmailBody("");
    showFeedback(`Email sent to ${activeEmployee.personal.fullName}`);
  };

  const renderNavButtons = (
    items: typeof LEFT_MAIN_NAV,
    compact = false
  ) =>
    items.map((item) => {
      const Icon = item.icon;
      const isActive = activeNavRoute === item.id;
      return (
        <button
          key={item.id}
          type="button"
          onClick={() => handleNavigate(item.id)}
          aria-label={item.label}
          aria-current={isActive ? "page" : undefined}
          title={item.label}
          className={cn(
            "relative flex min-h-11 items-center rounded-xl transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
            compact ? "w-11 justify-center" : "w-full gap-3 px-3",
            isActive
              ? "text-primary font-semibold"
              : "text-muted-foreground hover:bg-muted hover:text-foreground"
          )}
        >
          {isActive && (
            <motion.span
              layoutId={`${layoutGroupId}-${compact ? "rail" : "drawer"}-active`}
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
              className="absolute inset-0 rounded-xl bg-primary/15"
            />
          )}
          <Icon className="relative z-10 h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
          {!compact && (
            <span className="relative z-10 truncate text-sm leading-normal">
              {item.label}
            </span>
          )}
        </button>
      );
    });

  const renderEmployeeDetailContent = () => {
    if (!activeEmployee) return null;

    if (activeDetailTab === "personal") {
      return (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Left Column */}
          <div className="flex flex-col gap-4 lg:col-span-7">
            {/* Personal Information Card */}
            <SectionCard
              icon={User}
              title="Personal Information"
              action={
                !editingPersonal ? (
                  <button
                    type="button"
                    onClick={() => {
                      setPersonalDraft({ ...activeEmployee.personal });
                      setEditingPersonal(true);
                    }}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-background px-4 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Pencil className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingPersonal(false)}
                      className="inline-flex min-h-11 items-center rounded-full border border-border bg-background px-4 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (personalDraft) {
                          commitEmployeeUpdate(
                            (emp) => ({ ...emp, personal: personalDraft }),
                            "Personal information saved"
                          );
                        }
                        setEditingPersonal(false);
                      }}
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-semibold leading-normal text-primary-foreground transition-opacity hover:opacity-90 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <Check className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                      <span>Save</span>
                    </button>
                  </div>
                )
              }
            >
              {editingPersonal && personalDraft ? (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {(
                    [
                      ["Full Name", "fullName", "text"],
                      ["Gender", "gender", "text"],
                      ["Marital Status", "maritalStatus", "text"],
                      ["Religion", "religion", "text"],
                      ["Place of Birth", "placeOfBirth", "text"],
                      ["Birthdate", "birthdate", "text"],
                      ["Blood Type", "bloodType", "text"],
                      ["Age", "age", "number"],
                    ] as const
                  ).map(([label, key, type]) => (
                    <label key={key} className="flex flex-col gap-1">
                      <span className="text-sm font-medium leading-normal text-muted-foreground">
                        {label}
                      </span>
                      <input
                        type={type}
                        value={personalDraft[key]}
                        onChange={(e) => {
                          const val =
                            key === "age"
                              ? Math.max(16, Number.parseInt(e.target.value || "0", 10) || 16)
                              : e.target.value;
                          setPersonalDraft((prev) =>
                            prev ? { ...prev, [key]: val } : prev
                          );
                        }}
                        className="min-h-11 rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      />
                    </label>
                  ))}
                </div>
              ) : (
                <div className="divide-y divide-border">
                  <div className="grid grid-cols-1 gap-x-6 sm:grid-cols-2">
                    <InfoField label="Full Name" value={activeEmployee.personal.fullName} />
                    <InfoField label="Gender" value={activeEmployee.personal.gender} />
                  </div>
                  <div className="grid grid-cols-1 gap-x-6 sm:grid-cols-2">
                    <InfoField
                      label="Marital Status"
                      value={activeEmployee.personal.maritalStatus}
                    />
                    <InfoField label="Religion" value={activeEmployee.personal.religion} />
                  </div>
                  <div className="grid grid-cols-1 gap-x-6 sm:grid-cols-2">
                    <InfoField
                      label="Place of Birth"
                      value={activeEmployee.personal.placeOfBirth}
                    />
                    <InfoField label="Birthdate" value={activeEmployee.personal.birthdate} />
                  </div>
                  <div className="grid grid-cols-1 gap-x-6 sm:grid-cols-2">
                    <InfoField label="Blood Type" value={activeEmployee.personal.bloodType} />
                    <InfoField label="Age" value={activeEmployee.personal.age} />
                  </div>
                </div>
              )}
            </SectionCard>

            {/* Address Information Card */}
            <SectionCard
              icon={MapPin}
              title="Address Information"
              action={
                !editingAddress ? (
                  <button
                    type="button"
                    onClick={() => {
                      setAddressDraft({ ...activeEmployee.address });
                      setEditingAddress(true);
                    }}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-background px-4 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Pencil className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingAddress(false)}
                      className="inline-flex min-h-11 items-center rounded-full border border-border bg-background px-4 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (addressDraft) {
                          commitEmployeeUpdate(
                            (emp) => ({ ...emp, address: addressDraft }),
                            "Address details saved"
                          );
                        }
                        setEditingAddress(false);
                      }}
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-semibold leading-normal text-primary-foreground transition-opacity hover:opacity-90 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <Check className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                      <span>Save</span>
                    </button>
                  </div>
                )
              }
            >
              {editingAddress && addressDraft ? (
                <div className="flex flex-col gap-4">
                  <label className="flex flex-col gap-1">
                    <span className="text-sm font-medium leading-normal text-muted-foreground">
                      Residential Address
                    </span>
                    <input
                      type="text"
                      value={addressDraft.residentialAddress}
                      onChange={(e) =>
                        setAddressDraft((prev) =>
                          prev ? { ...prev, residentialAddress: e.target.value } : prev
                        )
                      }
                      className="min-h-11 rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-sm font-medium leading-normal text-muted-foreground">
                      Citizen ID Address
                    </span>
                    <input
                      type="text"
                      value={addressDraft.citizenIdAddress}
                      onChange={(e) =>
                        setAddressDraft((prev) =>
                          prev ? { ...prev, citizenIdAddress: e.target.value } : prev
                        )
                      }
                      className="min-h-11 rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                  </label>
                </div>
              ) : (
                <div className="flex flex-col divide-y divide-border">
                  {/* Residential Address */}
                  <div className="pb-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm leading-normal text-muted-foreground">
                          Residential Address
                        </p>
                        <p className="mt-1 break-words text-sm font-semibold leading-normal text-foreground">
                          {activeEmployee.address.residentialAddress}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setMapPreview({
                            label: "Residential Address",
                            address: activeEmployee.address.residentialAddress,
                          })
                        }
                        className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-full px-3 text-sm font-medium leading-normal text-primary underline underline-offset-4 transition-colors hover:bg-primary/10 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <span>View on Map</span>
                        <ChevronRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                      </button>
                    </div>

                    <div className="mt-3">
                      <p className="text-sm leading-normal text-muted-foreground">Notes</p>
                      {addingResNote ? (
                        <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                          <input
                            type="text"
                            value={resNoteInput}
                            onChange={(e) => setResNoteInput(e.target.value)}
                            placeholder="Add delivery or access note..."
                            aria-label="Residential address note"
                            className="min-h-11 flex-1 rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          />
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                commitEmployeeUpdate(
                                  (emp) => ({
                                    ...emp,
                                    address: {
                                      ...emp.address,
                                      residentialNote: resNoteInput.trim(),
                                    },
                                  }),
                                  "Residential note updated"
                                );
                                setAddingResNote(false);
                              }}
                              className="inline-flex min-h-11 items-center rounded-full bg-primary px-4 text-sm font-semibold leading-normal text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={() => setAddingResNote(false)}
                              className="inline-flex min-h-11 items-center rounded-full border border-border bg-background px-4 text-sm font-medium leading-normal text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : activeEmployee.address.residentialNote ? (
                        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-muted/60 p-3">
                          <p className="text-sm leading-normal text-foreground">
                            {activeEmployee.address.residentialNote}
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              setResNoteInput(activeEmployee.address.residentialNote);
                              setAddingResNote(true);
                            }}
                            className="inline-flex min-h-11 items-center rounded-full px-3 text-sm font-medium leading-normal text-primary hover:bg-primary/10 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            Edit Note
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setResNoteInput("");
                            setAddingResNote(true);
                          }}
                          className="mt-1 inline-flex min-h-11 items-center rounded-xl px-2 text-sm font-medium leading-normal text-primary underline underline-offset-4 transition-colors hover:bg-primary/10 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          Add Note
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Citizen ID Address */}
                  <div className="pt-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm leading-normal text-muted-foreground">
                          Citizen ID Address
                        </p>
                        <p className="mt-1 break-words text-sm font-semibold leading-normal text-foreground">
                          {activeEmployee.address.citizenIdAddress}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setMapPreview({
                            label: "Citizen ID Address",
                            address: activeEmployee.address.citizenIdAddress,
                          })
                        }
                        className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-full px-3 text-sm font-medium leading-normal text-primary underline underline-offset-4 transition-colors hover:bg-primary/10 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <span>View on Map</span>
                        <ChevronRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                      </button>
                    </div>

                    <div className="mt-3">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm leading-normal text-muted-foreground">Notes</p>
                        {!editingCitizenNote && (
                          <button
                            type="button"
                            onClick={() => {
                              setCitizenNoteInput(activeEmployee.address.citizenIdNote);
                              setEditingCitizenNote(true);
                            }}
                            className="inline-flex min-h-11 items-center rounded-full px-3 text-sm font-medium leading-normal text-primary hover:bg-primary/10 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            Edit Note
                          </button>
                        )}
                      </div>
                      {editingCitizenNote ? (
                        <div className="mt-2 flex flex-col gap-2">
                          <textarea
                            rows={2}
                            value={citizenNoteInput}
                            onChange={(e) => setCitizenNoteInput(e.target.value)}
                            aria-label="Citizen ID address note"
                            className="w-full rounded-xl border border-input bg-background p-3 text-sm leading-normal text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          />
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingCitizenNote(false)}
                              className="inline-flex min-h-11 items-center rounded-full border border-border bg-background px-4 text-sm font-medium leading-normal text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                commitEmployeeUpdate(
                                  (emp) => ({
                                    ...emp,
                                    address: {
                                      ...emp.address,
                                      citizenIdNote: citizenNoteInput.trim(),
                                    },
                                  }),
                                  "Citizen ID note updated"
                                );
                                setEditingCitizenNote(false);
                              }}
                              className="inline-flex min-h-11 items-center rounded-full bg-primary px-4 text-sm font-semibold leading-normal text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              Save
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="mt-1 rounded-xl bg-muted/60 p-3 text-sm leading-normal text-foreground">
                          {activeEmployee.address.citizenIdNote || "No note added."}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </SectionCard>
          </div>

          {/* Right Column */}
          <div className="flex flex-col gap-4 lg:col-span-5">
            {/* Contact Information Card */}
            <SectionCard
              icon={Phone}
              title="Contact Information"
              action={
                !editingContact ? (
                  <button
                    type="button"
                    onClick={() => {
                      setContactDraft({ ...activeEmployee.contact });
                      setEditingContact(true);
                    }}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-background px-4 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Pencil className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingContact(false)}
                      className="inline-flex min-h-11 items-center rounded-full border border-border bg-background px-4 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (contactDraft) {
                          commitEmployeeUpdate(
                            (emp) => ({ ...emp, contact: contactDraft }),
                            "Contact information saved"
                          );
                        }
                        setEditingContact(false);
                      }}
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-semibold leading-normal text-primary-foreground transition-opacity hover:opacity-90 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <Check className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                      <span>Save</span>
                    </button>
                  </div>
                )
              }
            >
              {editingContact && contactDraft ? (
                <div className="flex flex-col gap-3">
                  <label className="flex flex-col gap-1">
                    <span className="text-sm font-medium leading-normal text-muted-foreground">
                      Phone Number
                    </span>
                    <input
                      type="text"
                      value={contactDraft.phoneNumber}
                      onChange={(e) =>
                        setContactDraft((prev) =>
                          prev ? { ...prev, phoneNumber: e.target.value } : prev
                        )
                      }
                      className="min-h-11 rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-sm font-medium leading-normal text-muted-foreground">
                      Email
                    </span>
                    <input
                      type="email"
                      value={contactDraft.email}
                      onChange={(e) =>
                        setContactDraft((prev) =>
                          prev ? { ...prev, email: e.target.value } : prev
                        )
                      }
                      className="min-h-11 rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-sm font-medium leading-normal text-muted-foreground">
                      Other Contact
                    </span>
                    <input
                      type="text"
                      value={contactDraft.otherContact}
                      onChange={(e) =>
                        setContactDraft((prev) =>
                          prev ? { ...prev, otherContact: e.target.value } : prev
                        )
                      }
                      className="min-h-11 rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                  </label>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  <div className="border-b border-border pb-4">
                    <p className="text-sm font-semibold leading-normal text-foreground">
                      Personal Contact
                    </p>
                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <p className="text-sm leading-normal text-muted-foreground">
                          Phone Number
                        </p>
                        <span className="mt-1.5 inline-flex max-w-full items-center rounded-full bg-primary/10 px-3 py-1 text-sm font-medium leading-normal text-primary">
                          {activeEmployee.contact.phoneNumber}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm leading-normal text-muted-foreground">Email</p>
                        <button
                          type="button"
                          onClick={() => {
                            setEmailSubject(`Message for ${activeEmployee.personal.fullName}`);
                            setEmailModalOpen(true);
                          }}
                          className="mt-1.5 inline-flex min-h-11 max-w-full items-center truncate rounded-full bg-primary/10 px-3 py-1 text-sm font-medium leading-normal text-primary transition-colors hover:bg-primary/20 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <span className="truncate">{activeEmployee.contact.email}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-semibold leading-normal text-foreground">
                      Other Contact
                    </p>
                    <p className="mt-1.5 text-sm leading-normal text-muted-foreground">
                      {activeEmployee.contact.otherContact || "Not Provided"}
                    </p>
                  </div>
                </div>
              )}
            </SectionCard>

            {/* Employment Overview Card */}
            <SectionCard icon={Briefcase} title="Employment Overview">
              <div className="divide-y divide-border">
                <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
                  <InfoField
                    label="Date Started"
                    value={activeEmployee.employment.dateStarted}
                  />
                  <InfoField label="Job Role" value={activeEmployee.employment.jobRole} />
                </div>
                <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
                  <InfoField label="Job Level" value={activeEmployee.employment.jobLevel} />
                  <InfoField
                    label="Employment Status"
                    value={activeEmployee.employment.employmentStatus}
                  />
                </div>
              </div>
              <div className="mt-3 border-t border-border pt-3">
                <button
                  type="button"
                  onClick={() => setActiveDetailTab("contract")}
                  className="inline-flex min-h-11 items-center gap-1 rounded-full px-3 text-sm font-medium leading-normal text-primary underline underline-offset-4 transition-colors hover:bg-primary/10 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span>View contract</span>
                  <ChevronRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                </button>
              </div>
            </SectionCard>

            {/* Tags Card */}
            <SectionCard icon={Hash} title="Tags">
              {activeEmployee.tags.length > 0 && (
                <div className="mb-3 flex flex-wrap gap-2">
                  {activeEmployee.tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary px-3 py-1 text-sm font-medium leading-normal text-secondary-foreground"
                    >
                      <span>{tag}</span>
                      <button
                        type="button"
                        onClick={() =>
                          commitEmployeeUpdate(
                            (emp) => ({
                              ...emp,
                              tags: emp.tags.filter((item) => item !== tag),
                            }),
                            `Removed tag "${tag}"`
                          )
                        }
                        aria-label={`Remove tag ${tag}`}
                        className="inline-flex min-h-11 min-w-11 -my-2 -mr-2 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-destructive outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                      </button>
                    </span>
                  ))}
                </div>
              )}

              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddTag();
                    }
                  }}
                  placeholder="Add tag to employee"
                  aria-label="Add tag to employee"
                  className="min-h-11 flex-1 rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
                <button
                  type="button"
                  onClick={handleAddTag}
                  className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-secondary px-4 text-sm font-semibold leading-normal text-secondary-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  <span>Add Tag</span>
                </button>
              </div>
            </SectionCard>
          </div>
        </div>
      );
    }

    if (activeDetailTab === "contract") {
      const { contract } = activeEmployee;
      return (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <SectionCard
            icon={FileSignature}
            title="Employment Contract Terms"
            className="lg:col-span-7"
            action={
              <button
                type="button"
                onClick={() =>
                  showFeedback(`Downloaded ${contract.contractNumber}.pdf`)
                }
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-background px-4 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Download className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                <span>Download PDF</span>
              </button>
            }
          >
            <div className="grid grid-cols-1 gap-x-6 divide-y divide-border sm:grid-cols-2">
              <InfoField label="Contract Number" value={contract.contractNumber} />
              <InfoField label="Contract Type" value={contract.contractType} />
              <InfoField label="Effective Date" value={contract.startDate} />
              <InfoField label="Expiration Date" value={contract.endDate} />
              <InfoField label="Probation Status" value={contract.probationStatus} />
              <InfoField label="Base Compensation" value={contract.baseSalary} />
              <InfoField label="Work Arrangement" value={contract.workLocation} />
              <InfoField label="Notice Period" value={contract.noticePeriod} />
            </div>
            <div className="mt-4 rounded-xl border border-border bg-muted/40 p-4">
              <p className="text-sm font-semibold leading-normal text-foreground">
                Next Renewal Target
              </p>
              <p className="mt-1 text-sm leading-normal text-muted-foreground">
                {contract.renewalTarget}
              </p>
            </div>
          </SectionCard>

          <SectionCard
            icon={CalendarDays}
            title="Contract Timeline"
            className="lg:col-span-5"
          >
            <div className="flex flex-col gap-3">
              {contract.milestones.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-background p-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold leading-normal text-foreground">
                      {item.title}
                    </p>
                    <p className="text-sm leading-normal text-muted-foreground">
                      {item.date}
                    </p>
                  </div>
                  <StatusBadge label={item.status} tone={getStatusTone(item.status)} />
                </div>
              ))}
            </div>
          </SectionCard>
        </div>
      );
    }

    if (activeDetailTab === "payroll") {
      const { payroll } = activeEmployee;
      return (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              { label: "Gross Pay", value: payroll.grossPay, sub: payroll.payPeriod },
              { label: "Total Deductions", value: payroll.deductionsTotal, sub: payroll.taxCode },
              { label: "Net Pay", value: payroll.netPay, sub: payroll.payFrequency },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className="rounded-2xl border border-border bg-card p-4 sm:p-6"
              >
                <p className="text-sm leading-normal text-muted-foreground">{kpi.label}</p>
                <p className="mt-1 text-2xl font-bold leading-normal text-foreground">
                  {kpi.value}
                </p>
                <p className="mt-1 text-sm leading-normal text-muted-foreground">
                  {kpi.sub}
                </p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <SectionCard
              icon={Banknote}
              title="Earnings & Deductions"
              className="lg:col-span-7"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-border bg-background p-4">
                  <p className="mb-2 text-sm font-semibold leading-normal text-foreground">
                    Earnings
                  </p>
                  <div className="divide-y divide-border">
                    {payroll.earnings.map((row) => (
                      <div
                        key={row.label}
                        className="flex items-center justify-between gap-2 py-2 text-sm leading-normal"
                      >
                        <span className="text-muted-foreground">{row.label}</span>
                        <span className="font-semibold text-foreground">{row.amount}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="rounded-xl border border-border bg-background p-4">
                  <p className="mb-2 text-sm font-semibold leading-normal text-foreground">
                    Deductions
                  </p>
                  <div className="divide-y divide-border">
                    {payroll.deductions.map((row) => (
                      <div
                        key={row.label}
                        className="flex items-center justify-between gap-2 py-2 text-sm leading-normal"
                      >
                        <span className="text-muted-foreground">{row.label}</span>
                        <span className="font-semibold text-destructive">{row.amount}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </SectionCard>

            <SectionCard
              icon={CreditCard}
              title="Direct Deposit & Payslips"
              className="lg:col-span-5"
              action={
                <button
                  type="button"
                  onClick={() => setRevealBankAccount((prev) => !prev)}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-background px-4 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {revealBankAccount ? (
                    <EyeOff className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  )}
                  <span>{revealBankAccount ? "Hide Account" : "Reveal Account"}</span>
                </button>
              }
            >
              <div className="rounded-xl border border-border bg-muted/40 p-4">
                <p className="text-sm leading-normal text-muted-foreground">
                  {payroll.bankName}
                </p>
                <p className="mt-1 font-mono text-base font-semibold leading-normal text-foreground">
                  {revealBankAccount
                    ? payroll.fullAccountNumber
                    : `****-****-${payroll.accountLastFour}`}
                </p>
              </div>
              <div className="mt-4 flex flex-col gap-2">
                {payroll.history.map((slip) => (
                  <div
                    key={slip.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-background p-3"
                  >
                    <div>
                      <p className="text-sm font-semibold leading-normal text-foreground">
                        {slip.period}
                      </p>
                      <p className="text-sm leading-normal text-muted-foreground">
                        {slip.paidOn} - {slip.netAmount}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusBadge label={slip.status} tone={getStatusTone(slip.status)} />
                      <button
                        type="button"
                        onClick={() => showFeedback(`Downloaded payslip for ${slip.period}`)}
                        aria-label={`Download payslip for ${slip.period}`}
                        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <Download className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </SectionCard>
          </div>
        </div>
      );
    }

    if (activeDetailTab === "time") {
      const { time } = activeEmployee;
      return (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-border bg-card p-4 sm:p-6">
              <p className="text-sm leading-normal text-muted-foreground">Annual Leave</p>
              <p className="mt-1 text-2xl font-bold leading-normal text-foreground">
                {time.annualLeaveRemaining} Days
              </p>
              <p className="mt-1 text-sm leading-normal text-muted-foreground">
                {time.shiftPattern}
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-card p-4 sm:p-6">
              <p className="text-sm leading-normal text-muted-foreground">Sick Leave</p>
              <p className="mt-1 text-2xl font-bold leading-normal text-foreground">
                {time.sickLeaveRemaining} Days
              </p>
              <p className="mt-1 text-sm leading-normal text-muted-foreground">
                {time.weeklyHours}
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-card p-4 sm:p-6">
              <p className="text-sm leading-normal text-muted-foreground">Personal Leave</p>
              <p className="mt-1 text-2xl font-bold leading-normal text-foreground">
                {time.personalLeaveRemaining} Days
              </p>
              <p className="mt-1 text-sm leading-normal text-muted-foreground">
                Updated today
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <SectionCard icon={Clock} title="Recent Clock Logs" className="lg:col-span-7">
              <div className="flex flex-col gap-2">
                {time.logs.map((log) => (
                  <div
                    key={log.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-background p-3"
                  >
                    <div>
                      <p className="text-sm font-semibold leading-normal text-foreground">
                        {log.date}
                      </p>
                      <p className="text-sm leading-normal text-muted-foreground">
                        In: {log.clockIn} - Out: {log.clockOut} ({log.hours})
                      </p>
                    </div>
                    <StatusBadge label={log.status} tone={getStatusTone(log.status)} />
                  </div>
                ))}
              </div>
            </SectionCard>

            <SectionCard
              icon={CalendarDays}
              title="Leave Requests"
              className="lg:col-span-5"
              action={
                <button
                  type="button"
                  onClick={() => setLeaveFormOpen((prev) => !prev)}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-semibold leading-normal text-primary-foreground transition-opacity hover:opacity-90 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  <span>Request Leave</span>
                </button>
              }
            >
              {leaveFormOpen && (
                <div className="mb-4 flex flex-col gap-3 rounded-xl border border-border bg-muted/40 p-4">
                  <select
                    value={leaveTypeInput}
                    onChange={(e) => setLeaveTypeInput(e.target.value)}
                    aria-label="Leave type"
                    className="min-h-11 rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <option value="Annual Leave">Annual Leave</option>
                    <option value="Sick Leave">Sick Leave</option>
                    <option value="Personal Leave">Personal Leave</option>
                  </select>
                  <input
                    type="text"
                    value={leaveDatesInput}
                    onChange={(e) => setLeaveDatesInput(e.target.value)}
                    placeholder="Dates (e.g. 28 Dec - 30 Dec 2026)"
                    aria-label="Leave dates"
                    className="min-h-11 rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                  <input
                    type="text"
                    value={leaveReasonInput}
                    onChange={(e) => setLeaveReasonInput(e.target.value)}
                    placeholder="Reason"
                    aria-label="Leave reason"
                    className="min-h-11 rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setLeaveFormOpen(false)}
                      className="inline-flex min-h-11 items-center rounded-full border border-border bg-background px-4 text-sm font-medium leading-normal text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (!leaveDatesInput.trim()) return;
                        commitEmployeeUpdate(
                          (emp) => ({
                            ...emp,
                            time: {
                              ...emp.time,
                              leaveRequests: [
                                {
                                  id: `lr-${Date.now()}`,
                                  type: leaveTypeInput,
                                  dates: leaveDatesInput.trim(),
                                  reason: leaveReasonInput.trim() || "Personal",
                                  status: "Pending",
                                },
                                ...emp.time.leaveRequests,
                              ],
                            },
                          }),
                          "Leave request submitted"
                        );
                        setLeaveDatesInput("");
                        setLeaveReasonInput("");
                        setLeaveFormOpen(false);
                      }}
                      className="inline-flex min-h-11 items-center rounded-full bg-primary px-4 text-sm font-semibold leading-normal text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      Submit
                    </button>
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-2">
                {time.leaveRequests.map((req) => (
                  <div
                    key={req.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-background p-3"
                  >
                    <div>
                      <p className="text-sm font-semibold leading-normal text-foreground">
                        {req.type}
                      </p>
                      <p className="text-sm leading-normal text-muted-foreground">
                        {req.dates} - {req.reason}
                      </p>
                    </div>
                    <StatusBadge label={req.status} tone={getStatusTone(req.status)} />
                  </div>
                ))}
              </div>
            </SectionCard>
          </div>
        </div>
      );
    }

    if (activeDetailTab === "assets") {
      return (
        <SectionCard
          icon={Laptop}
          title={`Assigned Hardware & Access (${activeEmployee.assets.length})`}
          action={
            <button
              type="button"
              onClick={() => setAssetFormOpen((prev) => !prev)}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-semibold leading-normal text-primary-foreground transition-opacity hover:opacity-90 outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              <span>Assign Asset</span>
            </button>
          }
        >
          {assetFormOpen && (
            <div className="mb-4 grid grid-cols-1 gap-3 rounded-xl border border-border bg-muted/40 p-4 sm:grid-cols-3">
              <input
                type="text"
                value={assetNameInput}
                onChange={(e) => setAssetNameInput(e.target.value)}
                placeholder="Equipment name"
                aria-label="Asset name"
                className="min-h-11 rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              <input
                type="text"
                value={assetCategoryInput}
                onChange={(e) => setAssetCategoryInput(e.target.value)}
                placeholder="Category"
                aria-label="Asset category"
                className="min-h-11 rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  value={assetSerialInput}
                  onChange={(e) => setAssetSerialInput(e.target.value)}
                  placeholder="Serial number"
                  aria-label="Serial number"
                  className="min-h-11 min-w-0 flex-1 rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!assetNameInput.trim()) return;
                    commitEmployeeUpdate(
                      (emp) => ({
                        ...emp,
                        assets: [
                          ...emp.assets,
                          {
                            id: `asset-${Date.now()}`,
                            name: assetNameInput.trim(),
                            category: assetCategoryInput.trim() || "Equipment",
                            serialNumber:
                              assetSerialInput.trim() ||
                              `SN-${Math.floor(1000 + Math.random() * 9000)}`,
                            assignedDate: "07 Dec 2026",
                            condition: "New",
                            status: "Assigned",
                          },
                        ],
                      }),
                      `Assigned ${assetNameInput.trim()}`
                    );
                    setAssetNameInput("");
                    setAssetSerialInput("");
                    setAssetFormOpen(false);
                  }}
                  className="inline-flex min-h-11 items-center rounded-full bg-primary px-4 text-sm font-semibold leading-normal text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Add
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {activeEmployee.assets.map((asset) => (
              <div
                key={asset.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-background p-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-base font-semibold leading-normal text-foreground">
                      {asset.name}
                    </p>
                    <StatusBadge label={asset.status} tone={getStatusTone(asset.status)} />
                  </div>
                  <p className="mt-1 text-sm leading-normal text-muted-foreground">
                    {asset.category} - {asset.serialNumber}
                  </p>
                  <p className="mt-1 text-sm leading-normal text-muted-foreground">
                    Assigned {asset.assignedDate} ({asset.condition})
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    commitEmployeeUpdate(
                      (emp) => ({
                        ...emp,
                        assets: emp.assets.map((item) =>
                          item.id === asset.id
                            ? {
                                ...item,
                                status:
                                  item.status === "Assigned" ? "Returned" : "Assigned",
                              }
                            : item
                        ),
                      }),
                      `Updated status for ${asset.name}`
                    )
                  }
                  className="inline-flex min-h-11 w-full items-center justify-center rounded-full border border-border bg-card px-4 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {asset.status === "Assigned" ? "Mark Returned" : "Reassign Asset"}
                </button>
              </div>
            ))}
          </div>
        </SectionCard>
      );
    }

    if (activeDetailTab === "document") {
      const filteredDocs = activeEmployee.documents.filter((doc) => {
        if (docCategoryFilter !== "All" && doc.category !== docCategoryFilter) {
          return false;
        }
        const q = docSearchQuery.trim().toLowerCase();
        if (!q) return true;
        return doc.title.toLowerCase().includes(q);
      });

      return (
        <SectionCard
          icon={FolderOpen}
          title={`Employee Documents (${activeEmployee.documents.length})`}
          action={
            <button
              type="button"
              onClick={() => setDocFormOpen((prev) => !prev)}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-semibold leading-normal text-primary-foreground transition-opacity hover:opacity-90 outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              <span>Add Document</span>
            </button>
          }
        >
          {docFormOpen && (
            <div className="mb-4 flex flex-col gap-3 rounded-xl border border-border bg-muted/40 p-4 sm:flex-row">
              <input
                type="text"
                value={docTitleInput}
                onChange={(e) => setDocTitleInput(e.target.value)}
                placeholder="Document title"
                aria-label="Document title"
                className="min-h-11 flex-1 rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              <select
                value={docCategoryInput}
                onChange={(e) =>
                  setDocCategoryInput(e.target.value as DocumentItem["category"])
                }
                aria-label="Document category"
                className="min-h-11 rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="Identity">Identity</option>
                <option value="Contract">Contract</option>
                <option value="Payroll">Payroll</option>
                <option value="Compliance">Compliance</option>
              </select>
              <button
                type="button"
                onClick={() => {
                  if (!docTitleInput.trim()) return;
                  commitEmployeeUpdate(
                    (emp) => ({
                      ...emp,
                      documents: [
                        {
                          id: `doc-${Date.now()}`,
                          title: docTitleInput.trim(),
                          category: docCategoryInput,
                          uploadedAt: "07 Dec 2026",
                          fileSize: "480 KB",
                          verified: true,
                        },
                        ...emp.documents,
                      ],
                    }),
                    `Added document "${docTitleInput.trim()}"`
                  );
                  setDocTitleInput("");
                  setDocFormOpen(false);
                }}
                className="inline-flex min-h-11 items-center justify-center rounded-full bg-primary px-5 text-sm font-semibold leading-normal text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Upload
              </button>
            </div>
          )}

          <div className="mb-4 flex flex-wrap items-center gap-3">
            <div className="relative min-w-0 flex-1 sm:max-w-xs">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                strokeWidth={2}
                aria-hidden="true"
              />
              <input
                type="search"
                value={docSearchQuery}
                onChange={(e) => setDocSearchQuery(e.target.value)}
                placeholder="Search documents..."
                aria-label="Search documents"
                className="min-h-11 w-full rounded-xl border border-input bg-background pl-10 pr-3 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {["All", "Contract", "Identity", "Payroll", "Compliance"].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setDocCategoryFilter(cat)}
                  className={cn(
                    "inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    docCategoryFilter === cat
                      ? "border-primary bg-primary/15 text-primary"
                      : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {filteredDocs.map((doc) => (
              <div
                key={doc.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background p-3"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <FileText className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold leading-normal text-foreground">
                      {doc.title}
                    </p>
                    <p className="text-sm leading-normal text-muted-foreground">
                      {doc.category} - {doc.fileSize} - {doc.uploadedAt}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge
                    label={doc.verified ? "Verified" : "Pending"}
                    tone={doc.verified ? "primary" : "secondary"}
                  />
                  <button
                    type="button"
                    onClick={() => setPreviewDoc(doc)}
                    aria-label={`Preview ${doc.title}`}
                    className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Eye className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      );
    }

    if (activeDetailTab === "training") {
      return (
        <SectionCard icon={GraduationCap} title="Training & Certifications">
          <div className="flex flex-col gap-3">
            {activeEmployee.training.map((course) => (
              <div
                key={course.id}
                className="flex flex-col gap-3 rounded-xl border border-border bg-background p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-base font-semibold leading-normal text-foreground">
                      {course.title}
                    </p>
                    <StatusBadge
                      label={course.status}
                      tone={getStatusTone(course.status)}
                    />
                  </div>
                  <p className="mt-1 text-sm leading-normal text-muted-foreground">
                    {course.category} - Due {course.dueDate}
                  </p>
                  <div className="mt-3 flex items-center gap-3">
                    <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary transition-opacity"
                        style={{ width: `${course.progress}%` }}
                      />
                    </div>
                    <span className="text-sm font-semibold leading-normal text-foreground">
                      {course.progress}%
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    commitEmployeeUpdate(
                      (emp) => ({
                        ...emp,
                        training: emp.training.map((item) =>
                          item.id === course.id
                            ? {
                                ...item,
                                progress: item.status === "Completed" ? 50 : 100,
                                status:
                                  item.status === "Completed"
                                    ? "In Progress"
                                    : "Completed",
                              }
                            : item
                        ),
                      }),
                      `Updated course "${course.title}"`
                    )
                  }
                  className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-full border border-border bg-card px-4 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {course.status === "Completed" ? "Reopen Course" : "Mark Complete"}
                </button>
              </div>
            ))}
          </div>
        </SectionCard>
      );
    }

    // finance tab
    return (
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-border bg-card p-4 sm:p-6">
            <p className="text-sm leading-normal text-muted-foreground">
              Monthly Corporate Card Limit
            </p>
            <p className="mt-1 text-2xl font-bold leading-normal text-foreground">
              {activeEmployee.corporateCardLimit}
            </p>
            <p className="mt-1 text-sm leading-normal text-muted-foreground">
              Used this cycle: {activeEmployee.corporateCardUsed}
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-4 sm:p-6">
            <p className="text-sm leading-normal text-muted-foreground">
              Reimbursement Claims
            </p>
            <p className="mt-1 text-2xl font-bold leading-normal text-foreground">
              {activeEmployee.expenses.length} Claims
            </p>
            <p className="mt-1 text-sm leading-normal text-muted-foreground">
              Direct deposit active
            </p>
          </div>
        </div>

        <SectionCard
          icon={Receipt}
          title="Expenses & Reimbursements"
          action={
            <button
              type="button"
              onClick={() => setExpenseFormOpen((prev) => !prev)}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-semibold leading-normal text-primary-foreground transition-opacity hover:opacity-90 outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              <span>Submit Expense</span>
            </button>
          }
        >
          {expenseFormOpen && (
            <div className="mb-4 grid grid-cols-1 gap-3 rounded-xl border border-border bg-muted/40 p-4 sm:grid-cols-3">
              <input
                type="text"
                value={expenseTitleInput}
                onChange={(e) => setExpenseTitleInput(e.target.value)}
                placeholder="Expense description"
                aria-label="Expense description"
                className="min-h-11 rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              <input
                type="text"
                value={expenseCategoryInput}
                onChange={(e) => setExpenseCategoryInput(e.target.value)}
                placeholder="Category"
                aria-label="Expense category"
                className="min-h-11 rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  value={expenseAmountInput}
                  onChange={(e) => setExpenseAmountInput(e.target.value)}
                  placeholder="$0.00"
                  aria-label="Expense amount"
                  className="min-h-11 min-w-0 flex-1 rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!expenseTitleInput.trim() || !expenseAmountInput.trim()) return;
                    const formatted = expenseAmountInput.trim().startsWith("$")
                      ? expenseAmountInput.trim()
                      : `$${expenseAmountInput.trim()}`;
                    commitEmployeeUpdate(
                      (emp) => ({
                        ...emp,
                        expenses: [
                          {
                            id: `exp-${Date.now()}`,
                            title: expenseTitleInput.trim(),
                            category: expenseCategoryInput.trim() || "General",
                            submittedAt: "07 Dec 2026",
                            amount: formatted,
                            status: "Pending",
                          },
                          ...emp.expenses,
                        ],
                      }),
                      "Expense claim submitted"
                    );
                    setExpenseTitleInput("");
                    setExpenseAmountInput("");
                    setExpenseFormOpen(false);
                  }}
                  className="inline-flex min-h-11 items-center rounded-full bg-primary px-4 text-sm font-semibold leading-normal text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Save
                </button>
              </div>
            </div>
          )}

          <div className="flex flex-col gap-2">
            {activeEmployee.expenses.map((expense) => (
              <div
                key={expense.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-background p-3"
              >
                <div>
                  <p className="text-sm font-semibold leading-normal text-foreground">
                    {expense.title}
                  </p>
                  <p className="text-sm leading-normal text-muted-foreground">
                    {expense.category} - {expense.submittedAt}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold leading-normal text-foreground">
                    {expense.amount}
                  </span>
                  <StatusBadge
                    label={expense.status}
                    tone={getStatusTone(expense.status)}
                  />
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>
    );
  };

  const renderEmployeeRoute = () => {
    if (viewMode === "directory") {
      return (
        <div className="flex flex-col gap-4 p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold leading-normal text-foreground">
                Employee Directory
              </h2>
              <p className="text-sm leading-normal text-muted-foreground">
                Select any team member to open their full profile workspace.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setDirectoryLayout("grid")}
                aria-label="Grid view"
                className={cn(
                  "inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  directoryLayout === "grid"
                    ? "border-primary bg-primary/15 text-primary"
                    : "border-border bg-card text-muted-foreground hover:text-foreground"
                )}
              >
                <LayoutGrid className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setDirectoryLayout("list")}
                aria-label="List view"
                className={cn(
                  "inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  directoryLayout === "list"
                    ? "border-primary bg-primary/15 text-primary"
                    : "border-border bg-card text-muted-foreground hover:text-foreground"
                )}
              >
                <List className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative min-w-0 flex-1 sm:max-w-sm">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                strokeWidth={2}
                aria-hidden="true"
              />
              <input
                type="search"
                value={directorySearch}
                onChange={(e) => setDirectorySearch(e.target.value)}
                placeholder="Search by name, role, or ID..."
                aria-label="Search employees"
                className="min-h-11 w-full rounded-full border border-input bg-card pl-10 pr-4 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {departments.map((dept) => (
                <button
                  key={dept}
                  type="button"
                  onClick={() => setDirectoryDept(dept)}
                  className={cn(
                    "inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    directoryDept === dept
                      ? "border-primary bg-primary/15 text-primary"
                      : "border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  {dept}
                </button>
              ))}
            </div>
          </div>

          <div
            className={cn(
              directoryLayout === "grid"
                ? "grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
                : "flex flex-col gap-3"
            )}
          >
            {filteredDirectory.map((emp) => (
              <button
                key={emp.id}
                type="button"
                onClick={() => selectEmployee(emp)}
                className={cn(
                  "flex min-h-11 w-full items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 text-left transition-colors hover:border-primary/40 hover:bg-muted/30 outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  emp.id === activeEmployee?.id && "border-primary/50 bg-primary/5"
                )}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/15 text-sm font-bold leading-normal text-primary">
                    {getInitials(emp.personal.fullName)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-base font-semibold leading-normal text-foreground">
                      {emp.personal.fullName}
                    </p>
                    <p className="truncate text-sm leading-normal text-muted-foreground">
                      {emp.employment.jobRole} - {emp.employeeCode}
                    </p>
                  </div>
                </div>
                <StatusBadge label={emp.status} tone={getStatusTone(emp.status)} />
              </button>
            ))}
          </div>
        </div>
      );
    }

    if (!activeEmployee) return null;

    return (
      <div className="flex flex-col">
        {/* Employee Toolbar */}
        <div className="border-b border-border bg-card px-4 py-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            {/* Left Identity & Telemetry */}
            <div className="flex min-w-0 flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => setViewMode("directory")}
                aria-label="Back to employee directory"
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <ArrowLeft className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </button>

              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/15 text-base font-bold leading-normal text-primary">
                  {getInitials(activeEmployee.personal.fullName)}
                </span>
                <div className="min-w-0">
                  <h2 className="truncate text-lg font-bold leading-normal text-foreground">
                    {activeEmployee.personal.fullName}
                  </h2>
                  <StatusBadge
                    label={activeEmployee.status}
                    tone={getStatusTone(activeEmployee.status)}
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-6 border-border sm:border-l sm:pl-6">
                <div>
                  <p className="text-sm leading-normal text-muted-foreground">
                    Last Clocked In
                  </p>
                  <p className="text-sm font-semibold leading-normal text-foreground">
                    {activeEmployee.lastClockedIn}
                  </p>
                </div>
                <div>
                  <p className="text-sm leading-normal text-muted-foreground">
                    Last Messaged
                  </p>
                  <p className="text-sm font-semibold leading-normal text-foreground">
                    {activeEmployee.lastMessaged}
                  </p>
                </div>
                <div>
                  <p className="text-sm leading-normal text-muted-foreground">
                    Employee ID
                  </p>
                  <p className="text-sm font-semibold leading-normal text-foreground">
                    {activeEmployee.employeeCode}
                  </p>
                </div>
              </div>
            </div>

            {/* Right Pagination & Actions */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => cycleEmployee(-1)}
                  aria-label="Previous employee"
                  className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <ChevronLeft className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => cycleEmployee(1)}
                  aria-label="Next employee"
                  className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <ChevronRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                </button>
                <span className="px-2 text-sm font-medium leading-normal text-muted-foreground">
                  {currentIndex + 1} of {employeeList.length}
                </span>
              </div>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMoreActionsOpen((prev) => !prev)}
                  aria-label="More employee actions"
                  aria-expanded={moreActionsOpen}
                  className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <MoreHorizontal className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                </button>
                <AnimatePresence>
                  {moreActionsOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6 }}
                      className="absolute right-0 z-30 mt-2 w-56 rounded-2xl border border-border bg-popover p-2 text-popover-foreground shadow-lg"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          commitEmployeeUpdate(
                            (emp) => ({
                              ...emp,
                              status:
                                emp.status === "Active" ? "On Leave" : "Active",
                            }),
                            "Updated employee status"
                          );
                          setMoreActionsOpen(false);
                        }}
                        className="flex min-h-11 w-full items-center gap-2 rounded-xl px-3 text-left text-sm leading-normal transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <ShieldCheck className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                        <span>
                          Toggle {activeEmployee.status === "Active" ? "On Leave" : "Active"}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setViewMode("directory");
                          setMoreActionsOpen(false);
                        }}
                        className="flex min-h-11 w-full items-center gap-2 rounded-xl px-3 text-left text-sm leading-normal transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <User className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                        <span>Browse All Employees</span>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <button
                type="button"
                onClick={() => {
                  setEmailSubject(`Hello ${activeEmployee.personal.fullName}`);
                  setEmailModalOpen(true);
                }}
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold leading-normal text-primary-foreground transition-opacity hover:opacity-90 outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Mail className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                <span>Send Email</span>
              </button>
            </div>
          </div>

          {/* 8 Sub-Tabs */}
          <div
            role="tablist"
            aria-label="Employee profile sections"
            className="-mb-4 mt-4 flex items-center gap-1 overflow-x-auto border-t border-border pt-1"
          >
            {DETAIL_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeDetailTab === tab.id;
              const badgeCount =
                tab.id === "assets"
                  ? activeEmployee.assets.length
                  : tab.id === "document"
                  ? activeEmployee.documents.length
                  : null;

              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveDetailTab(tab.id)}
                  className={cn(
                    "relative flex min-h-11 shrink-0 items-center gap-2 px-3 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    active
                      ? "font-semibold text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                  <span>{tab.label}</span>
                  {badgeCount !== null && (
                    <span className="inline-flex min-w-6 items-center justify-center rounded-full bg-muted px-2 py-0.5 text-sm font-semibold leading-normal text-foreground">
                      {badgeCount}
                    </span>
                  )}
                  {active && (
                    <motion.span
                      layoutId={`${layoutGroupId}-detail-tab-underline`}
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-primary"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Sub-Tab Body */}
        <div className="p-4 sm:p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${activeEmployee.id}-${activeDetailTab}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.15 }}
            >
              {renderEmployeeDetailContent()}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    );
  };

  const renderSecondaryRoute = () => {
    if (activeNavRoute === "dashboard") {
      const activeCount = employeeList.filter((e) => e.status === "Active").length;
      const onLeaveCount = employeeList.filter((e) => e.status === "On Leave").length;
      return (
        <div className="flex flex-col gap-4 p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold leading-normal text-foreground">
                People Operations Overview
              </h2>
              <p className="text-sm leading-normal text-muted-foreground">
                Live attendance, active roster status, and pending HR requests.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setActiveNavRoute("employee");
                setViewMode("directory");
              }}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold leading-normal text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span>Open Directory</span>
              <ChevronRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              { label: "Total Headcount", value: String(employeeList.length), note: "Across 6 teams" },
              { label: "Active Today", value: String(activeCount), note: "Clocked in on time" },
              { label: "On Leave", value: String(onLeaveCount), note: "Approved schedules" },
              { label: "Open Requests", value: "4", note: "2 leave, 2 expenses" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-border bg-card p-4 sm:p-6"
              >
                <p className="text-sm leading-normal text-muted-foreground">{stat.label}</p>
                <p className="mt-1 text-2xl font-bold leading-normal text-foreground">
                  {stat.value}
                </p>
                <p className="mt-1 text-sm leading-normal text-muted-foreground">{stat.note}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <SectionCard icon={Clock} title="Recent Clock-Ins">
              <div className="flex flex-col gap-2">
                {employeeList.slice(0, 4).map((emp) => (
                  <button
                    key={emp.id}
                    type="button"
                    onClick={() => selectEmployee(emp)}
                    className="flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border border-border bg-background p-3 text-left transition-colors hover:bg-muted/50 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/15 text-sm font-bold leading-normal text-primary">
                        {getInitials(emp.personal.fullName)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold leading-normal text-foreground">
                          {emp.personal.fullName}
                        </p>
                        <p className="truncate text-sm leading-normal text-muted-foreground">
                          {emp.employment.jobRole}
                        </p>
                      </div>
                    </div>
                    <span className="text-sm font-medium leading-normal text-muted-foreground">
                      {emp.lastClockedIn}
                    </span>
                  </button>
                ))}
              </div>
            </SectionCard>

            <SectionCard icon={AlertCircle} title="Pending HR Approvals">
              <div className="flex flex-col gap-2">
                {[
                  {
                    id: "req-1",
                    title: "Annual Leave - Sofia Alvarez",
                    detail: "22 Dec - 24 Dec 2026",
                    targetId: "emp-10",
                  },
                  {
                    id: "req-2",
                    title: "Hardware Monitor Request - Rafi Pratama",
                    detail: "Engineering onboarding kit",
                    targetId: "emp-12",
                  },
                  {
                    id: "req-3",
                    title: "Team Offsite Expense - Panji Dwi",
                    detail: "$145.00 receipt attached",
                    targetId: "emp-07",
                  },
                ].map((req) => (
                  <div
                    key={req.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-background p-3"
                  >
                    <div>
                      <p className="text-sm font-semibold leading-normal text-foreground">
                        {req.title}
                      </p>
                      <p className="text-sm leading-normal text-muted-foreground">
                        {req.detail}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const found = employeeList.find((e) => e.id === req.targetId);
                        if (found) selectEmployee(found);
                      }}
                      className="inline-flex min-h-11 items-center rounded-full border border-border bg-card px-4 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      Inspect
                    </button>
                  </div>
                ))}
              </div>
            </SectionCard>
          </div>
        </div>
      );
    }

    if (activeNavRoute === "calendar") {
      const events = [
        {
          id: "ev-1",
          title: "1:1 Review with Panji Dwi",
          date: "08 Dec 2026, 10:00 AM",
          category: "1:1 Review",
        },
        {
          id: "ev-2",
          title: "Rafi Pratama Day-30 Onboarding Check-In",
          date: "09 Dec 2026, 02:00 PM",
          category: "Onboarding",
        },
        {
          id: "ev-3",
          title: "December Payroll Cutoff Audit",
          date: "18 Dec 2026, 04:00 PM",
          category: "Payroll",
        },
        {
          id: "ev-4",
          title: "Annual Security Policy Renewal",
          date: "20 Dec 2026, 11:00 AM",
          category: "Compliance",
        },
      ].filter(
        (ev) => calendarCategory === "All" || ev.category === calendarCategory
      );

      return (
        <div className="flex flex-col gap-4 p-4 sm:p-6">
          <h2 className="text-2xl font-bold leading-normal text-foreground">
            HR Schedule & Milestones
          </h2>
          <div className="flex flex-wrap gap-2">
            {["All", "1:1 Review", "Onboarding", "Payroll", "Compliance"].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCalendarCategory(cat)}
                className={cn(
                  "inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  calendarCategory === cat
                    ? "border-primary bg-primary/15 text-primary"
                    : "border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {events.map((ev) => (
              <div
                key={ev.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4"
              >
                <div>
                  <p className="text-base font-semibold leading-normal text-foreground">
                    {ev.title}
                  </p>
                  <p className="text-sm leading-normal text-muted-foreground">{ev.date}</p>
                </div>
                <StatusBadge label={ev.category} tone="primary" />
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (activeNavRoute === "tasks") {
      const visibleTasks = tasks.filter((task) => {
        if (taskFilter === "Open") return !task.done;
        if (taskFilter === "Completed") return task.done;
        return true;
      });

      return (
        <div className="flex flex-col gap-4 p-4 sm:p-6">
          <h2 className="text-2xl font-bold leading-normal text-foreground">
            Tasks & Onboarding Checklist
          </h2>

          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={newTaskInput}
              onChange={(e) => setNewTaskInput(e.target.value)}
              placeholder="Add an HR or onboarding task..."
              aria-label="New HR task"
              className="min-h-11 flex-1 rounded-xl border border-input bg-card px-3 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            <button
              type="button"
              onClick={() => {
                if (!newTaskInput.trim()) return;
                setTasks((prev) => [
                  {
                    id: `task-${Date.now()}`,
                    title: newTaskInput.trim(),
                    owner: "HR Ops",
                    due: "This Week",
                    done: false,
                  },
                  ...prev,
                ]);
                setNewTaskInput("");
              }}
              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-primary px-5 text-sm font-semibold leading-normal text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              <span>Add Task</span>
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {(["All", "Open", "Completed"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setTaskFilter(tab)}
                className={cn(
                  "inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  taskFilter === tab
                    ? "border-primary bg-primary/15 text-primary"
                    : "border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-2">
            {visibleTasks.map((task) => (
              <button
                key={task.id}
                type="button"
                onClick={() =>
                  setTasks((prev) =>
                    prev.map((item) =>
                      item.id === task.id ? { ...item, done: !item.done } : item
                    )
                  )
                }
                className="flex min-h-11 w-full items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 text-left transition-colors hover:bg-muted/40 outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={cn(
                      "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border",
                      task.done
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background"
                    )}
                  >
                    {task.done && (
                      <Check className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                    )}
                  </span>
                  <span
                    className={cn(
                      "text-sm font-medium leading-normal",
                      task.done
                        ? "line-through text-muted-foreground"
                        : "text-foreground"
                    )}
                  >
                    {task.title}
                  </span>
                </div>
                <span className="text-sm leading-normal text-muted-foreground">
                  {task.owner} - {task.due}
                </span>
              </button>
            ))}
          </div>
        </div>
      );
    }

    if (activeNavRoute === "recruitment") {
      return (
        <div className="flex flex-col gap-4 p-4 sm:p-6">
          <h2 className="text-2xl font-bold leading-normal text-foreground">
            Recruitment Pipeline
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {[
              {
                role: "Senior Backend Engineer",
                dept: "Engineering",
                applicants: 24,
                stage: "Technical Screen",
              },
              {
                role: "Product Design Lead",
                dept: "Design",
                applicants: 16,
                stage: "Portfolio Review",
              },
              {
                role: "People Partner",
                dept: "Human Resources",
                applicants: 11,
                stage: "Final Offer",
              },
            ].map((req) => (
              <div
                key={req.role}
                className="rounded-2xl border border-border bg-card p-4 sm:p-6"
              >
                <StatusBadge label={req.stage} tone="primary" />
                <h2 className="mt-3 text-lg font-semibold leading-normal text-foreground">
                  {req.role}
                </h2>
                <p className="mt-1 text-sm leading-normal text-muted-foreground">
                  {req.dept} - {req.applicants} active candidates
                </p>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (activeNavRoute === "attendance") {
      return (
        <div className="flex flex-col gap-4 p-4 sm:p-6">
          <h2 className="text-2xl font-bold leading-normal text-foreground">
            Team Time & Attendance
          </h2>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {employeeList.slice(0, 8).map((emp) => (
              <div
                key={emp.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4"
              >
                <div>
                  <p className="text-base font-semibold leading-normal text-foreground">
                    {emp.personal.fullName}
                  </p>
                  <p className="text-sm leading-normal text-muted-foreground">
                    {emp.employment.department} - Clocked in {emp.lastClockedIn}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => selectEmployee(emp, "time")}
                  className="inline-flex min-h-11 items-center rounded-full border border-border bg-background px-4 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  View Logs
                </button>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (activeNavRoute === "organization") {
      const deptStats = departments
        .filter((d) => d !== "All")
        .map((dept) => ({
          name: dept,
          count: employeeList.filter((e) => e.employment.department === dept).length,
        }));
      return (
        <div className="flex flex-col gap-4 p-4 sm:p-6">
          <h2 className="text-2xl font-bold leading-normal text-foreground">
            Organization Departments
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {deptStats.map((dept) => (
              <div
                key={dept.name}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-card p-4 sm:p-6"
              >
                <div>
                  <p className="text-lg font-semibold leading-normal text-foreground">
                    {dept.name}
                  </p>
                  <p className="mt-1 text-sm leading-normal text-muted-foreground">
                    {dept.count} team members
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setDirectoryDept(dept.name);
                    setActiveNavRoute("employee");
                    setViewMode("directory");
                  }}
                  className="inline-flex min-h-11 items-center justify-center rounded-full border border-border bg-background px-4 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Filter Directory
                </button>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (activeNavRoute === "payroll-overview") {
      return (
        <div className="flex flex-col gap-4 p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold leading-normal text-foreground">
                Payroll Cycle Overview
              </h2>
              <p className="text-sm leading-normal text-muted-foreground">
                December 2026 run includes {employeeList.length} salaried employees.
              </p>
            </div>
            <button
              type="button"
              onClick={() => showFeedback("Payroll preview verified for December 2026")}
              className="inline-flex min-h-11 items-center rounded-full bg-primary px-5 text-sm font-semibold leading-normal text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Verify Cycle
            </button>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {employeeList.slice(0, 6).map((emp) => (
              <div
                key={emp.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4"
              >
                <div>
                  <p className="text-base font-semibold leading-normal text-foreground">
                    {emp.personal.fullName}
                  </p>
                  <p className="text-sm leading-normal text-muted-foreground">
                    Gross {emp.payroll.grossPay} - Net {emp.payroll.netPay}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => selectEmployee(emp, "payroll")}
                  className="inline-flex min-h-11 items-center rounded-full border border-border bg-background px-4 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Open Payroll
                </button>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (activeNavRoute === "reports") {
      return (
        <div className="flex flex-col gap-4 p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-2xl font-bold leading-normal text-foreground">
              Workforce Analytics
            </h2>
            <button
              type="button"
              onClick={() => showFeedback("Exported workforce-summary-2026.csv")}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold leading-normal text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Download className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              <span>Export CSV</span>
            </button>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {[
              { title: "Retention Rate", metric: "96.4%", desc: "Rolling 12-month retention" },
              { title: "Avg. Tenure", metric: "3.2 Yrs", desc: "Across all departments" },
              { title: "Training Completion", metric: "89%", desc: "2026 compliance goal" },
            ].map((card) => (
              <div
                key={card.title}
                className="rounded-2xl border border-border bg-card p-4 sm:p-6"
              >
                <p className="text-sm leading-normal text-muted-foreground">{card.title}</p>
                <p className="mt-1 text-3xl font-bold leading-normal text-foreground">
                  {card.metric}
                </p>
                <p className="mt-1 text-sm leading-normal text-muted-foreground">
                  {card.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (activeNavRoute === "settings") {
      return (
        <div className="flex flex-col gap-4 p-4 sm:p-6">
          <h2 className="text-2xl font-bold leading-normal text-foreground">
            Workspace Preferences
          </h2>
          <div className="flex flex-col gap-3">
            {(
              [
                ["autoSaveDrafts", "Auto-save profile drafts", "Keep unsaved edits while switching tabs"],
                ["emailAlerts", "Email notifications", "Receive alerts for pending leave and expense approvals"],
                ["compactTables", "Compact list density", "Reduce padding in directory and log rows"],
                ["maskSensitiveIds", "Mask bank & tax identifiers", "Require explicit click before showing full account numbers"],
              ] as const
            ).map(([key, label, desc]) => (
              <div
                key={key}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4"
              >
                <div>
                  <p className="text-base font-semibold leading-normal text-foreground">
                    {label}
                  </p>
                  <p className="text-sm leading-normal text-muted-foreground">{desc}</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={workspacePrefs[key]}
                  onClick={() =>
                    setWorkspacePrefs((prev) => ({ ...prev, [key]: !prev[key] }))
                  }
                  className={cn(
                    "inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    workspacePrefs[key]
                      ? "bg-primary text-primary-foreground"
                      : "border border-border bg-background text-muted-foreground"
                  )}
                >
                  {workspacePrefs[key] ? "Enabled" : "Disabled"}
                </button>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (activeNavRoute === "docs") {
      return (
        <div className="flex flex-col gap-4 p-4 sm:p-6">
          <h2 className="text-2xl font-bold leading-normal text-foreground">
            HR Policy Handbook
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {[
              {
                title: "Remote & Hybrid Work Policy",
                summary: "Core collaboration hours, equipment stipends, and office access.",
              },
              {
                title: "Leave & Holiday Guidelines",
                summary: "Annual, sick, and parental leave accrual and approval flow.",
              },
              {
                title: "Expense Reimbursement Rules",
                summary: "Travel limits, receipt submission window, and card usage.",
              },
              {
                title: "Data Privacy & Employee Records",
                summary: "Access tiers, audit logging, and document verification standards.",
              },
            ].map((policy) => (
              <div
                key={policy.title}
                className="rounded-2xl border border-border bg-card p-4 sm:p-6"
              >
                <h2 className="text-base font-semibold leading-normal text-foreground">
                  {policy.title}
                </h2>
                <p className="mt-1 text-sm leading-normal text-muted-foreground">
                  {policy.summary}
                </p>
              </div>
            ))}
          </div>
        </div>
      );
    }

    // help route
    return (
      <div className="flex flex-col gap-4 p-4 sm:p-6">
        <h2 className="text-2xl font-bold leading-normal text-foreground">
          Keyboard Shortcuts & Support Guide
        </h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {[
            ["Esc", "Close active modals, menus, or utility drawers"],
            ["Enter (in Tag field)", "Append a new tag to the selected employee"],
            ["Prev / Next arrows", "Step through employee records sequentially"],
            ["Back arrow", "Toggle between Employee Detail and Directory"],
          ].map(([shortcut, desc]) => (
            <div
              key={shortcut}
              className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4"
            >
              <span className="rounded-xl border border-border bg-muted px-3 py-1 font-mono text-sm font-semibold leading-normal text-foreground">
                {shortcut}
              </span>
              <span className="text-sm leading-normal text-muted-foreground">{desc}</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderRightToolDrawerContent = () => {
    if (!activeRightTool) return null;

    if (activeRightTool === "quick-note" || activeRightTool === "notes") {
      return (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <textarea
              rows={3}
              value={quickNoteDraft}
              onChange={(e) => setQuickNoteDraft(e.target.value)}
              placeholder="Write a quick HR note..."
              aria-label="Quick HR note"
              className="w-full rounded-xl border border-input bg-background p-3 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            <button
              type="button"
              onClick={() => {
                if (!quickNoteDraft.trim()) return;
                setQuickNotes((prev) => [
                  {
                    id: `qn-${Date.now()}`,
                    text: quickNoteDraft.trim(),
                    updatedAt: "Just now",
                  },
                  ...prev,
                ]);
                setQuickNoteDraft("");
              }}
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-primary px-4 text-sm font-semibold leading-normal text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Save Note
            </button>
          </div>
          <div className="flex flex-col gap-2">
            {quickNotes.map((note) => (
              <div
                key={note.id}
                className="flex items-start justify-between gap-2 rounded-xl border border-border bg-background p-3"
              >
                <div className="min-w-0">
                  <p className="text-sm leading-normal text-foreground">{note.text}</p>
                  <p className="mt-1 text-sm leading-normal text-muted-foreground">
                    {note.updatedAt}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setQuickNotes((prev) => prev.filter((item) => item.id !== note.id))
                  }
                  aria-label="Delete note"
                  className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-destructive outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Trash2 className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (activeRightTool === "bookmarks") {
      return (
        <div className="flex flex-col gap-2">
          {bookmarksList.map((bm) => (
            <div
              key={bm.id}
              className="flex items-center justify-between gap-2 rounded-xl border border-border bg-background p-3"
            >
              <button
                type="button"
                onClick={() => {
                  handleNavigate(bm.route);
                  setActiveRightTool(null);
                }}
                className="min-h-11 flex-1 text-left text-sm font-medium leading-normal text-foreground hover:text-primary outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {bm.title}
              </button>
              <button
                type="button"
                onClick={() =>
                  setBookmarksList((prev) =>
                    prev.map((item) =>
                      item.id === bm.id ? { ...item, pinned: !item.pinned } : item
                    )
                  )
                }
                aria-label={`Toggle pin for ${bm.title}`}
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-primary hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Bookmark
                  className={cn("h-4 w-4", bm.pinned ? "fill-current" : "")}
                  strokeWidth={2}
                  aria-hidden="true"
                />
              </button>
            </div>
          ))}
        </div>
      );
    }

    const toolEntries = [
      { title: "2026 Employee Handbook.pdf", meta: "Shared HR Folder - 2.1 MB" },
      { title: "Q4 Compensation Benchmarks.xlsx", meta: "Finance Drive - 860 KB" },
      { title: "Onboarding Checklist Template", meta: "People Wiki - Updated Dec 2026" },
      { title: "IT Asset Handover Form", meta: "Operations Folder - 420 KB" },
    ].filter((entry) =>
      entry.title.toLowerCase().includes(rightToolSearch.trim().toLowerCase())
    );

    return (
      <div className="flex flex-col gap-3">
        <input
          type="search"
          value={rightToolSearch}
          onChange={(e) => setRightToolSearch(e.target.value)}
          placeholder="Filter items..."
          aria-label="Filter tool items"
          className="min-h-11 w-full rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        {toolEntries.map((entry) => (
          <button
            key={entry.title}
            type="button"
            onClick={() => showFeedback(`Opened ${entry.title}`)}
            className="flex min-h-11 w-full items-center justify-between gap-2 rounded-xl border border-border bg-background p-3 text-left transition-colors hover:bg-muted/50 outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold leading-normal text-foreground">
                {entry.title}
              </p>
              <p className="truncate text-sm leading-normal text-muted-foreground">
                {entry.meta}
              </p>
            </div>
            <ExternalLink className="h-4 w-4 shrink-0 text-muted-foreground" strokeWidth={2} aria-hidden="true" />
          </button>
        ))}
      </div>
    );
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={cn(
          "relative flex w-full flex-col overflow-hidden rounded-2xl border border-border bg-background text-foreground shadow-sm",
          className
        )}
      >
        {/* Top Bar */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-card px-3 py-2 text-card-foreground sm:px-4">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation drawer"
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-border bg-background text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
            >
              <Menu className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => handleNavigate("dashboard")}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl px-2 transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <Layers className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </span>
              <span className="text-base font-bold leading-normal tracking-tight text-foreground">
                {brandName}
              </span>
            </button>

            <nav aria-label="Breadcrumb" className="hidden items-center gap-2 sm:flex">
              <span className="text-sm leading-normal text-muted-foreground">
                {breadcrumb.parent}
              </span>
              <span className="text-sm leading-normal text-muted-foreground">/</span>
              <span className="text-sm font-semibold leading-normal text-foreground">
                {breadcrumb.child}
              </span>
            </nav>
          </div>

          {/* Right Top Bar Controls */}
          <div className="flex items-center gap-2">
            {/* Quick Create */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setQuickCreateOpen((prev) => !prev);
                  setSearchOpen(false);
                  setNotificationsOpen(false);
                  setProfileMenuOpen(false);
                }}
                aria-label="Quick create menu"
                aria-expanded={quickCreateOpen}
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl bg-primary text-primary-foreground transition-opacity hover:opacity-90 outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </button>
              <AnimatePresence>
                {quickCreateOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    className="absolute right-0 z-40 mt-2 w-56 rounded-2xl border border-border bg-popover p-2 text-popover-foreground shadow-lg"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setActiveNavRoute("employee");
                        setViewMode("detail");
                        setActiveDetailTab("document");
                        setDocFormOpen(true);
                        setQuickCreateOpen(false);
                      }}
                      className="flex min-h-11 w-full items-center gap-2 rounded-xl px-3 text-left text-sm leading-normal transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <FileText className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                      <span>Upload Document</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveNavRoute("employee");
                        setViewMode("detail");
                        setActiveDetailTab("assets");
                        setAssetFormOpen(true);
                        setQuickCreateOpen(false);
                      }}
                      className="flex min-h-11 w-full items-center gap-2 rounded-xl px-3 text-left text-sm leading-normal transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <Laptop className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                      <span>Assign Hardware</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveRightTool("quick-note");
                        setQuickCreateOpen(false);
                      }}
                      className="flex min-h-11 w-full items-center gap-2 rounded-xl px-3 text-left text-sm leading-normal transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <StickyNote className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                      <span>New Quick Note</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Global Search Trigger */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setSearchOpen((prev) => !prev);
                  setQuickCreateOpen(false);
                  setNotificationsOpen(false);
                  setProfileMenuOpen(false);
                }}
                aria-label="Global search"
                aria-expanded={searchOpen}
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-border bg-background text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Search className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </button>
              <AnimatePresence>
                {searchOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    className="absolute right-0 z-40 mt-2 w-72 rounded-2xl border border-border bg-popover p-3 text-popover-foreground shadow-lg sm:w-80"
                  >
                    <input
                      type="search"
                      value={globalSearchQuery}
                      onChange={(e) => setGlobalSearchQuery(e.target.value)}
                      placeholder="Jump to employee or role..."
                      aria-label="Search employees globally"
                      className="min-h-11 w-full rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                    <div className="mt-2 flex flex-col gap-1">
                      {globalSearchMatches.map((emp) => (
                        <button
                          key={emp.id}
                          type="button"
                          onClick={() => {
                            selectEmployee(emp);
                            setSearchOpen(false);
                          }}
                          className="flex min-h-11 w-full items-center justify-between gap-2 rounded-xl px-3 text-left transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <span className="truncate text-sm font-medium leading-normal text-foreground">
                            {emp.personal.fullName}
                          </span>
                          <span className="shrink-0 text-sm leading-normal text-muted-foreground">
                            {emp.employeeCode}
                          </span>
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotificationsOpen((prev) => !prev);
                  setQuickCreateOpen(false);
                  setSearchOpen(false);
                  setProfileMenuOpen(false);
                }}
                aria-label="Notifications"
                aria-expanded={notificationsOpen}
                className="relative inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-border bg-background text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Bell className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                {unreadCount > 0 && (
                  <span className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full bg-destructive" />
                )}
              </button>
              <AnimatePresence>
                {notificationsOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    className="absolute right-0 z-40 mt-2 w-72 rounded-2xl border border-border bg-popover p-3 text-popover-foreground shadow-lg sm:w-80"
                  >
                    <div className="flex items-center justify-between gap-2 pb-2">
                      <span className="text-sm font-semibold leading-normal text-foreground">
                        Notifications ({unreadCount})
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setNotifications((prev) =>
                            prev.map((item) => ({ ...item, unread: false }))
                          )
                        }
                        className="inline-flex min-h-11 items-center rounded-full px-3 text-sm font-medium leading-normal text-primary hover:bg-primary/10 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        Mark all read
                      </button>
                    </div>
                    <div className="flex flex-col gap-2">
                      {notifications.map((item) => (
                        <div
                          key={item.id}
                          className={cn(
                            "rounded-xl border border-border p-3",
                            item.unread ? "bg-primary/5" : "bg-background"
                          )}
                        >
                          <p className="text-sm font-medium leading-normal text-foreground">
                            {item.title}
                          </p>
                          <p className="text-sm leading-normal text-muted-foreground">
                            {item.time}
                          </p>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Signed-in Admin Profile */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileMenuOpen((prev) => !prev);
                  setQuickCreateOpen(false);
                  setSearchOpen(false);
                  setNotificationsOpen(false);
                }}
                aria-label="Administrator profile menu"
                aria-expanded={profileMenuOpen}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-background px-2 pr-3 transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm font-bold leading-normal text-primary-foreground">
                  AR
                </span>
                <ChevronDown
                  className="h-4 w-4 text-muted-foreground"
                  strokeWidth={2}
                  aria-hidden="true"
                />
              </button>
              <AnimatePresence>
                {profileMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    className="absolute right-0 z-40 mt-2 w-60 rounded-2xl border border-border bg-popover p-2 text-popover-foreground shadow-lg"
                  >
                    <div className="border-b border-border px-3 py-2">
                      <p className="text-sm font-semibold leading-normal text-foreground">
                        Alex Rivera
                      </p>
                      <p className="text-sm leading-normal text-muted-foreground">
                        HR Administrator
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleNavigate("settings")}
                      className="mt-1 flex min-h-11 w-full items-center gap-2 rounded-xl px-3 text-left text-sm leading-normal transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <SlidersHorizontal className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                      <span>Workspace Settings</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        showFeedback("Session locked");
                      }}
                      className="flex min-h-11 w-full items-center gap-2 rounded-xl px-3 text-left text-sm leading-normal text-destructive transition-colors hover:bg-destructive/10 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <LogOut className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                      <span>Sign Out</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Body Shell */}
        <div className="relative flex min-w-0 flex-1">
          {/* Desktop Left Vertical Rail */}
          <aside
            aria-label="Primary navigation"
            className="hidden w-16 shrink-0 flex-col items-center justify-between border-r border-border bg-card py-4 lg:flex"
          >
            <div className="flex flex-col items-center gap-2">
              <button
                type="button"
                onClick={() => handleNavigate("organization")}
                aria-label={`Workspace ${workspaceCode}`}
                className="mb-2 flex min-h-11 min-w-11 items-center justify-center rounded-xl bg-primary text-sm font-bold leading-normal text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {workspaceCode}
              </button>
              {renderNavButtons(LEFT_MAIN_NAV, true)}
            </div>

            <div className="flex flex-col items-center gap-2 border-t border-border pt-3">
              {renderNavButtons(LEFT_FOOTER_NAV, true)}
            </div>
          </aside>

          {/* Mobile Drawer Navigation */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <div className="fixed inset-0 z-50 flex lg:hidden">
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setMobileMenuOpen(false)}
                  className="fixed inset-0 bg-foreground/30 backdrop-blur-sm"
                />
                <motion.aside
                  initial={{ x: "-100%" }}
                  animate={{ x: 0 }}
                  exit={{ x: "-100%" }}
                  transition={{ type: "spring", stiffness: 320, damping: 32 }}
                  className="relative z-10 flex h-full w-72 max-w-full flex-col justify-between overflow-y-auto border-r border-border bg-card p-4 shadow-xl"
                >
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between pb-3">
                      <div className="flex items-center gap-2">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-sm font-bold leading-normal text-primary-foreground">
                          {workspaceCode}
                        </span>
                        <span className="text-base font-bold leading-normal text-foreground">
                          {brandName}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setMobileMenuOpen(false)}
                        aria-label="Close navigation drawer"
                        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                      </button>
                    </div>
                    {renderNavButtons(LEFT_MAIN_NAV, false)}
                  </div>
                  <div className="flex flex-col gap-1 border-t border-border pt-3">
                    {renderNavButtons(LEFT_FOOTER_NAV, false)}
                  </div>
                </motion.aside>
              </div>
            )}
          </AnimatePresence>

          {/* Main Workspace Area */}
          <div className="min-w-0 flex-1 bg-background">
            {activeNavRoute === "employee"
              ? renderEmployeeRoute()
              : renderSecondaryRoute()}
          </div>

          {/* Right Quick-Tool Utility Rail */}
          {showRightRail && (
            <aside
              aria-label="Quick tools"
              className="hidden shrink-0 flex-col items-center justify-between border-l border-border bg-card py-4 md:flex"
            >
              {rightRailExpanded ? (
                <div className="flex w-14 flex-col items-center gap-2">
                  {RIGHT_TOOLS.map((tool) => {
                    const Icon = tool.icon;
                    const active = activeRightTool === tool.id;
                    return (
                      <button
                        key={tool.id}
                        type="button"
                        onClick={() =>
                          setActiveRightTool((prev) =>
                            prev === tool.id ? null : tool.id
                          )
                        }
                        aria-label={tool.label}
                        title={tool.label}
                        className={cn(
                          "inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          active
                            ? "bg-primary/15 text-primary"
                            : "text-muted-foreground hover:bg-muted hover:text-foreground"
                        )}
                      >
                        <Icon className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="w-2" />
              )}

              <button
                type="button"
                onClick={() => setRightRailExpanded((prev) => !prev)}
                aria-label={
                  rightRailExpanded ? "Collapse utility rail" : "Expand utility rail"
                }
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {rightRailExpanded ? (
                  <ChevronRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                ) : (
                  <ChevronLeft className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                )}
              </button>
            </aside>
          )}

          {/* Right Slide-Over Tool Panel */}
          <AnimatePresence>
            {activeRightTool && (
              <motion.div
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 24 }}
                transition={{ duration: 0.16 }}
                className="absolute inset-y-0 right-0 z-30 flex w-80 max-w-full flex-col border-l border-border bg-card p-4 shadow-xl md:right-14"
              >
                <div className="flex items-center justify-between gap-2 border-b border-border pb-3">
                  <h2 className="text-base font-semibold leading-normal text-foreground">
                    {RIGHT_TOOLS.find((t) => t.id === activeRightTool)?.label ?? "Tool"}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveRightTool(null)}
                    aria-label="Close utility panel"
                    className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  </button>
                </div>
                <div className="mt-4 flex-1 overflow-y-auto">
                  {renderRightToolDrawerContent()}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Action Toast Feedback */}
        <AnimatePresence>
          {actionToast && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              role="status"
              className="fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium leading-normal text-foreground shadow-lg"
            >
              <CheckCircle2
                className="h-4 w-4 shrink-0 text-primary"
                strokeWidth={2}
                aria-hidden="true"
              />
              <span>{actionToast}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Send Email Modal */}
        <ModalDialog
          open={emailModalOpen}
          title={
            activeEmployee
              ? `Send Email to ${activeEmployee.personal.fullName}`
              : "Send Email"
          }
          onClose={() => setEmailModalOpen(false)}
        >
          {activeEmployee && (
            <div className="flex flex-col gap-3">
              <div className="rounded-xl bg-muted/60 px-3 py-2 text-sm leading-normal text-muted-foreground">
                To: <span className="font-semibold text-foreground">{activeEmployee.contact.email}</span>
              </div>
              <input
                type="text"
                value={emailSubject}
                onChange={(e) => setEmailSubject(e.target.value)}
                placeholder="Subject"
                aria-label="Email subject"
                className="min-h-11 rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              <textarea
                rows={4}
                value={emailBody}
                onChange={(e) => setEmailBody(e.target.value)}
                placeholder="Write your message..."
                aria-label="Email body"
                className="w-full rounded-xl border border-input bg-background p-3 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEmailModalOpen(false)}
                  className="inline-flex min-h-11 items-center rounded-full border border-border bg-background px-4 text-sm font-medium leading-normal text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSendEmailSubmit}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold leading-normal text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Send className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  <span>Send</span>
                </button>
              </div>
            </div>
          )}
        </ModalDialog>

        {/* Map Location Preview Modal */}
        <ModalDialog
          open={Boolean(mapPreview)}
          title={mapPreview?.label ?? "Location Preview"}
          onClose={() => setMapPreview(null)}
        >
          {mapPreview && (
            <div className="flex flex-col gap-4">
              <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-border bg-muted/40 p-8 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/15 text-primary">
                  <MapPin className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
                </span>
                <p className="text-base font-semibold leading-normal text-foreground">
                  {mapPreview.address}
                </p>
                <p className="text-sm leading-normal text-muted-foreground">
                  Verified postal coordinates on file for HR records.
                </p>
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setMapPreview(null)}
                  className="inline-flex min-h-11 items-center rounded-full bg-primary px-5 text-sm font-semibold leading-normal text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </ModalDialog>

        {/* Document Preview Modal */}
        <ModalDialog
          open={Boolean(previewDoc)}
          title={previewDoc?.title ?? "Document Preview"}
          onClose={() => setPreviewDoc(null)}
        >
          {previewDoc && (
            <div className="flex flex-col gap-4">
              <div className="rounded-2xl border border-border bg-muted/40 p-6">
                <div className="flex items-center justify-between gap-2">
                  <StatusBadge
                    label={previewDoc.category}
                    tone="secondary"
                  />
                  <span className="text-sm leading-normal text-muted-foreground">
                    {previewDoc.fileSize}
                  </span>
                </div>
                <p className="mt-4 text-base font-semibold leading-normal text-foreground">
                  {previewDoc.title}
                </p>
                <p className="mt-1 text-sm leading-normal text-muted-foreground">
                  Uploaded on {previewDoc.uploadedAt}
                </p>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    showFeedback(`Downloaded ${previewDoc.title}`);
                    setPreviewDoc(null);
                  }}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold leading-normal text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Download className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  <span>Download</span>
                </button>
              </div>
            </div>
          )}
        </ModalDialog>
      </div>
    </MotionConfig>
  );
}

export default EmployeeDetailWorkspace;
