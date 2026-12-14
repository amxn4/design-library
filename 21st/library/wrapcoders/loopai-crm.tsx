import * as React from "react";
import {
  Search,
  Plus,
  Filter,
  Star,
  Mail,
  ExternalLink,
  Bot,
  Send,
  Sparkles,
  Building2,
  DollarSign,
  Briefcase,
  CheckCircle2,
  Clock,
  TrendingUp,
  X,
  UserPlus,
  ArrowUpRight,
  ShieldCheck,
  Check,
  Layers,
} from "lucide-react";

export type ClientPlatform = "Upwork" | "Freelancer" | "Fiverr";

export interface Client {
  id: string;
  name: string;
  role: string;
  company: string;
  avatarUrl?: string;
  source: ClientPlatform;
  sector: string;
  budget: number;
  activeContracts: number;
  email: string;
  isStarred?: boolean;
  status?: "active" | "negotiation" | "completed";
}

export interface LoopAiCrmProps {
  className?: string;
  initialClients?: Client[];
  initialActiveTab?: string;
  referralUrl?: string;
  onAddClient?: (client: Omit<Client, "id">) => void;
  onClientClick?: (client: Client) => void;
}

const DEFAULT_REFERRAL_URL = "https://21st.dev/?ref=mdruhulhasan";

export const DEFAULT_CLIENTS: Client[] = [
  {
    id: "c-1",
    name: "Sophie Turner",
    role: "Chief Product Officer",
    company: "Nexus Labs",
    source: "Upwork",
    sector: "Fintech",
    budget: 45000,
    activeContracts: 2,
    email: "sophie.turner@nexuslabs.io",
    isStarred: true,
    status: "active",
  },
  {
    id: "c-2",
    name: "Chloe Anderson",
    role: "VP of Marketing",
    company: "HyperScale",
    source: "Freelancer",
    sector: "E-commerce",
    budget: 32000,
    activeContracts: 1,
    email: "chloe@hyperscale.co",
    isStarred: false,
    status: "active",
  },
  {
    id: "c-3",
    name: "Isabella Hart",
    role: "Operations Director",
    company: "SkyLine Media",
    source: "Fiverr",
    sector: "Creative Tech",
    budget: 18500,
    activeContracts: 1,
    email: "isabella@skylinemedia.agency",
    isStarred: true,
    status: "active",
  },
  {
    id: "c-4",
    name: "Samuel Thompson",
    role: "Head of Engineering",
    company: "Quantum Leap",
    source: "Upwork",
    sector: "AI Infrastructure",
    budget: 62000,
    activeContracts: 3,
    email: "s.thompson@quantumleap.ai",
    isStarred: true,
    status: "active",
  },
  {
    id: "c-5",
    name: "Michael Anderson",
    role: "Founder & CEO",
    company: "Apex Dynamics",
    source: "Freelancer",
    sector: "SaaS",
    budget: 28000,
    activeContracts: 1,
    email: "michael@apexdynamics.dev",
    isStarred: false,
    status: "active",
  },
  {
    id: "c-6",
    name: "David Johnson",
    role: "Managing Partner",
    company: "Beacon Ventures",
    source: "Upwork",
    sector: "Enterprise",
    budget: 75000,
    activeContracts: 2,
    email: "david@beaconvc.com",
    isStarred: false,
    status: "active",
  },
  {
    id: "c-7",
    name: "Madeline Brooks",
    role: "Creative Lead",
    company: "Horizon Studio",
    source: "Fiverr",
    sector: "Media & Design",
    budget: 14000,
    activeContracts: 1,
    email: "m.brooks@horizonstudio.design",
    isStarred: false,
    status: "negotiation",
  },
  {
    id: "c-8",
    name: "Christopher Brown",
    role: "Chief Technology Officer",
    company: "Vector Systems",
    source: "Upwork",
    sector: "Cybersecurity",
    budget: 54000,
    activeContracts: 2,
    email: "cbrown@vectorsystems.io",
    isStarred: false,
    status: "active",
  },
  {
    id: "c-9",
    name: "Daniel Martinez",
    role: "Growth Manager",
    company: "Pulse Global",
    source: "Freelancer",
    sector: "Logistics",
    budget: 24500,
    activeContracts: 1,
    email: "dmartinez@pulseglobal.net",
    isStarred: false,
    status: "negotiation",
  },
  {
    id: "c-10",
    name: "Victoria Lane",
    role: "Product Strategy Lead",
    company: "Solace Health",
    source: "Upwork",
    sector: "HealthTech",
    budget: 39000,
    activeContracts: 1,
    email: "victoria.lane@solacehealth.org",
    isStarred: true,
    status: "active",
  },
  {
    id: "c-11",
    name: "Matthew Garcia",
    role: "Technical Director",
    company: "OmniCore",
    source: "Upwork",
    sector: "Cloud Solutions",
    budget: 48000,
    activeContracts: 2,
    email: "mgarcia@omnicore.cloud",
    isStarred: false,
    status: "active",
  },
  {
    id: "c-12",
    name: "Olivia Scott",
    role: "Design Systems Lead",
    company: "Prism Creative",
    source: "Freelancer",
    sector: "UI & UX",
    budget: 22000,
    activeContracts: 1,
    email: "olivia@prismcreative.co",
    isStarred: false,
    status: "negotiation",
  },
  {
    id: "c-13",
    name: "Liam Wright",
    role: "Full Stack Specialist",
    company: "DevSphere",
    source: "Freelancer",
    sector: "Developer Tools",
    budget: 31000,
    activeContracts: 1,
    email: "liam@devsphere.io",
    isStarred: false,
    status: "negotiation",
  },
  {
    id: "c-14",
    name: "Nathan Reed",
    role: "Solutions Architect",
    company: "CloudForge",
    source: "Upwork",
    sector: "DevOps",
    budget: 58000,
    activeContracts: 2,
    email: "nathan.reed@cloudforge.tech",
    isStarred: false,
    status: "negotiation",
  },
];

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

