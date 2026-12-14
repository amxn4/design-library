"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  ArrowLeft,
  Award,
  BookOpen,
  ChevronDown,
  ChevronsUpDown,
  ClipboardCheck,
  Code2,
  Compass,
  DollarSign,
  Eye,
  GitBranch,
  GraduationCap,
  Home,
  Lock,
  Menu,
  PenTool,
  Search,
  ShoppingBag,
  Users,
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
 * Course category identifiers used across sidebar shortcuts and filter tabs.
 */
export type InstructorCourseCategory =
  | "All Course"
  | "UI Design"
  | "Prototyping"
  | "UX Design"
  | "Webflow";

/**
 * Sidebar navigation item identifier.
 */
export type InstructorMenuId =
  | "dashboard"
  | "my-courses"
  | "private-class"
  | "quiz"
  | "students"
  | "payout";

/**
 * Instructor profile switcher option.
 */
export interface InstructorProfile {
  /** Unique profile identifier. */
  id: string;
  /** Instructor display name. */
  name: string;
  /** Instructor email address. */
  email: string;
  /** Studio or workspace role label. */
  workspaceLabel: string;
}

/**
 * Course catalog item displayed in the instructor dashboard.
 */
export interface InstructorCourseItem {
  /** Course catalog reference number (e.g. "42454"). */
  id: string;
  /** Course title. */
  title: string;
  /** Assigned course category. */
  category: Exclude<InstructorCourseCategory, "All Course">;
  /** Concise course summary. */
  description: string;
  /** Formatted sales count. */
  courseSell: string;
  /** Formatted total earnings string. */
  totalEarning: string;
  /** Formatted course views count. */
  courseViews: string;
}

/**
 * Props for the InstructorCourseDashboard component.
 */
export interface InstructorCourseDashboardProps {
  /** Available instructor profiles in the sidebar switcher. */
  profiles?: InstructorProfile[];
  /** Initial active profile ID. */
  defaultProfileId?: string;
  /** Initial active main menu section ID. */
  defaultMenuId?: InstructorMenuId;
  /** Initial active category filter tab. */
  defaultCategory?: InstructorCourseCategory;
  /** Course list rendered in the catalog. */
  courses?: InstructorCourseItem[];
  /** Top banner heading. */
  bannerTitle?: string;
  /** Top banner supporting message. */
  bannerDescription?: string;
  /** Optional class name on the outer shell. */
  className?: string;
  /** Fired when a course card is selected. */
  onSelectCourse?: (course: InstructorCourseItem) => void;
  /** Fired when the active category filter changes. */
  onCategoryChange?: (category: InstructorCourseCategory) => void;
  /** Fired when a main menu item is clicked. */
  onMenuChange?: (menuId: InstructorMenuId) => void;
  /** Fired when the top breadcrumb back button is clicked. */
  onBack?: () => void;
}

const DEFAULT_PROFILES: InstructorProfile[] = [
  {
    id: "prof-1",
    name: "Fakhri Naufal",
    email: "naufal@gmail.com",
    workspaceLabel: "Design Studio",
  },
  {
    id: "prof-2",
    name: "Fakhri Naufal",
    email: "team@naufalstudio.co",
    workspaceLabel: "Agency Cohort",
  },
];

const DEFAULT_COURSES: InstructorCourseItem[] = [
  {
    id: "42454",
    title: "Tips & Trick UI Design",
    category: "UI Design",
    description:
      "Build readable product interfaces with consistent spacing, clear type hierarchy, and accessible contrast across desktop and mobile screens.",
    courseSell: "2,424",
    totalEarning: "$12,353.00",
    courseViews: "5,632",
  },
  {
    id: "3156",
    title: "Become Advance Prototyping",
    category: "Prototyping",
    description:
      "Create clickable product prototypes that stakeholders and test users can walk through like a finished web or mobile application.",
    courseSell: "754",
    totalEarning: "$5,252.52",
    courseViews: "2,863",
  },
  {
    id: "5875",
    title: "Best Practices for UX Design",
    category: "UX Design",
    description:
      "Structure complex B2B workflows, information architecture, and onboarding flows for SaaS products and internal operations tools.",
    courseSell: "564",
    totalEarning: "$5,252.52",
    courseViews: "1,946",
  },
  {
    id: "6544",
    title: "Create Portfolio Website with Webflow",
    category: "Webflow",
    description:
      "Build a responsive portfolio website in Webflow from scratch or adapt production layouts with reusable CMS collections.",
    courseSell: "412",
    totalEarning: "$3,890.00",
    courseViews: "1,520",
  },
];

