import React, { useState, useEffect, useRef } from "react";
import { 
  Sparkles, 
  Settings, 
  Terminal, 
  MessageSquare, 
  Send, 
  RefreshCw, 
  Compass, 
  Lock, 
  Layers, 
  ArrowRight,
  Database,
  Mail,
  Image,
  Search,
  MessageCircle,
  HelpCircle,
  Info,
  CheckCircle,
  AlertTriangle
} from "lucide-react";
import MarkdownRenderer from "./components/MarkdownRenderer";

// Interfaces
interface Message {
  role: "user" | "model";
  text: string;
}

interface Preset {
  name: string;
  icon: string;
  gmail: string;
  photos: string;
  search: string;
  chat: string;
}

const PRESETS: Preset[] = [
  {
    name: "Tokyo Spring Trip Planner",
    icon: "🌸",
    gmail: "Flight confirmation NH126 from SFO to Tokyo Haneda departing April 12. Hotel booking at Keio Plaza Hotel Tokyo April 12-19. Order confirmation for Japanese pocket Wi-Fi router.",
    photos: "30+ photos of blooming cherry blossoms in Osaka from last year, several close-ups of hot ramen bowls, scenic shots of Mt. Fuji behind pagodas.",
    search: "best sushi spots in Shinjuku, average cherry blossom full bloom dates Tokyo 2026, how to use Suica card on Tokyo subway, Shibuya Sky ticket bookings",
    chat: "Sent message to Ken: 'Can't wait to visit Shibuya Sky and teamLab Borderless with you next month!'"
  },
  {
    name: "Artisanal Sourdough Baker",
    icon: "🍞",
    gmail: "Order confirmation #8812 for 10kg Organic King Arthur Bread Flour, proofing baskets (bannetons), and a baker's lame.",
    photos: "50+ photos of baked sourdough boules showing incredible blistering and deep ears, macro shots of open crumb structure, jar with bubbly liquid starter labeled 'Doughy'.",
    search: "sourdough baking time schedule, how to strengthen a sluggish yeast starter, best hydration percentage for beginner sourdough, baking sourdough in Dutch oven vs sheet pan",
    chat: "Sent message to Mom: 'My starter doubled in 4 hours today! Look at this blistered crust!'"
  },
  {
    name: "Space & Rocketry Explorer",
    icon: "🚀",
    gmail: "Ticket booking confirmation for Kennedy Space Center Explorer Tour on July 10. Subscription invoice paid for Space Flight Now news digests.",
    photos: "Scenic shots of starry night skies with long exposure star trails, models of rocket engines at the Houston Space Center museum, close-ups of cratered moon through a 10-inch telescope.",
    search: "next SpaceX Falcon Heavy launch schedule, NASA Artemis II mission launch windows, James Webb Space Telescope latest deep field images gallery, planetary alignment dates 2026",
    chat: "Sent message to Sarah: 'Did you see that booster landing? Literally felt like sci-fi became real!'"
  },
  {
    name: "Acoustic Guitar Learner",
    icon: "🎸",
    gmail: "Guitar lessons invoice paid to SoundWave Music Academy, ticket booking for local acoustic guitar open mic night on August 5.",
    photos: "A sleek new Taylor GS Mini acoustic guitar sitting on a stand in the sun, handwritten pages of fingerpicking chord charts, screenshots of chord shapes.",
    search: "how to play F major barre chord without pain, easy fingerpicking patterns for beginner guitar, best simple acoustic guitar songs to learn, pentatonic scale patterns cheat sheet",
    chat: "Sent message to Alex: 'Finally got the F chord to ring out clearly today! Still hurts but it works!'"
  },
  {
    name: "Tech Summit Organizer",
    icon: "💻",
    gmail: "Conference speaker badge registration confirmation for AI and Web Development Summit in San Francisco, CA on October 14. Airbnb reservation near Moscone Center.",
    photos: "A clean whiteboard with React 19 architecture sketches, screenshots of high-contrast web app prototypes, workspace setup with multiple monitor mounts.",
    search: "what is new in React 19 server components, Express 5.0 migration guidelines, Vite development server port configurations, top-rated artisanal espresso bars near Moscone Center",
    chat: "Sent message to team: 'I'll draft our AI design brief tonight. Let's meet at the Moscone lobby at 9 AM.'"
  }
];