function getPlatformBadgeStyle(platform: ClientPlatform): string {
  switch (platform) {
    case "Upwork":
      return "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20";
    case "Freelancer":
      return "bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20";
    case "Fiverr":
      return "bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/20";
    default:
      return "bg-muted text-muted-foreground border-border";
  }
}

export function LoopAiCrm({
  className = "",
  initialClients = DEFAULT_CLIENTS,
  initialActiveTab = "Clients",
  referralUrl = DEFAULT_REFERRAL_URL,
  onAddClient,
  onClientClick,
}: LoopAiCrmProps) {
  const [clients, setClients] = React.useState<Client[]>(initialClients);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [selectedPlatform, setSelectedPlatform] = React.useState<string>("All");
  const [activeNavTab, setActiveNavTab] = React.useState(initialActiveTab);
  const [selectedClient, setSelectedClient] = React.useState<Client | null>(null);

  // Email modal state
  const [emailModalClient, setEmailModalClient] = React.useState<Client | null>(null);
  const [emailSubject, setEmailSubject] = React.useState("");
  const [emailBody, setEmailBody] = React.useState("");
  const [emailSentToast, setEmailSentToast] = React.useState(false);

  // Add client modal state
  const [isAddModalOpen, setIsAddModalOpen] = React.useState(false);
  const [newClientName, setNewClientName] = React.useState("");
  const [newClientRole, setNewClientRole] = React.useState("");
  const [newClientCompany, setNewClientCompany] = React.useState("");
  const [newClientPlatform, setNewClientPlatform] = React.useState<ClientPlatform>("Upwork");
  const [newClientSector, setNewClientSector] = React.useState("");
  const [newClientBudget, setNewClientBudget] = React.useState("35000");
  const [newClientEmail, setNewClientEmail] = React.useState("");

  // AI Assistant state
  const [assistantInput, setAssistantInput] = React.useState("");
  const [assistantMessages, setAssistantMessages] = React.useState<
    Array<{ id: string; role: "assistant" | "user"; text: string; time: string }>
  >([
    {
      id: "m-1",
      role: "assistant",
      text: "I analyzed your 14 connected client pipelines. Upwork clients have 100% on-time milestone sign-offs. 3 contract renewals are pending follow-up this week.",
      time: "Just now",
    },
  ]);
  const [isAssistantThinking, setIsAssistantThinking] = React.useState(false);

  // Filter clients
  const filteredClients = React.useMemo(() => {
    return clients.filter((client) => {
      const matchesSearch =
        searchQuery.trim() === "" ||
        client.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        client.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
        client.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
        client.sector.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesPlatform =
        selectedPlatform === "All" || client.source.toLowerCase() === selectedPlatform.toLowerCase();

      return matchesSearch && matchesPlatform;
    });
  }, [clients, searchQuery, selectedPlatform]);

  // Platform counts
  const platformCounts = React.useMemo(() => {
    const upwork = clients.filter((c) => c.source === "Upwork").length;
    const freelancer = clients.filter((c) => c.source === "Freelancer").length;
    const fiverr = clients.filter((c) => c.source === "Fiverr").length;
    return { upwork, freelancer, fiverr, total: clients.length };
  }, [clients]);

  // Contracts metrics
  const signedContractsCount = 9;
  const ongoingNegotiationsCount = 5;
  const totalAgreements = signedContractsCount + ongoingNegotiationsCount;
  const signedPercentage = Math.round((signedContractsCount / totalAgreements) * 100);

  const toggleStar = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setClients((prev) =>
      prev.map((c) => (c.id === id ? { ...c, isStarred: !c.isStarred } : c))
    );
    if (selectedClient?.id === id) {
      setSelectedClient((prev) => (prev ? { ...prev, isStarred: !prev.isStarred } : null));
    }
  };

  const handleOpenEmail = (client: Client, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setEmailModalClient(client);
    setEmailSubject(`Project Update: ${client.company} Milestone Review`);
    setEmailBody(
      `Hi ${client.name.split(" ")[0]},\n\nI wanted to share our milestone progress for this cycle. All deliverables are on schedule.\n\nBest regards,\nLoopAI CRM Team`
    );
  };

  const handleSendEmail = (e: React.FormEvent) => {
    e.preventDefault();
    setEmailModalClient(null);
    setEmailSentToast(true);
    setTimeout(() => setEmailSentToast(false), 3500);
  };

  const handleCreateClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClientName.trim() || !newClientCompany.trim()) return;

    const newClient: Client = {
      id: `c-${Date.now()}`,
      name: newClientName.trim(),
      role: newClientRole.trim() || "Account Lead",
      company: newClientCompany.trim(),
      avatarUrl: undefined,
      source: newClientPlatform,
      sector: newClientSector.trim() || "Technology",
      budget: Number(newClientBudget) || 30000,
      activeContracts: 1,
      email: newClientEmail.trim() || `${newClientName.toLowerCase().replace(/\s+/g, ".")}@example.com`,
      isStarred: false,
      status: "active",
    };

    setClients((prev) => [newClient, ...prev]);
    if (onAddClient) onAddClient(newClient);

    // Reset form
    setNewClientName("");
    setNewClientRole("");
    setNewClientCompany("");
    setNewClientSector("");
    setNewClientBudget("35000");
    setNewClientEmail("");
    setIsAddModalOpen(false);
  };

  const handleAssistantAction = (actionPrompt: string) => {
    setAssistantInput("");
    const userMsg = {
      id: `usr-${Date.now()}`,
      role: "user" as const,
      text: actionPrompt,
      time: "Just now",
    };

    setAssistantMessages((prev) => [...prev, userMsg]);
    setIsAssistantThinking(true);

    setTimeout(() => {
      let reply = "";
      if (actionPrompt.includes("Improve Relationships")) {
        reply =
          "Focus on 3 accounts: Madeline Brooks, Daniel Martinez, and Liam Wright have contracts in negotiation. Reaching out with milestone deliverables reduces renewal friction by 35%.";
      } else if (actionPrompt.includes("Find new Clients")) {
        reply =
          "Upwork leads in enterprise conversions (58% of budget). Recommend expanding search filters in Fintech and AI Infrastructure to source 4 high-match prospects.";
      } else {
        reply =
          "Pipeline analysis indicates $475,000 total client budget with 9 active signed contracts. Average turnaround time is 14 days across all sources.";
      }

      setAssistantMessages((prev) => [
        ...prev,
        {
          id: `asst-${Date.now()}`,
          role: "assistant" as const,
          text: reply,
          time: "Just now",
        },
      ]);
      setIsAssistantThinking(false);
    }, 700);
  };

  const handleSendAssistantInput = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assistantInput.trim()) return;
    const text = assistantInput.trim();
    handleAssistantAction(text);
  };

  return (
    <div
      className={`w-full bg-background text-foreground rounded-2xl border border-border shadow-sm overflow-hidden flex flex-col ${className}`}
    >
      {/* Toast Notification */}
      {emailSentToast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 bg-foreground text-background px-4 py-3 rounded-xl shadow-lg border border-border">
          <CheckCircle2 className="w-5 h-5 text-emerald-500" />
          <p className="text-sm font-medium">Message sent to client successfully.</p>
        </div>
      )}

      {/* Top Header */}
      <header className="border-b border-border bg-card px-4 lg:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
        {/* Left: Branding & Platform Badges */}
        <div className="flex flex-wrap items-center gap-3 md:gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary font-bold shadow-xs">
              <Layers className="w-5 h-5 text-primary" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-semibold text-base tracking-tight text-foreground">LoopAI</span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded-md bg-muted text-muted-foreground border border-border">
                  CRM
                </span>
              </div>
            </div>
          </div>

          <div className="h-5 w-px bg-border hidden sm:block" />

          {/* Connected Platform Badges */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedPlatform("Upwork")}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border transition-colors duration-150 ${
                selectedPlatform === "Upwork"
                  ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border-emerald-500/40"
                  : "bg-muted/60 text-muted-foreground border-border hover:bg-muted hover:text-foreground"
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span>Upwork</span>
              <span className="text-[11px] font-semibold opacity-70">({platformCounts.upwork})</span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedPlatform("Freelancer")}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border transition-colors duration-150 ${
                selectedPlatform === "Freelancer"
                  ? "bg-sky-500/20 text-sky-600 dark:text-sky-400 border-sky-500/40"
                  : "bg-muted/60 text-muted-foreground border-border hover:bg-muted hover:text-foreground"
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-sky-500" />
              <span>Freelancer</span>
              <span className="text-[11px] font-semibold opacity-70">({platformCounts.freelancer})</span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedPlatform("Fiverr")}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border transition-colors duration-150 ${
                selectedPlatform === "Fiverr"
                  ? "bg-teal-500/20 text-teal-600 dark:text-teal-400 border-teal-500/40"
                  : "bg-muted/60 text-muted-foreground border-border hover:bg-muted hover:text-foreground"
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-teal-500" />
              <span>Fiverr</span>
              <span className="text-[11px] font-semibold opacity-70">({platformCounts.fiverr})</span>
            </button>

            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              aria-label="Connect new platform"
              title="Connect new platform"
              className="w-6 h-6 rounded-full border border-dashed border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:border-foreground/40 transition-colors duration-150"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Right: Actions, Search & 21st Referral Badge */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* High-visibility Referral Badge in Header */}
          <a
            href={referralUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-primary/10 text-primary border border-primary/25 hover:bg-primary/20 transition-colors duration-150"
            title="Explore production components on 21st.dev"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>21st.dev Component</span>
            <ExternalLink className="w-3 h-3 opacity-70" />
          </a>

          {/* Quick Search */}
          <div className="relative min-w-[180px] sm:min-w-[220px]">
            <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search clients..."
              className="w-full h-9 pl-9 pr-8 text-xs bg-muted/50 rounded-lg border border-border focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:border-primary text-foreground placeholder:text-muted-foreground transition-colors duration-150"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Add Client Primary Button */}
          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="h-9 px-3.5 rounded-lg bg-primary text-primary-foreground font-medium text-xs flex items-center gap-1.5 hover:opacity-90 active:scale-[0.98] transition-transform duration-150 shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Client</span>
          </button>
        </div>
      </header>

      {/* Navigation Sub-bar */}
      <div className="border-b border-border bg-card/60 px-4 lg:px-6 py-2 flex flex-wrap items-center justify-between gap-3">
        {/* Navigation Tabs */}
        <nav className="flex items-center gap-1 text-xs">
          {["Overview", "Clients", "Projects", "Inbox", "Analytics"].map((tab) => {
            const isActive = activeNavTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveNavTab(tab)}
                className={`px-3 py-1.5 rounded-md font-medium transition-colors duration-150 ${
                  isActive
                    ? "bg-muted text-foreground font-semibold shadow-xs"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                }`}
              >
                {tab}
                {tab === "Clients" && (
                  <span className="ml-1.5 px-1.5 py-0.2 rounded-full text-[10px] bg-primary/15 text-primary font-semibold">
                    {clients.length}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* View Indicator */}
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>Active filter:</span>
          <span className="font-semibold text-foreground">
            {selectedPlatform === "All" ? "All Platforms" : selectedPlatform}
          </span>
          <span className="text-muted-foreground">({filteredClients.length} clients)</span>
        </div>
      </div>

      {/* Filter Bar & Controls */}
      <div className="px-4 lg:px-6 py-3.5 border-b border-border/80 flex flex-wrap items-center justify-between gap-3 bg-muted/20">
        <div>
          <h1 className="text-base font-semibold tracking-tight text-foreground">Manage Clients</h1>
          <p className="text-xs text-muted-foreground">
            Monitor client engagements, ongoing contracts, and platform pipelines.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5">
          {["All", "Freelancer", "Fiverr", "Upwork"].map((platform) => {
            const count =
              platform === "All"
                ? clients.length
                : clients.filter((c) => c.source.toLowerCase() === platform.toLowerCase()).length;
            const isSelected = selectedPlatform === platform;

            return (
              <button
                key={platform}
                type="button"
                onClick={() => setSelectedPlatform(platform)}
                className={`px-3 py-1 rounded-lg text-xs font-medium border transition-colors duration-150 ${
                  isSelected
                    ? "bg-foreground text-background border-foreground font-semibold"
                    : "bg-card text-muted-foreground border-border hover:text-foreground hover:bg-muted"
                }`}
              >
                {platform === "All" ? "All Clients" : platform}
                <span className="ml-1.5 opacity-70">({count})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Workspace Body */}
      <div className="p-4 lg:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Client Grid & Active Spotlight (8 cols on lg) */}
        <div className="lg:col-span-8 flex flex-col gap-5">
          {/* Active Client Spotlight Banner (if selected) */}
          {selectedClient && (
            <div className="p-4 rounded-xl border border-primary/30 bg-primary/5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="relative">
                  {selectedClient.avatarUrl ? (
                    <img
                      src={selectedClient.avatarUrl}
                      alt={selectedClient.name}
                      className="w-12 h-12 rounded-full object-cover ring-2 ring-primary/40"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-primary/20 text-primary font-bold flex items-center justify-center text-sm ring-2 ring-primary/40">
                      {selectedClient.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </div>
                  )}
                  <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-background" />
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-semibold text-foreground">{selectedClient.name}</h2>
                    <span
                      className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${getPlatformBadgeStyle(
                        selectedClient.source
                      )}`}
                    >
                      {selectedClient.source}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {selectedClient.role} at {selectedClient.company} ({selectedClient.sector})
                  </p>
                  <p className="text-xs text-foreground font-medium mt-0.5">
                    Budget: {formatCurrency(selectedClient.budget)} &bull; {selectedClient.activeContracts} Active
                    Contract{selectedClient.activeContracts > 1 ? "s" : ""}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleOpenEmail(selectedClient)}
                  className="h-8 px-3 rounded-lg bg-card border border-border text-foreground hover:bg-muted text-xs font-medium flex items-center gap-1.5 transition-colors duration-150"
                >
                  <Mail className="w-3.5 h-3.5 text-muted-foreground" />
                  <span>Send Email</span>
                </button>
                <button
                  type="button"
                  onClick={(e) => toggleStar(selectedClient.id, e)}
                  className={`w-8 h-8 rounded-lg border border-border flex items-center justify-center text-xs transition-colors duration-150 ${
                    selectedClient.isStarred
                      ? "text-amber-500 bg-amber-500/10 border-amber-500/30"
                      : "text-muted-foreground hover:text-foreground bg-card"
                  }`}
                  aria-label="Toggle star"
                >
                  <Star className={`w-4 h-4 ${selectedClient.isStarred ? "fill-amber-500" : ""}`} />
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedClient(null)}
                  className="w-8 h-8 rounded-lg border border-border flex items-center justify-center text-muted-foreground hover:text-foreground bg-card"
                  aria-label="Dismiss spotlight"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Client Grid */}
          {filteredClients.length === 0 ? (
            <div className="py-16 px-4 text-center rounded-xl border border-dashed border-border bg-card">
              <Building2 className="w-10 h-10 mx-auto text-muted-foreground/60 mb-2" />
              <h2 className="text-sm font-semibold text-foreground">No clients found</h2>
              <p className="text-xs text-muted-foreground max-w-sm mx-auto mt-1 mb-4">
                No matching accounts in your current search or platform selection.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedPlatform("All");
                }}
                className="px-3.5 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:opacity-90 transition-opacity duration-150"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
              {filteredClients.map((client) => {
                const isSelected = selectedClient?.id === client.id;
                return (
                  <div
                    key={client.id}
                    onClick={() => {
                      setSelectedClient(client);
                      if (onClientClick) onClientClick(client);
                    }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        setSelectedClient(client);
                        if (onClientClick) onClientClick(client);
                      }
                    }}
                    className={`text-left p-4 rounded-xl border bg-card transition-colors duration-150 hover:border-primary/40 cursor-pointer flex flex-col justify-between gap-3 group relative ${
                      isSelected ? "border-primary ring-1 ring-primary/40 bg-card" : "border-border"
                    }`}
                  >
                    {/* Card Top: Avatar, Name, Star */}
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="flex items-center gap-2.5">
                        <div className="relative">
                          {client.avatarUrl ? (
                            <img
                              src={client.avatarUrl}
                              alt={client.name}
                              className="w-10 h-10 rounded-full object-cover ring-2 ring-primary/20 group-hover:ring-primary/50 transition-colors duration-150"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 text-primary font-semibold flex items-center justify-center text-xs ring-2 ring-primary/30 group-hover:ring-primary/60 transition-colors duration-150">
                              {client.name
                                .split(" ")
                                .map((n) => n[0])
                                .join("")}
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-xs font-semibold text-foreground truncate group-hover:text-primary transition-colors duration-150">
                            {client.name}
                          </h3>
                          <p className="text-[11px] text-muted-foreground truncate">{client.company}</p>
                        </div>
                      </div>

                      {/* Star Button */}
                      <button
                        type="button"
                        onClick={(e) => toggleStar(client.id, e)}
                        className={`p-1.5 rounded-md hover:bg-muted transition-colors duration-150 ${
                          client.isStarred ? "text-amber-500" : "text-muted-foreground/50 hover:text-foreground"
                        }`}
                        aria-label="Star client"
                      >
                        <Star className={`w-3.5 h-3.5 ${client.isStarred ? "fill-amber-500" : ""}`} />
                      </button>
                    </div>

                    {/* Role & Sector info */}
                    <div className="space-y-1">
                      <p className="text-[11px] text-muted-foreground truncate">{client.role}</p>
                      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                        <span
                          className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${getPlatformBadgeStyle(
                            client.source
                          )}`}
                        >
                          {client.source}
                        </span>
                        <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-muted text-muted-foreground border border-border">
                          {client.sector}
                        </span>
                      </div>
                    </div>

                    {/* Card Footer: Budget & Quick Email Action */}
                    <div className="pt-2 border-t border-border/70 flex items-center justify-between text-xs">
                      <div>
                        <span className="text-[10px] text-muted-foreground uppercase font-medium block">Budget</span>
                        <span className="font-semibold text-foreground">{formatCurrency(client.budget)}</span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={(e) => handleOpenEmail(client, e)}
                          title={`Send email to ${client.name}`}
                          className="h-7 px-2 rounded-md bg-muted/70 hover:bg-muted text-muted-foreground hover:text-foreground text-[11px] font-medium flex items-center gap-1 transition-colors duration-150 border border-border"
                        >
                          <Mail className="w-3 h-3" />
                          <span>Email</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Widgets (4 cols on lg) */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          {/* Widget 1: Agreements Overview */}
          <div className="p-4 rounded-xl border border-border bg-card flex flex-col gap-3.5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xs font-semibold text-foreground uppercase tracking-wider">Agreements Overview</h2>
                <p className="text-xs text-muted-foreground">Contract distribution & execution rate</p>
              </div>
              <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20">
                {signedPercentage}% signed
              </span>
            </div>

            {/* Progress Bar */}
            <div className="space-y-1.5">
              <div className="h-2 w-full rounded-full bg-muted overflow-hidden flex">
                <div
                  className="bg-primary h-full transition-[width] duration-300"
                  style={{ width: `${signedPercentage}%` }}
                />
                <div
                  className="bg-amber-500/60 h-full transition-[width] duration-300"
                  style={{ width: `${100 - signedPercentage}%` }}
                />
              </div>
            </div>

            {/* Stats Breakdown */}
            <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
              <div className="p-2.5 rounded-lg bg-muted/40 border border-border/80">
                <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 mb-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span className="text-[10px] font-semibold uppercase tracking-wider">Signed</span>
                </div>
                <p className="text-base font-bold text-foreground">{signedContractsCount} Contracts</p>
                <p className="text-[10px] text-muted-foreground">64% of volume</p>
              </div>

              <div className="p-2.5 rounded-lg bg-muted/40 border border-border/80">
                <div className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400 mb-1">
                  <Clock className="w-3.5 h-3.5" />
                  <span className="text-[10px] font-semibold uppercase tracking-wider">Ongoing</span>
                </div>
                <p className="text-base font-bold text-foreground">{ongoingNegotiationsCount} In Review</p>
                <p className="text-[10px] text-muted-foreground">36% of volume</p>
              </div>
            </div>
          </div>

          {/* Widget 2: Clients Source */}
          <div className="p-4 rounded-xl border border-border bg-card flex flex-col gap-3.5">
            <div>
              <h2 className="text-xs font-semibold text-foreground uppercase tracking-wider">Clients Source</h2>
              <p className="text-xs text-muted-foreground">Cross-platform acquisition mix</p>
            </div>

            {/* Segmented Distribution Bar */}
            <div className="space-y-1.5">
              <div className="h-2.5 w-full rounded-full bg-muted overflow-hidden flex">
                <div
                  className="bg-emerald-500 h-full"
                  style={{ width: `${(platformCounts.upwork / platformCounts.total) * 100}%` }}
                  title={`Upwork: ${platformCounts.upwork}`}
                />
                <div
                  className="bg-sky-500 h-full"
                  style={{ width: `${(platformCounts.freelancer / platformCounts.total) * 100}%` }}
                  title={`Freelancer: ${platformCounts.freelancer}`}
                />
                <div
                  className="bg-teal-500 h-full"
                  style={{ width: `${(platformCounts.fiverr / platformCounts.total) * 100}%` }}
                  title={`Fiverr: ${platformCounts.fiverr}`}
                />
              </div>

              <div className="flex items-center justify-between text-[11px] pt-1">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span className="text-muted-foreground">Upwork ({platformCounts.upwork})</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-sky-500" />
                  <span className="text-muted-foreground">Freelancer ({platformCounts.freelancer})</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-teal-500" />
                  <span className="text-muted-foreground">Fiverr ({platformCounts.fiverr})</span>
                </div>
              </div>
            </div>

            {/* Concise factual insight callout (Unslop standard) */}
            <div className="p-3 rounded-lg bg-muted/50 border border-border text-xs leading-relaxed text-muted-foreground">
              <p>
                <strong className="text-foreground font-semibold">Platform performance:</strong> Upwork accounts generate
                58% of contracted contract value with an average cycle time of 14 days.
              </p>
            </div>
          </div>

          {/* Widget 3: LoopAI CRM Assistant */}
          <div className="p-4 rounded-xl border border-border bg-card flex flex-col gap-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
                  <Bot className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-xs font-semibold text-foreground">LoopAI Assistant</h2>
                  <p className="text-[10px] text-muted-foreground">Predictive pipeline analytics</p>
                </div>
              </div>
              <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                Online
              </span>
            </div>

            {/* Action Chips */}
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => handleAssistantAction("Improve Relationships")}
                className="text-[11px] font-medium px-2.5 py-1 rounded-md bg-muted hover:bg-muted/80 text-foreground border border-border transition-colors duration-150 flex items-center gap-1"
              >
                <Sparkles className="w-3 h-3 text-primary" />
                <span>Improve Relationships</span>
              </button>
              <button
                type="button"
                onClick={() => handleAssistantAction("Find new Clients")}
                className="text-[11px] font-medium px-2.5 py-1 rounded-md bg-muted hover:bg-muted/80 text-foreground border border-border transition-colors duration-150 flex items-center gap-1"
              >
                <Search className="w-3 h-3 text-primary" />
                <span>Find new Clients</span>
              </button>
            </div>

            {/* Message Feed */}
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1 text-xs">
              {assistantMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`p-2.5 rounded-lg border text-xs leading-relaxed ${
                    msg.role === "assistant"
                      ? "bg-muted/40 border-border text-muted-foreground"
                      : "bg-primary/10 border-primary/20 text-foreground ml-4"
                  }`}
                >
                  <p className="text-foreground">{msg.text}</p>
                </div>
              ))}
              {isAssistantThinking && (
                <div className="p-2.5 rounded-lg bg-muted/40 border border-border text-muted-foreground text-xs flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                  <span>Synthesizing pipeline patterns...</span>
                </div>
              )}
            </div>

            {/* Input Bar */}
            <form onSubmit={handleSendAssistantInput} className="relative">
              <input
                type="text"
                value={assistantInput}
                onChange={(e) => setAssistantInput(e.target.value)}
                placeholder="Ask LoopAI assistant..."
                className="w-full h-8 pl-3 pr-8 text-xs bg-muted/40 rounded-lg border border-border focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:border-primary text-foreground placeholder:text-muted-foreground transition-colors duration-150"
              />
              <button
                type="submit"
                disabled={!assistantInput.trim()}
                className="absolute right-1 top-1/2 -translate-y-1/2 w-6 h-6 rounded-md bg-primary text-primary-foreground flex items-center justify-center disabled:opacity-40 transition-opacity duration-150"
              >
                <Send className="w-3 h-3" />
              </button>
            </form>

            {/* Prominent Referral CTA Card */}
            <div className="mt-1 p-3 rounded-lg bg-primary/5 border border-primary/20 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-foreground">Built with 21st.dev</span>
                <span className="text-[10px] text-primary font-medium">Design System</span>
              </div>
              <p className="text-[11px] text-muted-foreground leading-snug">
                Production-grade UI primitives and dashboard components for modern React applications.
              </p>
              <a
                href={referralUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-0.5 inline-flex items-center justify-center gap-1.5 h-8 px-3 rounded-md bg-primary text-primary-foreground text-xs font-medium hover:opacity-95 transition-opacity duration-150 shadow-xs"
              >
                <span>Explore on 21st.dev</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Add Client Dialog Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-xl shadow-xl max-w-md w-full p-5 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-border">
              <div className="flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-primary" />
                <h2 className="text-sm font-semibold text-foreground">Add New Client</h2>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateClient} className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-foreground mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={newClientName}
                  onChange={(e) => setNewClientName(e.target.value)}
                  placeholder="e.g. Alex Morgan"
                  className="w-full h-8 px-3 rounded-lg border border-border bg-muted/40 text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:border-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-foreground mb-1">Role</label>
                  <input
                    type="text"
                    value={newClientRole}
                    onChange={(e) => setNewClientRole(e.target.value)}
                    placeholder="e.g. VP Engineering"
                    className="w-full h-8 px-3 rounded-lg border border-border bg-muted/40 text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:border-primary"
                  />
                </div>
                <div>
                  <label className="block font-medium text-foreground mb-1">Company</label>
                  <input
                    type="text"
                    required
                    value={newClientCompany}
                    onChange={(e) => setNewClientCompany(e.target.value)}
                    placeholder="e.g. Acme Corp"
                    className="w-full h-8 px-3 rounded-lg border border-border bg-muted/40 text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:border-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-foreground mb-1">Platform Source</label>
                  <select
                    value={newClientPlatform}
                    onChange={(e) => setNewClientPlatform(e.target.value as ClientPlatform)}
                    className="w-full h-8 px-2.5 rounded-lg border border-border bg-muted/40 text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:border-primary"
                  >
                    <option value="Upwork">Upwork</option>
                    <option value="Freelancer">Freelancer</option>
                    <option value="Fiverr">Fiverr</option>
                  </select>
                </div>
                <div>
                  <label className="block font-medium text-foreground mb-1">Sector</label>
                  <input
                    type="text"
                    value={newClientSector}
                    onChange={(e) => setNewClientSector(e.target.value)}
                    placeholder="e.g. Fintech"
                    className="w-full h-8 px-3 rounded-lg border border-border bg-muted/40 text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:border-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-foreground mb-1">Budget ($)</label>
                  <input
                    type="number"
                    value={newClientBudget}
                    onChange={(e) => setNewClientBudget(e.target.value)}
                    placeholder="35000"
                    className="w-full h-8 px-3 rounded-lg border border-border bg-muted/40 text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:border-primary"
                  />
                </div>
                <div>
                  <label className="block font-medium text-foreground mb-1">Email</label>
                  <input
                    type="email"
                    value={newClientEmail}
                    onChange={(e) => setNewClientEmail(e.target.value)}
                    placeholder="client@company.com"
                    className="w-full h-8 px-3 rounded-lg border border-border bg-muted/40 text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:border-primary"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-3 py-1.5 rounded-lg border border-border text-foreground hover:bg-muted font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3.5 py-1.5 rounded-lg bg-primary text-primary-foreground font-medium hover:opacity-90"
                >
                  Save Client
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Send Email Dialog Modal */}
      {emailModalClient && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-xl shadow-xl max-w-lg w-full p-5 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-border">
              <div className="flex items-center gap-2">
                <Mail className="w-5 h-5 text-primary" />
                <div>
                  <h2 className="text-sm font-semibold text-foreground">Draft Email</h2>
                  <p className="text-[11px] text-muted-foreground">Recipient: {emailModalClient.email}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEmailModalClient(null)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSendEmail} className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-foreground mb-1">Subject</label>
                <input
                  type="text"
                  required
                  value={emailSubject}
                  onChange={(e) => setEmailSubject(e.target.value)}
                  className="w-full h-8 px-3 rounded-lg border border-border bg-muted/40 text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:border-primary"
                />
              </div>

              <div>
                <label className="block font-medium text-foreground mb-1">Message</label>
                <textarea
                  rows={4}
                  required
                  value={emailBody}
                  onChange={(e) => setEmailBody(e.target.value)}
                  className="w-full p-3 rounded-lg border border-border bg-muted/40 text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:border-primary leading-relaxed"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
                <button
                  type="button"
                  onClick={() => setEmailModalClient(null)}
                  className="px-3 py-1.5 rounded-lg border border-border text-foreground hover:bg-muted font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3.5 py-1.5 rounded-lg bg-primary text-primary-foreground font-medium hover:opacity-90 flex items-center gap-1.5"
                >
                  <Send className="w-3 h-3" />
                  <span>Send Message</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
export default LoopAiCrm;