const MAIN_MENU_ITEMS: Array<{ id: InstructorMenuId; label: string }> = [
  { id: "dashboard", label: "Dashboard" },
  { id: "my-courses", label: "My Courses" },
  { id: "private-class", label: "Private Class" },
  { id: "quiz", label: "Quiz" },
  { id: "students", label: "Students" },
  { id: "payout", label: "Payout" },
];

const CATEGORY_TABS: InstructorCourseCategory[] = [
  "All Course",
  "UI Design",
  "Prototyping",
  "UX Design",
  "Webflow",
];

const SIDEBAR_CATEGORY_ITEMS: Array<
  Exclude<InstructorCourseCategory, "All Course">
> = ["UI Design", "Prototyping", "UX Design", "Webflow"];

function renderMenuIcon(id: InstructorMenuId) {
  switch (id) {
    case "dashboard":
      return <Home className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "my-courses":
      return <GraduationCap className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "private-class":
      return <Lock className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "quiz":
      return <ClipboardCheck className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "students":
      return <Users className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "payout":
      return <Wallet className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />;
  }
}

function renderCategoryIcon(category: Exclude<InstructorCourseCategory, "All Course">) {
  switch (category) {
    case "UI Design":
      return <PenTool className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "Prototyping":
      return <GitBranch className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "UX Design":
      return <Compass className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "Webflow":
      return <Code2 className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />;
  }
}

function getCategoryBadgeClasses(
  category: Exclude<InstructorCourseCategory, "All Course">
): string {
  switch (category) {
    case "UI Design":
      return "border-primary/30 bg-primary/10 text-foreground";
    case "Prototyping":
      return "border-border bg-secondary text-secondary-foreground";
    case "UX Design":
      return "border-border bg-accent text-accent-foreground";
    case "Webflow":
      return "border-border bg-muted text-foreground";
  }
}

/**
 * Instructor course catalog and earnings workspace featuring a collapsible sidebar,
 * profile switcher, live search, category filter tabs, and course performance cards.
 */