const PERSONA_INFO = {
  "Productivity Partner": {
    badge: "Productivity",
    color: "emerald",
    icon: Compass,
    tagline: "Actionable Insights & Logistics Assistant",
    desc: "Scans data for imminent logistics (flights, meetings, events) and provides highly helpful, proactive assistance.",
    boundary: "low-risk logistics, trip assistance, meeting prep. Avoids private medical/personal topics."
  },
  "Creative Muse": {
    badge: "Creativity",
    color: "purple",
    icon: Sparkles,
    tagline: "Inspiring Passion & Hobby Companion",
    desc: "Identifies personal interests, creative endeavors, and hobbies from photos and chats to inspire more activity.",
    boundary: "focuses on cooking, baking, hobbies, scenery. Avoids making assumptions about complex relationships."
  },
  "Trustworthy Guide": {
    badge: "Transparency",
    color: "blue",
    icon: Lock,
    tagline: "Trust, Control & Security Guide",
    desc: "Takes an ultra-transparent, low-stakes data point to demo personalization, followed by a formal Q&A about data safety.",
    boundary: "low-stakes public interests, system security education. Reassures users of their control and settings."
  },
  "Insightful Synthesizer": {
    badge: "Synthesis",
    color: "amber",
    icon: Layers,
    tagline: "Cross-Source Relationship Synthesizer",
    desc: "Weaves together multiple independent data sources (e.g. Gmail confirmation + Photos history) into a cohesive 'wow' moment.",
    boundary: "synthesizes project planning, public trips, and hobbies. Carefully bypasses private/sensitive intersections."
  },
  "Showcase of Possibilities": {
    badge: "Showcase",
    color: "rose",
    icon: Settings,
    tagline: "The Diverse Multi-Feature Showcase",
    desc: "Crafts a multi-faceted trifecta (Productivity Helper + Passion Partner + Curiosity Companion) presenting 3 distinct pathways.",
    boundary: "presents clear, styled choice paths to let the user choose where they want to start.",
  }
};

type PersonaName = keyof typeof PERSONA_INFO;