export function InstructorCourseDashboard({
  profiles = DEFAULT_PROFILES,
  defaultProfileId = "prof-1",
  defaultMenuId = "my-courses",
  defaultCategory = "All Course",
  courses = DEFAULT_COURSES,
  bannerTitle = "Become a Top Instructor",
  bannerDescription = "Your course sales and completion ratings are rising. Keep publishing practical lessons to qualify for featured instructor placement.",
  className,
  onSelectCourse,
  onCategoryChange,
  onMenuChange,
  onBack,
}: InstructorCourseDashboardProps) {
  const layoutPrefix = useId();
  const searchInputId = useId();
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const [activeProfileId, setActiveProfileId] = useState(defaultProfileId);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [activeMenuId, setActiveMenuId] = useState<InstructorMenuId>(defaultMenuId);
  const [activeCategory, setActiveCategory] =
    useState<InstructorCourseCategory>(defaultCategory);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);

  const [mainMenuExpanded, setMainMenuExpanded] = useState(true);
  const [categoriesExpanded, setCategoriesExpanded] = useState(true);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const activeProfile =
    profiles.find((p) => p.id === activeProfileId) ?? profiles[0] ?? DEFAULT_PROFILES[0];

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileDrawerOpen(false);
        setProfileMenuOpen(false);
        return;
      }
      if (
        event.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA" &&
        document.activeElement?.tagName !== "SELECT"
      ) {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const filteredCourses = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return courses.filter((course) => {
      const matchesCategory =
        activeCategory === "All Course" || course.category === activeCategory;
      if (!matchesCategory) return false;
      if (!query) return true;
      return (
        course.title.toLowerCase().includes(query) ||
        course.id.toLowerCase().includes(query) ||
        course.category.toLowerCase().includes(query) ||
        course.description.toLowerCase().includes(query)
      );
    });
  }, [courses, activeCategory, searchQuery]);

  const handleSelectCategory = (category: InstructorCourseCategory) => {
    setActiveCategory(category);
    setActiveMenuId("my-courses");
    setMobileDrawerOpen(false);
    onCategoryChange?.(category);
  };

  const handleSelectMenu = (menuId: InstructorMenuId) => {
    setActiveMenuId(menuId);
    setMobileDrawerOpen(false);
    onMenuChange?.(menuId);
  };

  const handleResetToAll = () => {
    setActiveCategory("All Course");
    setActiveMenuId("my-courses");
    setSearchQuery("");
    onCategoryChange?.("All Course");
    onBack?.();
  };

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col gap-5 p-4">
      {/* Profile Switcher */}
      <div className="relative">
        <button
          type="button"
          onClick={() => setProfileMenuOpen((prev) => !prev)}
          aria-expanded={profileMenuOpen}
          className="flex min-h-11 w-full items-center justify-between gap-3 rounded-2xl border border-border bg-background p-3 text-left transition-colors hover:bg-muted/50 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <BookOpen className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold leading-normal text-foreground">
                {activeProfile.name}
              </p>
              <p className="truncate text-sm leading-normal text-muted-foreground">
                {activeProfile.email}
              </p>
            </div>
          </div>
          <ChevronsUpDown
            className="h-4 w-4 shrink-0 text-muted-foreground"
            strokeWidth={2}
            aria-hidden="true"
          />
        </button>

        <AnimatePresence>
          {profileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.14 }}
              className="absolute left-0 right-0 z-20 mt-2 rounded-2xl border border-border bg-popover p-1.5 text-popover-foreground shadow-md"
            >
              {profiles.map((profile) => {
                const isSelected = profile.id === activeProfile.id;
                return (
                  <button
                    key={profile.id}
                    type="button"
                    onClick={() => {
                      setActiveProfileId(profile.id);
                      setProfileMenuOpen(false);
                    }}
                    className={cn(
                      "flex min-h-11 w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                      isSelected
                        ? "bg-accent font-medium text-accent-foreground"
                        : "text-foreground hover:bg-muted"
                    )}
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium">{profile.workspaceLabel}</p>
                      <p className="truncate text-sm text-muted-foreground">
                        {profile.email}
                      </p>
                    </div>
                  </button>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Live Search */}
      <div className="relative">
        <label htmlFor={searchInputId} className="sr-only">
          Search courses
        </label>
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
          strokeWidth={2}
          aria-hidden="true"
        />
        <input
          ref={searchInputRef}
          id={searchInputId}
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search"
          className="min-h-11 w-full rounded-xl border border-input bg-background py-2 pl-10 pr-12 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        />
        {searchQuery ? (
          <button
            type="button"
            onClick={() => setSearchQuery("")}
            aria-label="Clear course search"
            className="absolute right-1.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          </button>
        ) : (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded-md border border-border bg-muted px-2 py-0.5 text-sm font-medium leading-normal text-muted-foreground"
          >
            /
          </span>
        )}
      </div>

      {/* Main Menu */}
      <div className="space-y-1.5">
        <button
          type="button"
          onClick={() => setMainMenuExpanded((prev) => !prev)}
          aria-expanded={mainMenuExpanded}
          className="flex min-h-11 w-full items-center justify-between rounded-xl px-2 text-sm font-medium leading-normal text-muted-foreground transition-colors hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <span>Main Menu</span>
          <ChevronDown
            className={cn(
              "h-4 w-4 transition-transform",
              mainMenuExpanded ? "rotate-180" : "rotate-0"
            )}
            strokeWidth={2}
            aria-hidden="true"
          />
        </button>

        <AnimatePresence initial={false}>
          {mainMenuExpanded && (
            <motion.nav
              aria-label="Instructor main menu"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-1 overflow-hidden"
            >
              {MAIN_MENU_ITEMS.map((item) => {
                const isActive = activeMenuId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectMenu(item.id)}
                    className={cn(
                      "relative flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                      isActive
                        ? "text-primary-foreground"
                        : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                    )}
                  >
                    {isActive && (
                      <motion.span
                        layoutId={`${layoutPrefix}-sidebar-active`}
                        transition={{ type: "spring", stiffness: 360, damping: 30 }}
                        className="absolute inset-0 rounded-xl bg-primary"
                      />
                    )}
                    <span className="relative z-10 flex items-center gap-3">
                      {renderMenuIcon(item.id)}
                      <span>{item.label}</span>
                    </span>
                  </button>
                );
              })}
            </motion.nav>
          )}
        </AnimatePresence>
      </div>

      {/* Category Shortcuts */}
      <div className="space-y-1.5 border-t border-border pt-4">
        <button
          type="button"
          onClick={() => setCategoriesExpanded((prev) => !prev)}
          aria-expanded={categoriesExpanded}
          className="flex min-h-11 w-full items-center justify-between rounded-xl px-2 text-sm font-medium leading-normal text-muted-foreground transition-colors hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <span>My Courses</span>
          <ChevronDown
            className={cn(
              "h-4 w-4 transition-transform",
              categoriesExpanded ? "rotate-180" : "rotate-0"
            )}
            strokeWidth={2}
            aria-hidden="true"
          />
        </button>

        <AnimatePresence initial={false}>
          {categoriesExpanded && (
            <motion.nav
              aria-label="Course category shortcuts"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-1 overflow-hidden"
            >
              {SIDEBAR_CATEGORY_ITEMS.map((category) => {
                const isSelected =
                  activeMenuId === "my-courses" && activeCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => handleSelectCategory(category)}
                    className={cn(
                      "flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                      isSelected
                        ? "bg-accent text-accent-foreground"
                        : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                    )}
                  >
                    {renderCategoryIcon(category)}
                    <span>{category}</span>
                  </button>
                );
              })}
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
    </div>
  );

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={cn(
          "relative flex w-full flex-col overflow-hidden rounded-3xl border border-border bg-card text-card-foreground shadow-sm lg:flex-row",
          className
        )}
      >
        {/* Mobile Header Bar */}
        <div className="flex items-center justify-between border-b border-border bg-card px-4 py-3 lg:hidden">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <BookOpen className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-base font-semibold leading-normal text-foreground">
                {activeProfile.name}
              </p>
              <p className="truncate text-sm leading-normal text-muted-foreground">
                My Courses
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMobileDrawerOpen(true)}
            aria-label="Open instructor navigation menu"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-border bg-background text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <Menu className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
          </button>
        </div>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileDrawerOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex bg-background/80 backdrop-blur-sm lg:hidden"
              onClick={() => setMobileDrawerOpen(false)}
            >
              <motion.aside
                aria-label="Instructor sidebar navigation"
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ type: "spring", stiffness: 320, damping: 32 }}
                onClick={(e) => e.stopPropagation()}
                className="h-full w-72 max-w-full overflow-y-auto border-r border-border bg-card shadow-md"
              >
                <div className="flex items-center justify-between border-b border-border px-4 py-3">
                  <span className="text-base font-semibold leading-normal text-foreground">
                    Instructor Menu
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileDrawerOpen(false)}
                    aria-label="Close instructor navigation menu"
                    className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <X className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
                  </button>
                </div>
                {renderSidebarContent()}
              </motion.aside>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Desktop Sidebar */}
        <aside
          aria-label="Instructor workspace sidebar"
          className="hidden w-72 shrink-0 border-r border-border bg-card lg:block"
        >
          {renderSidebarContent()}
        </aside>

        {/* Main Content */}
        <div className="min-w-0 flex-1 bg-background p-4 sm:p-6">
          {/* Top Breadcrumb Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
            <button
              type="button"
              onClick={handleResetToAll}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl px-2 py-1.5 text-base font-semibold leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
              <span>My Course</span>
            </button>

            <span className="rounded-full border border-border bg-muted px-3 py-1 text-sm font-medium leading-normal text-muted-foreground">
              {filteredCourses.length}{" "}
              {filteredCourses.length === 1 ? "course" : "courses"}
            </span>
          </div>

          {activeMenuId === "my-courses" ? (
            <div className="mt-5 space-y-5">
              {/* Top Instructor Banner */}
              <div className="relative overflow-hidden rounded-2xl border border-primary/20 bg-gradient-to-r from-primary via-primary/90 to-primary/75 p-6 text-primary-foreground shadow-sm">
                <div className="relative z-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="max-w-xl">
                    <h2 className="text-xl font-semibold leading-normal tracking-tight sm:text-2xl">
                      {bannerTitle}
                    </h2>
                    <p className="mt-1 text-sm leading-normal text-primary-foreground/85 sm:text-base">
                      {bannerDescription}
                    </p>
                  </div>
                  <div className="inline-flex shrink-0 items-center gap-2 self-start rounded-xl border border-primary-foreground/20 bg-primary-foreground/10 px-4 py-2 text-sm font-medium leading-normal text-primary-foreground sm:self-center">
                    <Award className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                    <span>Top 5% Rating</span>
                  </div>
                </div>
              </div>

              {/* Category Filter Tabs */}
              <div
                role="tablist"
                aria-label="Filter courses by category"
                className="flex flex-wrap items-center gap-2 border-b border-border pb-1"
              >
                {CATEGORY_TABS.map((category) => {
                  const isActive = activeCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => handleSelectCategory(category)}
                      className={cn(
                        "relative inline-flex min-h-11 items-center rounded-xl px-3.5 py-2 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                        isActive
                          ? "text-foreground"
                          : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                      )}
                    >
                      <span>{category}</span>
                      {isActive && (
                        <motion.span
                          layoutId={`${layoutPrefix}-course-tab`}
                          transition={{ type: "spring", stiffness: 380, damping: 30 }}
                          className="absolute inset-x-2 -bottom-1 h-0.5 rounded-full bg-foreground"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Course Cards */}
              <div className="space-y-4">
                <AnimatePresence initial={false} mode="popLayout">
                  {filteredCourses.length > 0 ? (
                    filteredCourses.map((course) => {
                      const isSelected = selectedCourseId === course.id;
                      return (
                        <motion.article
                          key={course.id}
                          layout
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -8 }}
                          transition={{ duration: 0.18 }}
                          whileHover={{ y: -2 }}
                          onClick={() => {
                            setSelectedCourseId(course.id);
                            onSelectCourse?.(course);
                          }}
                          className={cn(
                            "cursor-pointer rounded-2xl border bg-card p-5 text-card-foreground transition-colors",
                            isSelected
                              ? "border-primary shadow-sm"
                              : "border-border hover:border-foreground/30"
                          )}
                        >
                          <div className="flex flex-wrap items-center gap-3">
                            <h3 className="text-lg font-semibold leading-normal text-foreground">
                              <span className="text-muted-foreground">#{course.id}</span>
                              {" - "}
                              {course.title}
                            </h3>
                            <span
                              className={cn(
                                "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-sm font-medium leading-normal",
                                getCategoryBadgeClasses(course.category)
                              )}
                            >
                              {renderCategoryIcon(course.category)}
                              <span>{course.category}</span>
                            </span>
                          </div>

                          <p className="mt-2.5 text-sm leading-normal text-muted-foreground sm:text-base">
                            {course.description}
                          </p>

                          <div className="mt-4 flex flex-wrap items-center gap-3">
                            <div className="inline-flex items-center gap-2 rounded-xl border border-border bg-muted/40 px-3 py-2 text-sm leading-normal text-muted-foreground">
                              <ShoppingBag
                                className="h-4 w-4 shrink-0"
                                strokeWidth={2}
                                aria-hidden="true"
                              />
                              <span>Course Sell:</span>
                              <span className="font-semibold text-foreground">
                                {course.courseSell}
                              </span>
                            </div>

                            <div className="inline-flex items-center gap-2 rounded-xl border border-border bg-muted/40 px-3 py-2 text-sm leading-normal text-muted-foreground">
                              <DollarSign
                                className="h-4 w-4 shrink-0"
                                strokeWidth={2}
                                aria-hidden="true"
                              />
                              <span>Total Earning:</span>
                              <span className="font-semibold text-foreground">
                                {course.totalEarning}
                              </span>
                            </div>

                            <div className="inline-flex items-center gap-2 rounded-xl border border-border bg-muted/40 px-3 py-2 text-sm leading-normal text-muted-foreground">
                              <Eye
                                className="h-4 w-4 shrink-0"
                                strokeWidth={2}
                                aria-hidden="true"
                              />
                              <span>Course Views:</span>
                              <span className="font-semibold text-foreground">
                                {course.courseViews}
                              </span>
                            </div>
                          </div>
                        </motion.article>
                      );
                    })
                  ) : (
                    <motion.div
                      key="empty-courses"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="rounded-2xl border border-border bg-muted/30 p-8 text-center"
                    >
                      <p className="text-base font-medium leading-normal text-foreground">
                        No courses match your search
                      </p>
                      <p className="mt-1 text-sm leading-normal text-muted-foreground">
                        Try clearing your search query or switching back to All Course.
                      </p>
                      <button
                        type="button"
                        onClick={handleResetToAll}
                        className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-primary px-4 py-2 text-sm font-medium leading-normal text-primary-foreground transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      >
                        Show all courses
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          ) : (
            <div className="mt-6 rounded-2xl border border-border bg-muted/30 p-6">
              <h2 className="text-xl font-semibold leading-normal text-foreground">
                {MAIN_MENU_ITEMS.find((m) => m.id === activeMenuId)?.label}
              </h2>
              <p className="mt-1 text-sm leading-normal text-muted-foreground">
                This instructor section summarizes activity outside your published course list. Switch back to My Courses to manage catalog items and earnings.
              </p>
              <button
                type="button"
                onClick={() => handleSelectMenu("my-courses")}
                className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-medium leading-normal text-primary-foreground transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <GraduationCap className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                <span>Open My Courses</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </MotionConfig>
  );
}