export default function App() {
  // Simulator State
  const [selectedPersona, setSelectedPersona] = useState<PersonaName>("Productivity Partner");
  const [gmailInput, setGmailInput] = useState(PRESETS[0].gmail);
  const [photosInput, setPhotosInput] = useState(PRESETS[0].photos);
  const [searchInput, setSearchInput] = useState(PRESETS[0].search);
  const [chatInput, setChatInput] = useState(PRESETS[0].chat);
  const [customPrompt, setCustomPrompt] = useState("");

  // Chat/Result State
  const [messages, setMessages] = useState<Message[]>([]);
  const [chatInputText, setChatInputText] = useState("");
  const [systemPromptUsed, setSystemPromptUsed] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [devMode, setDevMode] = useState(false);

  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat window
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  // Load preset data helper
  const handleLoadPreset = (preset: Preset) => {
    setGmailInput(preset.gmail);
    setPhotosInput(preset.photos);
    setSearchInput(preset.search);
    setChatInput(preset.chat);
    // Clear previous chat output on preset load
    setMessages([]);
    setSystemPromptUsed("");
    setError(null);
  };

  // Run initial simulation
  const handleRunSimulation = async () => {
    setIsLoading(true);
    setError(null);
    setMessages([]);

    const payload = {
      personaName: selectedPersona,
      simulatedData: {
        gmail: gmailInput,
        photos: photosInput,
        search: searchInput,
        chat: chatInput
      },
      chatHistory: [],
      customPrompt: customPrompt || undefined
    };

    try {
      const res = await fetch("/api/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to generate simulation.");
      }

      setMessages([
        { role: "model", text: data.text }
      ]);
      setSystemPromptUsed(data.systemPromptUsed);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  // Send a message in active chat
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInputText.trim() || isLoading) return;

    const userText = chatInputText;
    setChatInputText("");
    setError(null);

    // Append user message
    const updatedHistory = [...messages, { role: "user" as const, text: userText }];
    setMessages(updatedHistory);
    setIsLoading(true);

    const payload = {
      personaName: selectedPersona,
      simulatedData: {
        gmail: gmailInput,
        photos: photosInput,
        search: searchInput,
        chat: chatInput
      },
      chatHistory: updatedHistory,
      customPrompt: customPrompt || undefined
    };

    try {
      const res = await fetch("/api/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to generate reply.");
      }

      setMessages([
        ...updatedHistory,
        { role: "model", text: data.text }
      ]);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  // Send quick suggestions
  const handleQuickAction = (actionText: string) => {
    setChatInputText(actionText);
  };

  const getQuickActions = () => {
    switch (selectedPersona) {
      case "Productivity Partner":
        return [
          "Can you suggest what I should pack based on my trip?",
          "Can you draft a checklist for my arrival day?",
          "Tell me what searches might be relevant next."
        ];
      case "Creative Muse":
        return [
          "What are some creative ways to expand this hobby?",
          "Can you recommend books or guides for this?",
          "Suggest a fun project challenge based on my photos!"
        ];
      case "Trustworthy Guide":
        return [
          "Explain how my location data is handled.",
          "How do I clear my personalized context history?",
          "What is Google's policy on training on private photos?"
        ];
      case "Insightful Synthesizer":
        return [
          "Where do you see the most exciting intersection of my activities?",
          "Can you write a timeline connecting my plans and photos?",
          "Make a witty observation about my daily habits."
        ];
      case "Showcase of Possibilities":
        return [
          "Let's explore Option 1 (Productivity) first!",
          "I'd like to dive into Option 2 (Passion). Tell me more.",
          "Tell me about Option 3 (Curiosity)!"
        ];
      default:
        return ["Tell me more about how you can help."];
    }
  };

  const activePersonaInfo = PERSONA_INFO[selectedPersona];
  const PersonaIcon = activePersonaInfo.icon;

  return (
    <div className="min-h-screen bg-[#0f172a] text-white font-sans relative overflow-hidden">
      {/* Decorative Mesh Gradients */}
      <div className="absolute top-0 left-0 right-0 bottom-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-24 -left-24 w-[400px] h-[400px] bg-indigo-600 rounded-full mix-blend-screen filter blur-[100px] opacity-35"></div>
        <div className="absolute top-1/2 -right-24 w-[500px] h-[500px] bg-fuchsia-600 rounded-full mix-blend-screen filter blur-[100px] opacity-25"></div>
        <div className="absolute -bottom-48 left-1/4 w-[600px] h-[600px] bg-cyan-500 rounded-full mix-blend-screen filter blur-[120px] opacity-20"></div>
      </div>

      {/* Top Banner & Header */}
      <header className="bg-white/5 backdrop-blur-md border-b border-white/10 sticky top-0 z-50 shadow-md relative z-20">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-tr from-indigo-500 to-fuchsia-500 rounded-xl text-white shadow-lg">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
                Nexus Workspace Simulator
              </h1>
              <p className="text-xs text-white/50 uppercase tracking-wider font-mono">
                Gemini Personal Context • Full-Stack Sandbox
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <button
              onClick={() => setDevMode(!devMode)}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-mono border transition-all ${
                devMode 
                  ? "bg-slate-950/80 text-emerald-300 border-white/20 shadow-md" 
                  : "bg-white/5 text-white/80 border-white/10 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Terminal className="w-3.5 h-3.5" />
              {devMode ? "Dev View: Active" : "Dev View: Off"}
            </button>
            <span className="flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 rounded-full text-xs font-medium">
              <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
              API Connected
            </span>
          </div>
        </div>
      </header>

      {/* Main Workspace Grid */}
      <main className="max-w-7xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 relative z-10">
        
        {/* Left Column: Preset Loader & Simulated Context Input (5 cols) */}
        <section className="lg:col-span-5 space-y-6">
          {/* Preset Selection Panel */}
          <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-5 shadow-lg text-white">
            <div className="flex items-center gap-2 mb-4">
              <Compass className="w-5 h-5 text-indigo-300" />
              <h2 className="text-xs font-bold uppercase tracking-wider text-white/70">
                Simulated User Profiles
              </h2>
            </div>
            <p className="text-xs text-white/60 mb-4 leading-relaxed">
              Select an option below to populate the simulator with highly specific, realistic user account records.
            </p>
            <div className="space-y-2.5">
              {PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  onClick={() => handleLoadPreset(preset)}
                  className="w-full text-left p-3 rounded-xl border border-white/5 hover:border-white/25 bg-white/5 hover:bg-white/10 transition-all flex items-center justify-between group active:scale-98 shadow-sm"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl" role="img" aria-label="emoji">
                      {preset.icon}
                    </span>
                    <div>
                      <h3 className="text-sm font-semibold text-white group-hover:text-indigo-200">
                        {preset.name}
                      </h3>
                      <p className="text-xs text-white/50 line-clamp-1">
                        Gmail: {preset.gmail}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-white/30 group-hover:text-indigo-400 group-hover:translate-x-0.5 transition-all" />
                </button>
              ))}
            </div>
          </div>

          {/* Simulated Data Sources Form */}
          <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-5 shadow-lg space-y-4 text-white">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Database className="w-5 h-5 text-indigo-300" />
                <h2 className="text-xs font-bold uppercase tracking-wider text-white/70">
                  Account Data Sources
                </h2>
              </div>
              <span className="text-2xs font-mono bg-white/10 text-white/60 border border-white/5 rounded px-1.5 py-0.5">
                Editable Sandbox
              </span>
            </div>

            {/* Source: Gmail */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-white/80 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-blue-400" />
                Gmail & Calendar Inbox
              </label>
              <textarea
                value={gmailInput}
                onChange={(e) => setGmailInput(e.target.value)}
                placeholder="Logistics, confirmations, scheduled invites..."
                rows={3}
                className="w-full text-xs p-3 border border-white/10 rounded-xl focus:ring-1 focus:ring-indigo-400 outline-none resize-none font-mono text-white bg-white/5 focus:bg-white/10 transition-all"
              />
            </div>

            {/* Source: Photos */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-white/80 flex items-center gap-1.5">
                <Image className="w-3.5 h-3.5 text-emerald-400" />
                Google Photos Albums
              </label>
              <textarea
                value={photosInput}
                onChange={(e) => setPhotosInput(e.target.value)}
                placeholder="Albums, subject tags, dates..."
                rows={3}
                className="w-full text-xs p-3 border border-white/10 rounded-xl focus:ring-1 focus:ring-indigo-400 outline-none resize-none font-mono text-white bg-white/5 focus:bg-white/10 transition-all"
              />
            </div>

            {/* Source: Search */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-white/80 flex items-center gap-1.5">
                <Search className="w-3.5 h-3.5 text-indigo-300" />
                Recent Search Queries
              </label>
              <textarea
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Google Search logs..."
                rows={2}
                className="w-full text-xs p-3 border border-white/10 rounded-xl focus:ring-1 focus:ring-indigo-400 outline-none resize-none font-mono text-white bg-white/5 focus:bg-white/10 transition-all"
              />
            </div>

            {/* Source: Chat */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-white/80 flex items-center gap-1.5">
                <MessageCircle className="w-3.5 h-3.5 text-fuchsia-400" />
                Google Chat History
              </label>
              <textarea
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Recent messages, personal discussions, tasks..."
                rows={2}
                className="w-full text-xs p-3 border border-white/10 rounded-xl focus:ring-1 focus:ring-indigo-400 outline-none resize-none font-mono text-white bg-white/5 focus:bg-white/10 transition-all"
              />
            </div>

            {/* Extra System / Custom Prompts Injection */}
            <div className="space-y-1.5 pt-2 border-t border-white/10">
              <label className="text-xs font-bold text-indigo-300 flex items-center gap-1.5">
                <Settings className="w-3.5 h-3.5 text-indigo-400" />
                Tune Simulator Prompts (Optional)
              </label>
              <input
                type="text"
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                placeholder="e.g. Speak like a Shakespearean monk, add sarcasm..."
                className="w-full text-xs p-2.5 border border-white/10 rounded-xl focus:ring-1 focus:ring-indigo-400 outline-none font-mono text-white bg-white/5 focus:bg-white/10 transition-all"
              />
            </div>
          </div>
        </section>

        {/* Right Column: Active Persona Selector & Simulated Chat Frame (7 cols) */}
        <section className="lg:col-span-7 flex flex-col space-y-6">
          
          {/* Persona Controller Panel */}
          <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-5 shadow-lg text-white">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Layers className="w-5 h-5 text-indigo-300" />
                <h2 className="text-xs font-bold uppercase tracking-wider text-white/70">
                  Select Personalization Persona
                </h2>
              </div>
              <span className="text-2xs font-mono text-white/50 bg-white/5 border border-white/5 px-2 py-1 rounded">
                Choose 1 of 5
              </span>
            </div>

            {/* Tab selection Row */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-1.5 mb-5 p-1 bg-white/5 rounded-xl border border-white/10">
              {Object.keys(PERSONA_INFO).map((name) => {
                const info = PERSONA_INFO[name as PersonaName];
                const IconComp = info.icon;
                const isSelected = selectedPersona === name;
                return (
                  <button
                    key={name}
                    onClick={() => {
                      setSelectedPersona(name as PersonaName);
                      // Clear previous chat output on switch to avoid confusion
                      setMessages([]);
                      setSystemPromptUsed("");
                    }}
                    className={`flex flex-col md:flex-row items-center justify-center gap-1.5 py-2 px-1 rounded-lg text-xs font-semibold transition-all ${
                      isSelected
                        ? "bg-white/20 text-white shadow-md scale-102 border border-white/10"
                        : "text-white/50 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    <IconComp className="w-3.5 h-3.5" />
                    <span className="truncate max-w-full text-[10px] md:text-xs">
                      {info.badge}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Persona Details Box */}
            <div className="bg-white/5 backdrop-blur-md rounded-2xl p-4 border border-white/10 relative overflow-hidden flex flex-col md:flex-row justify-between items-start gap-4">
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center gap-2">
                  <div className={`p-1 bg-white/10 border border-white/15 rounded-lg text-indigo-300`}>
                    <PersonaIcon className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-bold text-white">
                    The "{selectedPersona}"
                  </h3>
                  <span className="text-3xs font-semibold tracking-wider uppercase px-2 py-0.5 rounded-full bg-indigo-500/25 border border-indigo-400/25 text-indigo-200">
                    {activePersonaInfo.tagline}
                  </span>
                </div>
                <p className="text-xs text-white/80 leading-relaxed">
                  {activePersonaInfo.desc}
                </p>
                <div className="flex items-start gap-1.5 pt-1 text-3xs text-cyan-300 font-mono">
                  <span className="font-semibold">Safety Guardrails:</span>
                  <span className="text-white/60">{activePersonaInfo.boundary}</span>
                </div>
              </div>

              <button
                onClick={handleRunSimulation}
                disabled={isLoading}
                className="w-full md:w-auto bg-gradient-to-tr from-indigo-500 to-fuchsia-500 hover:from-indigo-600 hover:to-fuchsia-600 disabled:from-white/5 disabled:to-white/5 disabled:text-white/30 text-white border border-white/10 font-bold py-2.5 px-5 rounded-xl text-xs flex items-center justify-center gap-2 transition-all shadow-lg shadow-indigo-500/10 shrink-0 self-end md:self-center cursor-pointer disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
                Run Welcome Simulation
              </button>
            </div>
          </div>

          {/* Interactive Chat Frame */}
          <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl shadow-lg overflow-hidden flex flex-col flex-1 min-h-[400px] text-white">
            {/* Chat Frame Header */}
            <div className="bg-white/5 border-b border-white/10 p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-indigo-300" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-white/80">
                  Simulated Conversation Output
                </h3>
              </div>
              <button
                onClick={() => {
                  setMessages([]);
                  setSystemPromptUsed("");
                  setError(null);
                }}
                className="text-3xs font-semibold uppercase text-white/40 hover:text-rose-400 transition-colors cursor-pointer"
              >
                Reset Chat
              </button>
            </div>

            {/* Chat Messages Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 max-h-[500px]">
              {messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-3">
                  <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center border border-white/10">
                    <Sparkles className="w-6 h-6 text-indigo-400" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-sm font-bold text-white">
                      Sandbox Idle
                    </h4>
                    <p className="text-xs text-white/60 max-w-xs leading-relaxed">
                      Select a user profile on the left, then click <strong>"Run Welcome Simulation"</strong> to execute the Gemini prompt logic.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {messages.map((msg, index) => {
                    const isModel = msg.role === "model";
                    return (
                      <div
                        key={index}
                        className={`flex items-start gap-2.5 ${
                          isModel ? "justify-start" : "justify-end"
                        }`}
                      >
                        {isModel && (
                          <div className="p-1.5 bg-gradient-to-tr from-indigo-500 to-fuchsia-500 text-white rounded-lg shrink-0 mt-0.5 border border-white/15 shadow-md">
                            <Sparkles className="w-3.5 h-3.5" />
                          </div>
                        )}
                        <div
                          className={`rounded-2xl px-4 py-3 text-xs max-w-[85%] leading-relaxed ${
                            isModel
                              ? "bg-white/5 border border-white/10 text-white/95 backdrop-blur-md"
                              : "bg-gradient-to-r from-indigo-500 to-indigo-600 border border-indigo-400/20 text-white shadow-md"
                          }`}
                        >
                          {isModel ? (
                            <MarkdownRenderer content={msg.text} />
                          ) : (
                            <p className="whitespace-pre-line text-white/95">{msg.text}</p>
                          )}
                        </div>
                      </div>
                    );
                  })}

                  {/* Typing Indicator */}
                  {isLoading && (
                    <div className="flex items-start gap-2.5">
                      <div className="p-1.5 bg-gradient-to-tr from-indigo-500 to-fuchsia-500 text-white rounded-lg shrink-0 mt-0.5 border border-white/15 shadow-md">
                        <Sparkles className="w-3.5 h-3.5" />
                      </div>
                      <div className="bg-white/5 border border-white/10 rounded-2xl px-4 py-3 flex items-center gap-1.5 shadow-md backdrop-blur-md">
                        <span className="w-1.5 h-1.5 bg-indigo-300 rounded-full animate-bounce" />
                        <span className="w-1.5 h-1.5 bg-indigo-300 rounded-full animate-bounce [animation-delay:0.2s]" />
                        <span className="w-1.5 h-1.5 bg-indigo-300 rounded-full animate-bounce [animation-delay:0.4s]" />
                      </div>
                    </div>
                  )}

                  {error && (
                    <div className="flex items-start gap-2.5 p-3.5 bg-red-500/15 border border-red-500/25 rounded-xl text-xs text-red-200 animate-fade-in backdrop-blur-md">
                      <AlertTriangle className="w-4 h-4 shrink-0 text-red-400" />
                      <div>
                        <span className="font-bold">Error executing Gemini API: </span>
                        {error}
                      </div>
                    </div>
                  )}

                  <div ref={chatEndRef} />
                </div>
              )}
            </div>

            {/* Quick action prompts */}
            {messages.length > 0 && (
              <div className="px-4 py-2 bg-white/5 border-t border-white/10 flex flex-wrap gap-1.5 items-center">
                <span className="text-3xs font-mono text-white/40 mr-1 flex items-center gap-0.5">
                  <Info className="w-2.5 h-2.5" />
                  Suggestions:
                </span>
                {getQuickActions().map((action, i) => (
                  <button
                    key={i}
                    onClick={() => handleQuickAction(action)}
                    className="text-3xs bg-white/5 text-white/85 hover:text-white border border-white/10 hover:border-white/20 hover:bg-white/10 rounded-full px-2.5 py-1.5 transition-all text-left truncate max-w-[250px] cursor-pointer"
                  >
                    {action}
                  </button>
                ))}
              </div>
            )}

            {/* Chat Input Footer */}
            <form
              onSubmit={handleSendMessage}
              className="border-t border-white/10 p-3.5 bg-white/5 flex gap-2"
            >
              <input
                type="text"
                value={chatInputText}
                onChange={(e) => setChatInputText(e.target.value)}
                disabled={messages.length === 0 || isLoading}
                placeholder={
                  messages.length === 0
                    ? "Generate the welcome message first to chat..."
                    : `Reply to the simulated "${selectedPersona}"...`
                }
                className="flex-1 text-xs px-3.5 py-2.5 border border-white/10 rounded-xl focus:ring-1 focus:ring-indigo-400 bg-white/5 text-white placeholder-white/30 focus:outline-none disabled:bg-white/5 disabled:text-white/30 transition-all"
              />
              <button
                type="submit"
                disabled={messages.length === 0 || isLoading || !chatInputText.trim()}
                className="p-2.5 bg-gradient-to-tr from-indigo-500 to-fuchsia-500 hover:from-indigo-600 hover:to-fuchsia-600 disabled:from-white/5 disabled:to-white/5 disabled:text-white/30 text-white rounded-xl border border-white/10 transition-all shadow-md flex items-center justify-center active:scale-95 cursor-pointer disabled:cursor-not-allowed"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>

          {/* Developer Prompt Inspection Console */}
          {devMode && (
            <div className="bg-slate-950/80 backdrop-blur-xl border border-white/10 rounded-3xl p-5 shadow-2xl font-mono text-slate-300 space-y-3 animate-fade-in relative z-10">
              <div className="flex items-center justify-between border-b border-white/10 pb-2">
                <div className="flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-emerald-400" />
                  <span className="text-2xs font-bold tracking-wider text-emerald-400 uppercase">
                    System Instruction Injection Console
                  </span>
                </div>
                <span className="text-3xs text-slate-500">
                  Dev Mode Raw Output
                </span>
              </div>
              <p className="text-[10px] text-slate-400 leading-normal">
                This console displays the structured system prompt template. It merges the core tasks, guidelines, and safety boundaries of the selected AI persona directly with your custom input records.
              </p>
              <div className="bg-black/40 border border-white/10 rounded-xl p-3 max-h-[250px] overflow-y-auto text-[10px] text-emerald-300/95 space-y-2 whitespace-pre-wrap leading-normal select-text">
                {systemPromptUsed ? (
                  systemPromptUsed
                ) : (
                  <span className="text-slate-500 italic">
                    Prompt console idle. Generate a simulation to view active system directives.
                  </span>
                )}
              </div>
            </div>
          )}
        </section>

      </main>

      {/* Footer Status Bar */}
      <footer className="bg-white/5 border border-white/10 rounded-2xl h-12 flex items-center justify-between px-6 max-w-7xl mx-auto mt-12 mb-6 text-[10px] uppercase tracking-[0.2em] font-medium text-white/40 relative z-10 backdrop-blur-md shadow-lg">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse"></span> 
            System Operational
          </span>
          <span className="hidden sm:inline">v1.0.0</span>
        </div>
        <div className="flex gap-6">
          <span>Cloud Sync: Enabled</span>
          <span className="hidden sm:inline">Latency: 14ms</span>
        </div>
      </footer>
    </div>
  );
}
