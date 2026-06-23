"use client";

import { FormEvent, SetStateAction, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  Check,
  Circle,
  Edit3,
  Flame,
  Search,
  Shuffle,
  Sparkles,
  Target,
  Trash2
} from "lucide-react";
import { Card, Pill, ProgressBar, SectionHeader } from "@/components/ui";
import {
  assets,
  checklist,
  concepts,
  getApiTicker,
  getAssetPriceView,
  getDisplayTicker,
  interviewQuestions,
  navItems,
  resolveCanonicalAsset,
  weeklyReview,
  type AssetClass,
  type ConceptCategory,
  type TabId
} from "@/data/mockData";
import type { AiFeedback } from "@/lib/aiCoach";

type DailyDrillRecord = {
  id: string;
  createdAt: string;
  market_regime: string;
  primary_driver: string;
  one_sentence_market_view: string;
  marketRegime?: string;
  marketView?: string;
  topMoves: string;
  keyLesson: string;
};

type CausalChainRecord = {
  id: string;
  createdAt: string;
  headline: string;
  newsEvent: string;
  coreVariable: string;
  pricedIn: string;
  affectedAssets: string;
  causalChain: string;
  tradeImplication: string;
  reverseRisk: string;
};

type TradeIdeaRecord = {
  id: string;
  createdAt: string;
  asset: string;
  direction: "Long" | "Short" | "Relative Value";
  thesis: string;
  pricedIn: string;
  catalyst: string;
  entry: string;
  target: string;
  stop: string;
  size: string;
  risks: string;
  reviewDate: string;
  status: "Active" | "Closed" | "Watchlist";
};

type InterviewAnswerRecord = {
  id: string;
  createdAt: string;
  question: string;
  category: string;
  answer: string;
};

const assetClasses: ("All" | AssetClass)[] = ["All", "Equity", "Rates", "FX", "Commodity", "Credit", "Watchlist"];
const conceptCategories: ("All" | ConceptCategory)[] = ["All", "Equity", "Rates", "FX", "Credit", "Commodity"];
const tradeStatuses = ["Active", "Closed", "Watchlist"] as const;

const assetClassStyles: Record<AssetClass, string> = {
  Equity: "bg-blue-50 text-blue-700 ring-blue-100",
  Rates: "bg-violet-50 text-violet-700 ring-violet-100",
  FX: "bg-cyan-50 text-cyan-700 ring-cyan-100",
  Commodity: "bg-amber-50 text-amber-700 ring-amber-100",
  Credit: "bg-rose-50 text-rose-700 ring-rose-100",
  Watchlist: "bg-slate-100 text-slate-700 ring-slate-200"
};

const tradeStatusStyles: Record<TradeIdeaRecord["status"], string> = {
  Active: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  Closed: "bg-slate-100 text-slate-700 ring-slate-200",
  Watchlist: "bg-blue-50 text-blue-700 ring-blue-100"
};

const difficultyStyles: Record<"Core" | "Intermediate" | "Advanced", string> = {
  Core: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  Intermediate: "bg-blue-50 text-blue-700 ring-blue-100",
  Advanced: "bg-slate-900 text-white ring-slate-900"
};

const marketRegimeOptions = [
  {
    value: "Broad risk-on",
    definition: "Investors are adding risk across most markets.",
    moves: "Equities up, credit spreads tighter, volatility lower, haven assets softer.",
    example: "Strong growth data lifts S&P 500, cyclicals, HY credit, and copper together."
  },
  {
    value: "Risk-on but selective",
    definition: "Risk appetite is positive but concentrated in certain regions, sectors, or factors.",
    moves: "Leadership narrows, index breadth is mixed, favored themes outperform.",
    example: "AI and quality growth rally while small caps and China equities lag."
  },
  {
    value: "Risk-off",
    definition: "Investors are reducing risk and seeking protection.",
    moves: "Equities down, credit spreads wider, VIX higher, USD/Japanese yen/gold often firmer.",
    example: "A geopolitical shock hits equities while Treasuries and USD catch a bid."
  },
  {
    value: "Range-bound",
    definition: "Markets lack a strong directional impulse and trade inside recent levels.",
    moves: "Low index follow-through, mixed sectors, muted FX and rates moves.",
    example: "S&P 500 holds a tight range before payrolls with rotation under the surface."
  },
  {
    value: "Volatile / mixed",
    definition: "Price action is choppy or cross-asset signals conflict.",
    moves: "Large intraday reversals, dispersion across assets, unstable leadership.",
    example: "Yields rise but equities also rally as earnings strength offsets rate pressure."
  }
] as const;

const primaryDriverOptions = [
  {
    value: "Rates-driven",
    definition: "Interest-rate expectations or bond yields are the main force.",
    moves: "Yields lead equities, duration-sensitive stocks, USD, and gold.",
    example: "Hot CPI pushes 2Y yields higher and pressures growth stocks."
  },
  {
    value: "USD-driven",
    definition: "Dollar strength or weakness is driving cross-asset moves.",
    moves: "DXY, USD/JPY, USD/CNH, commodities, and EM assets move together.",
    example: "A stronger USD weighs on copper and CNH while supporting USD/JPY."
  },
  {
    value: "China policy-driven",
    definition: "China macro policy, regulation, or stimulus expectations dominate.",
    moves: "HSI, HSTECH, CSI 300, CNH, copper, and China-linked cyclicals react.",
    example: "Property support headlines lift HSTECH and copper while USD/CNH eases."
  },
  {
    value: "Earnings-driven",
    definition: "Company results, guidance, or margin expectations are leading price action.",
    moves: "Single-name and sector dispersion rises; index moves follow earnings leadership.",
    example: "Semiconductor guidance lifts Nasdaq even as rates are unchanged."
  },
  {
    value: "Event-driven",
    definition: "A scheduled or surprise event is the primary catalyst.",
    moves: "Assets tied to the event reprice quickly; volatility can rise before and after.",
    example: "A central bank decision moves front-end yields and FX within minutes."
  },
  {
    value: "Liquidity-driven",
    definition: "Flows, positioning, funding, or market depth are more important than fundamentals.",
    moves: "Crowded trades unwind, low-liquidity names gap, volatility can rise without news.",
    example: "Month-end rebalancing supports bonds and pressures recent equity winners."
  },
  {
    value: "Commodity-driven",
    definition: "Energy, metals, or agriculture prices are setting the macro tone.",
    moves: "Oil, gold, copper, inflation breakevens, commodity FX, and related equities lead.",
    example: "A Brent spike lifts energy stocks and inflation expectations."
  },
  {
    value: "AI / sector-driven",
    definition: "A sector theme, often AI or semiconductors, dominates broader index behavior.",
    moves: "Thematic equities outperform; index breadth may be narrow; suppliers and peers move.",
    example: "AI capex commentary lifts Nasdaq, SK Hynix, and advanced packaging names."
  }
] as const;

const emptyDailyDrill: Omit<DailyDrillRecord, "id" | "createdAt"> = {
  market_regime: "Risk-on but selective",
  primary_driver: "Rates-driven",
  one_sentence_market_view: "",
  marketRegime: "Risk-on but selective",
  topMoves: "",
  keyLesson: ""
};

const emptyCausalChain: Omit<CausalChainRecord, "id" | "createdAt"> = {
  headline: "",
  newsEvent: "",
  coreVariable: "",
  pricedIn: "",
  affectedAssets: "",
  causalChain: "",
  tradeImplication: "",
  reverseRisk: ""
};

const emptyTradeIdea: Omit<TradeIdeaRecord, "id" | "createdAt"> = {
  asset: "",
  direction: "Long",
  thesis: "",
  pricedIn: "",
  catalyst: "",
  entry: "",
  target: "",
  stop: "",
  size: "",
  risks: "",
  reviewDate: "",
  status: "Active"
};

function makeId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(value));
}

function getWeeklyStreak(dailyDrills: DailyDrillRecord[]) {
  const days = new Set(dailyDrills.map((record) => new Date(record.createdAt).toDateString()));
  return Math.min(days.size, 7);
}

function getDrillMarketRegime(record: Pick<DailyDrillRecord, "market_regime" | "marketRegime">) {
  return record.market_regime || record.marketRegime || "Risk-on but selective";
}

function getDrillPrimaryDriver(record: Pick<DailyDrillRecord, "primary_driver">) {
  return record.primary_driver || "Rates-driven";
}

function getDrillMarketView(record: Pick<DailyDrillRecord, "one_sentence_market_view" | "marketView">) {
  return record.one_sentence_market_view || record.marketView || "";
}

function getMarketViewTemplate(marketRegime: string, primaryDriver: string) {
  return `Today’s market is ${marketRegime} because ${primaryDriver.toLowerCase()} evidence is driving price action.`;
}

function useLocalStorageState<T>(key: string, initialValue: T) {
  const initialValueRef = useRef(initialValue);
  const [value, setValue] = useState<T>(initialValue);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(key);
      if (stored) {
        setValue(JSON.parse(stored) as T);
      }
    } catch {
      setValue(initialValueRef.current);
    } finally {
      setLoaded(true);
    }
  }, [key]);

  useEffect(() => {
    if (!loaded) return;
    window.localStorage.setItem(key, JSON.stringify(value));
  }, [key, loaded, value]);

  return [value, setValue] as const;
}

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabId>("today");
  const [assetFilter, setAssetFilter] = useState<"All" | AssetClass>("All");
  const [assetSearch, setAssetSearch] = useState("");
  const [conceptFilter, setConceptFilter] = useState<"All" | ConceptCategory>("All");
  const [conceptSearch, setConceptSearch] = useState("");
  const [questionIndex, setQuestionIndex] = useState(0);
  const [dailyDrills, setDailyDrills] = useLocalStorageState<DailyDrillRecord[]>("market-sense-daily-drills", []);
  const [causalChains, setCausalChains] = useLocalStorageState<CausalChainRecord[]>("market-sense-causal-chains", []);
  const [tradeIdeaRecords, setTradeIdeaRecords] = useLocalStorageState<TradeIdeaRecord[]>("market-sense-trade-ideas", []);
  const [interviewAnswers, setInterviewAnswers] = useLocalStorageState<InterviewAnswerRecord[]>("market-sense-interview-answers", []);

  const checklistState = [
    { ...checklist[0], done: dailyDrills.some((record) => record.topMoves.trim()) },
    { ...checklist[1], done: dailyDrills.some((record) => getDrillMarketView(record).trim()) },
    { ...checklist[2], done: causalChains.length > 0 },
    { ...checklist[3], done: tradeIdeaRecords.length > 0 },
    { ...checklist[4], done: interviewAnswers.length > 0 }
  ];
  const completed = checklistState.filter((item) => item.done).length;
  const progress = Math.round((completed / checklistState.length) * 100);
  const weeklyStreak = getWeeklyStreak(dailyDrills);

  const filteredAssets = useMemo(() => {
    const query = assetSearch.trim().toLowerCase();
    const resolvedAsset = query ? resolveCanonicalAsset(query) : undefined;
    const resolvedTicker = resolvedAsset ? getDisplayTicker(resolvedAsset) : undefined;
    return assets.filter((asset) => {
      const matchesClass =
        assetFilter === "All" ||
        asset.assetClass === assetFilter ||
        (assetFilter === "Watchlist" && asset.watchlist);
      const displayTicker = getDisplayTicker(asset);
      const apiTicker = getApiTicker(asset);
      const haystack = [
        asset.name,
        asset.nameZh,
        asset.nameEn,
        asset.ticker,
        asset.displayTicker,
        asset.display_ticker,
        asset.apiTicker,
        asset.api_ticker,
        apiTicker,
        asset.yahooTicker,
        asset.exchange,
        asset.market,
        asset.region,
        asset.sector,
        ...(asset.theme ?? []),
        ...(asset.aliases ?? [])
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      const matchesQuery = !query || haystack.includes(query) || resolvedTicker === displayTicker;
      return matchesClass && matchesQuery;
    });
  }, [assetFilter, assetSearch]);

  const filteredConcepts = useMemo(() => {
    const query = conceptSearch.trim().toLowerCase();
    return concepts.filter((concept) => {
      const matchesCategory = conceptFilter === "All" || concept.category === conceptFilter;
      const matchesQuery =
        !query ||
        [concept.concept, concept.definition, concept.marketUsage, concept.example, concept.relatedAssets.join(" ")]
          .join(" ")
          .toLowerCase()
          .includes(query);
      return matchesCategory && matchesQuery;
    });
  }, [conceptFilter, conceptSearch]);

  return (
    <main className="min-h-screen bg-panel pb-24 text-slate-950 lg:pb-8">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-4 sm:px-6 lg:grid lg:grid-cols-[240px_1fr] lg:py-8">
        <aside className="hidden rounded-lg border border-slate-200 bg-white p-3 shadow-soft lg:block">
          <div className="mb-6 px-2">
            <p className="label mb-1">Personal dashboard</p>
            <h1 className="text-2xl font-bold tracking-tight">Market Sense OS</h1>
            <div className="mt-4 rounded-lg bg-slate-50 p-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                <Flame size={16} className="text-amber-600" />
                {weeklyStreak}/7 weekly streak
              </div>
              <ProgressBar value={(weeklyStreak / 7) * 100} className="mt-3" />
            </div>
          </div>
          <nav className="space-y-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-semibold transition ${
                  activeTab === item.id ? "bg-slate-950 text-white" : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <item.icon size={18} />
                {item.label}
              </button>
            ))}
          </nav>
        </aside>

        <div className="min-w-0">
          <header className="mb-4 rounded-lg border border-slate-200 bg-white p-4 shadow-soft lg:p-5">
            <p className="label mb-1">Market Sense OS</p>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
                  Train the daily market muscle.
                </h1>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                  Prices, causal chains, trade ideas, and interview reps in one focused routine.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:min-w-64">
                <div className="rounded-lg bg-slate-950 px-4 py-3 text-white">
                  <p className="text-xs text-slate-300">Today</p>
                  <p className="text-2xl font-bold">{progress}%</p>
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
                  <p className="text-xs font-semibold text-slate-500">Streak</p>
                  <p className="text-2xl font-bold">{weeklyStreak}/7</p>
                </div>
              </div>
            </div>
          </header>

          {activeTab === "today" && (
            <TodayDrill
              checklistState={checklistState}
              progress={progress}
              completed={completed}
              weeklyStreak={weeklyStreak}
              dailyDrills={dailyDrills}
              setDailyDrills={setDailyDrills}
            />
          )}
          {activeTab === "assets" && (
            <AssetMonitor
              assetFilter={assetFilter}
              setAssetFilter={setAssetFilter}
              assetSearch={assetSearch}
              setAssetSearch={setAssetSearch}
              filteredAssets={filteredAssets}
            />
          )}
          {activeTab === "chain" && (
            <CausalChainLab causalChains={causalChains} setCausalChains={setCausalChains} />
          )}
          {activeTab === "knowledge" && (
            <KnowledgeEngine
              conceptFilter={conceptFilter}
              setConceptFilter={setConceptFilter}
              conceptSearch={conceptSearch}
              setConceptSearch={setConceptSearch}
              filteredConcepts={filteredConcepts}
            />
          )}
          {activeTab === "trade" && (
            <TradeIdeaBuilder tradeIdeas={tradeIdeaRecords} setTradeIdeas={setTradeIdeaRecords} />
          )}
          {activeTab === "coach" && (
            <InterviewCoach
              questionIndex={questionIndex}
              setQuestionIndex={setQuestionIndex}
              interviewAnswers={interviewAnswers}
              setInterviewAnswers={setInterviewAnswers}
            />
          )}
          {activeTab === "review" && (
            <WeeklyReview
              dailyDrills={dailyDrills}
              causalChains={causalChains}
              tradeIdeas={tradeIdeaRecords}
              interviewAnswers={interviewAnswers}
            />
          )}
        </div>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-200 bg-white/95 px-2 py-2 shadow-[0_-8px_24px_rgba(15,23,42,0.08)] backdrop-blur lg:hidden">
        <div className="mx-auto grid max-w-md grid-cols-7 gap-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-1 rounded-lg px-1 py-2 text-[10px] font-semibold ${
                activeTab === item.id ? "bg-slate-950 text-white" : "text-slate-500"
              }`}
              aria-label={item.label}
            >
              <item.icon size={17} />
              <span className="truncate">{item.label}</span>
            </button>
          ))}
        </div>
      </nav>
    </main>
  );
}

function TodayDrill({
  checklistState,
  progress,
  completed,
  weeklyStreak,
  dailyDrills,
  setDailyDrills
}: {
  checklistState: { label: string; done: boolean }[];
  progress: number;
  completed: number;
  weeklyStreak: number;
  dailyDrills: DailyDrillRecord[];
  setDailyDrills: (value: DailyDrillRecord[]) => void;
}) {
  const [form, setForm] = useState(emptyDailyDrill);
  const [editingId, setEditingId] = useState<string | null>(null);
  const selectedRegime = marketRegimeOptions.find((option) => option.value === form.market_regime) ?? marketRegimeOptions[1];
  const selectedDriver = primaryDriverOptions.find((option) => option.value === form.primary_driver) ?? primaryDriverOptions[0];
  const marketViewTemplate = getMarketViewTemplate(form.market_regime, form.primary_driver);

  function saveDrill(event: FormEvent) {
    event.preventDefault();
    if (!form.topMoves.trim() && !form.one_sentence_market_view.trim() && !form.keyLesson.trim()) return;

    if (editingId) {
      setDailyDrills(
        dailyDrills.map((record) => (record.id === editingId ? { ...record, ...form } : record))
      );
      setEditingId(null);
    } else {
      setDailyDrills([{ id: makeId(), createdAt: new Date().toISOString(), ...form }, ...dailyDrills]);
    }
    setForm(emptyDailyDrill);
  }

  function editDrill(record: DailyDrillRecord) {
    setEditingId(record.id);
    setForm({
      market_regime: getDrillMarketRegime(record),
      primary_driver: getDrillPrimaryDriver(record),
      one_sentence_market_view: getDrillMarketView(record),
      marketRegime: getDrillMarketRegime(record),
      topMoves: record.topMoves,
      keyLesson: record.keyLesson
    });
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[0.85fr_1.15fr]">
      <Card className="overflow-hidden">
        <div className="mb-5 rounded-lg bg-slate-950 p-4 text-white">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-300">Today mission</p>
              <h2 className="mt-1 text-xl font-semibold tracking-tight">Complete your 5 market reps</h2>
              <p className="mt-2 text-sm leading-6 text-slate-300">Prices, view, chain, trade idea, interview answer.</p>
            </div>
            <ProgressRing value={progress} />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <div className="rounded-lg bg-white/10 p-3">
              <p className="text-xs text-slate-300">Done</p>
              <p className="text-xl font-bold">{completed}/5</p>
            </div>
            <div className="rounded-lg bg-white/10 p-3">
              <p className="text-xs text-slate-300">Streak</p>
              <p className="text-xl font-bold">{weeklyStreak}/7</p>
            </div>
          </div>
        </div>
        <SectionHeader eyebrow="Checklist" title="Daily training path">
          <Pill tone="blue">{completed}/5 done</Pill>
        </SectionHeader>
        <ProgressBar value={progress} />
        <div className="mt-4 space-y-3">
          {checklistState.map((item, index) => (
            <div key={item.label} className="flex items-center gap-3 rounded-lg border border-slate-100 bg-slate-50/60 p-3">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-xs font-bold text-slate-500 ring-1 ring-slate-200">
                {index + 1}
              </span>
              <span className={`rounded-full p-1 ${item.done ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-400"}`}>
                {item.done ? <Check size={15} /> : <Circle size={15} />}
              </span>
              <span className="text-sm font-medium text-slate-800">{item.label}</span>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <SectionHeader eyebrow="Journal" title={editingId ? "Edit market view note" : "Daily market note"} />
        <form className="grid gap-3" onSubmit={saveDrill}>
          <label className="grid gap-1.5">
            <span className="label">Market regime</span>
            <select
              className="field"
              value={form.market_regime}
              onChange={(event) => setForm({ ...form, market_regime: event.target.value, marketRegime: event.target.value })}
            >
              {marketRegimeOptions.map((option) => (
                <option key={option.value} title={`${option.definition} Typical moves: ${option.moves} Example: ${option.example}`}>
                  {option.value}
                </option>
              ))}
            </select>
          </label>
          <TooltipCard option={selectedRegime} />
          <label className="grid gap-1.5">
            <span className="label">Primary market driver</span>
            <select
              className="field"
              value={form.primary_driver}
              onChange={(event) => setForm({ ...form, primary_driver: event.target.value })}
            >
              {primaryDriverOptions.map((option) => (
                <option key={option.value} title={`${option.definition} Typical moves: ${option.moves} Example: ${option.example}`}>
                  {option.value}
                </option>
              ))}
            </select>
          </label>
          <TooltipCard option={selectedDriver} />
          <label className="grid gap-1.5">
            <span className="label">Top 3 price moves</span>
            <textarea
              className="field min-h-24"
              value={form.topMoves}
              onChange={(event) => setForm({ ...form, topMoves: event.target.value })}
              placeholder={"1. US 2Y +3 bp\n2. Gold +0.4%\n3. USD/JPY +0.3%"}
            />
          </label>
          <label className="grid gap-1.5">
            <span className="label">One-sentence market view</span>
            <input
              className="field"
              value={form.one_sentence_market_view}
              onChange={(event) => setForm({ ...form, one_sentence_market_view: event.target.value })}
              placeholder="Today’s market is [market regime] because [primary driver / evidence]."
            />
            <button
              type="button"
              onClick={() => setForm({ ...form, one_sentence_market_view: marketViewTemplate })}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-left text-xs font-semibold text-slate-600 transition hover:border-slate-300 hover:text-slate-950"
            >
              Use template: {marketViewTemplate}
            </button>
          </label>
          <label className="grid gap-1.5">
            <span className="label">Today’s key lesson</span>
            <textarea
              className="field min-h-20"
              value={form.keyLesson}
              onChange={(event) => setForm({ ...form, keyLesson: event.target.value })}
              placeholder="What did price action teach you today?"
            />
          </label>
          <div className="flex gap-2">
            <button type="submit" className="flex-1 rounded-lg bg-slate-950 px-4 py-3 text-sm font-semibold text-white">
              {editingId ? "Update drill" : "Save drill"}
            </button>
            {editingId ? (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForm(emptyDailyDrill);
                }}
                className="rounded-lg border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700"
              >
                Cancel
              </button>
            ) : null}
          </div>
        </form>

        <RecordListEmpty show={!dailyDrills.length} message="No daily drills saved yet. Save today’s note to start the routine log." />
        <div className="mt-4 space-y-3">
          {dailyDrills.map((record) => (
            <article key={record.id} className="rounded-lg border border-slate-100 bg-slate-50 p-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-slate-500">
                    {formatDate(record.createdAt)} · {getDrillMarketRegime(record)} · {getDrillPrimaryDriver(record)}
                  </p>
                  <h3 className="mt-1 font-semibold text-slate-950">{getDrillMarketView(record) || "No market view written"}</h3>
                </div>
                <RecordActions onEdit={() => editDrill(record)} onDelete={() => setDailyDrills(dailyDrills.filter((item) => item.id !== record.id))} />
              </div>
              <p className="mt-2 whitespace-pre-line text-sm leading-5 text-slate-600">{record.topMoves}</p>
              {record.keyLesson ? <p className="mt-2 text-sm leading-5 text-slate-700">Lesson: {record.keyLesson}</p> : null}
            </article>
          ))}
        </div>
      </Card>
    </div>
  );
}

function TooltipCard({
  option
}: {
  option: {
    value: string;
    definition: string;
    moves: string;
    example: string;
  };
}) {
  return (
    <div className="rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-xs leading-5 text-slate-600">
      <p className="font-semibold text-slate-800">{option.value}</p>
      <p>{option.definition}</p>
      <p><span className="font-semibold text-slate-700">Typical moves:</span> {option.moves}</p>
      <p><span className="font-semibold text-slate-700">Example:</span> {option.example}</p>
    </div>
  );
}

function AssetMonitor({
  assetFilter,
  setAssetFilter,
  assetSearch,
  setAssetSearch,
  filteredAssets
}: {
  assetFilter: "All" | AssetClass;
  setAssetFilter: (value: "All" | AssetClass) => void;
  assetSearch: string;
  setAssetSearch: (value: string) => void;
  filteredAssets: typeof assets;
}) {
  return (
    <section>
      <SectionHeader eyebrow="Asset Monitor" title="Cross-asset watchboard">
        <Pill>{filteredAssets.length} assets</Pill>
      </SectionHeader>
      <div className="mb-4 grid gap-3 rounded-lg border border-slate-200 bg-white p-3 shadow-soft">
        <label className="relative">
          <Search className="pointer-events-none absolute left-3 top-3 text-slate-400" size={18} />
          <input
            className="field pl-10"
            value={assetSearch}
            onChange={(event) => setAssetSearch(event.target.value)}
            placeholder="Search asset, ticker, alias, sector, or theme"
          />
        </label>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {assetClasses.map((item) => (
            <button
              key={item}
              onClick={() => setAssetFilter(item)}
              className={`shrink-0 rounded-full px-3 py-2 text-sm font-semibold transition ${
                assetFilter === item ? "bg-slate-950 text-white" : "border border-slate-200 bg-white text-slate-600"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {filteredAssets.map((asset) => {
          const displayTicker = getDisplayTicker(asset);
          const apiTicker = getApiTicker(asset);
          const priceView = getAssetPriceView(asset);
          const positive = priceView.dailyMove.startsWith("+");
          const negative = priceView.dailyMove.startsWith("-");
          return (
            <Card key={`${asset.ticker}-${asset.name}`} className="p-4 transition hover:-translate-y-0.5 hover:border-slate-300">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-slate-950">{asset.name}</h3>
                  <p className="mt-1 text-xs font-medium text-slate-500">
                    {displayTicker}
                    {apiTicker !== displayTicker ? <span> · API {apiTicker}</span> : null}
                  </p>
                </div>
                <Pill tone={positive ? "green" : negative ? "red" : "slate"}>{priceView.dailyMove}</Pill>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <ClassBadge value={asset.assetClass} />
                {asset.watchlist ? <ClassBadge value="Watchlist" /> : null}
                {asset.exchange ? <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 ring-1 ring-slate-200">{asset.exchange}</span> : null}
              </div>
              <div className="mt-4 flex items-end justify-between">
                <p className="text-2xl font-bold tracking-tight">{priceView.price}</p>
                <span className="flex items-center gap-1 text-xs font-semibold text-slate-500">
                  {asset.weeklyTrend === "Down" ? <ArrowDownRight size={15} /> : <ArrowUpRight size={15} />}
                  {asset.weeklyTrend}
                </span>
              </div>
              {priceView.unavailable ? <p className="mt-2 text-xs font-semibold text-amber-700">{priceView.message}</p> : null}
              <p className="mt-3 text-sm leading-5 text-slate-600">{asset.driver}</p>
            </Card>
          );
        })}
      </div>
    </section>
  );
}

function CausalChainLab({
  causalChains,
  setCausalChains
}: {
  causalChains: CausalChainRecord[];
  setCausalChains: (value: CausalChainRecord[]) => void;
}) {
  const [form, setForm] = useState(emptyCausalChain);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<AiFeedback | null>(null);
  const [isLoadingFeedback, setIsLoadingFeedback] = useState(false);
  const [feedbackError, setFeedbackError] = useState("");

  async function requestFeedback() {
    setIsLoadingFeedback(true);
    setFeedbackError("");
    try {
      const response = await fetch("/api/ai/analyze-causal-chain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      if (!response.ok) {
        throw new Error("Could not analyze this chain.");
      }
      const data = (await response.json()) as { feedback: AiFeedback };
      setFeedback(data.feedback);
    } catch {
      setFeedbackError("AI feedback is unavailable right now. Try again after the app reconnects.");
    } finally {
      setIsLoadingFeedback(false);
    }
  }

  function saveChain(event: FormEvent) {
    event.preventDefault();
    if (!form.headline.trim() && !form.newsEvent.trim() && !form.causalChain.trim()) return;

    if (editingId) {
      setCausalChains(causalChains.map((record) => (record.id === editingId ? { ...record, ...form } : record)));
      setEditingId(null);
    } else {
      setCausalChains([{ id: makeId(), createdAt: new Date().toISOString(), ...form }, ...causalChains]);
    }
    setForm(emptyCausalChain);
  }

  function editChain(record: CausalChainRecord) {
    setEditingId(record.id);
    setForm({
      headline: record.headline,
      newsEvent: record.newsEvent,
      coreVariable: record.coreVariable,
      pricedIn: record.pricedIn,
      affectedAssets: record.affectedAssets,
      causalChain: record.causalChain,
      tradeImplication: record.tradeImplication,
      reverseRisk: record.reverseRisk
    });
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_0.75fr]">
      <Card>
        <SectionHeader eyebrow="Causal Chain Lab" title={editingId ? "Edit causal chain" : "Turn news into market logic"} />
        <form onSubmit={saveChain}>
          <label className="grid gap-1.5">
            <span className="label">News headline or paragraph</span>
            <textarea
              className="field min-h-28"
              value={form.headline}
              onChange={(event) => setForm({ ...form, headline: event.target.value })}
              placeholder="Paste the news event you want to unpack."
            />
          </label>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <ChainField label="News event" value={form.newsEvent} onChange={(value) => setForm({ ...form, newsEvent: value })} />
            <ChainField label="Core variable" value={form.coreVariable} onChange={(value) => setForm({ ...form, coreVariable: value })} />
            <ChainField label="What market has priced in" value={form.pricedIn} onChange={(value) => setForm({ ...form, pricedIn: value })} />
            <ChainField label="Affected assets" value={form.affectedAssets} onChange={(value) => setForm({ ...form, affectedAssets: value })} />
            <ChainField label="Causal chain" large value={form.causalChain} onChange={(value) => setForm({ ...form, causalChain: value })} />
            <ChainField label="Trade implication" value={form.tradeImplication} onChange={(value) => setForm({ ...form, tradeImplication: value })} />
            <ChainField label="Reverse risk" large value={form.reverseRisk} onChange={(value) => setForm({ ...form, reverseRisk: value })} />
          </div>
          <div className="mt-3 flex gap-2">
            <button type="submit" className="flex-1 rounded-lg bg-slate-950 px-4 py-3 text-sm font-semibold text-white">
              {editingId ? "Update chain" : "Save chain"}
            </button>
            <button
              type="button"
              onClick={requestFeedback}
              className="rounded-lg border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700"
            >
              {isLoadingFeedback ? "Analyzing..." : "AI coach"}
            </button>
            {editingId ? (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForm(emptyCausalChain);
                }}
                className="rounded-lg border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700"
              >
                Cancel
              </button>
            ) : null}
          </div>
        </form>
      </Card>
      <div className="space-y-4">
        <Card>
          <SectionHeader eyebrow="Placeholder" title="AI feedback" />
          <AiFeedbackPanel
            feedback={feedback}
            error={feedbackError}
            emptyText="Ask the AI coach to check missing variables, priced-in assumptions, invalidation tests, and expression."
          />
        </Card>
        <Card>
          <SectionHeader title="Saved chains">
            <Pill>{causalChains.length}</Pill>
          </SectionHeader>
          <RecordListEmpty show={!causalChains.length} message="No causal chains saved yet. Build one chain from a headline to create your first record." />
          <div className="space-y-3">
            {causalChains.map((record) => (
              <article key={record.id} className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-slate-500">{formatDate(record.createdAt)}</p>
                    <h3 className="mt-1 font-semibold text-slate-950">{record.newsEvent || record.headline || "Untitled chain"}</h3>
                  </div>
                  <RecordActions onEdit={() => editChain(record)} onDelete={() => setCausalChains(causalChains.filter((item) => item.id !== record.id))} />
                </div>
                <p className="mt-2 text-sm leading-5 text-slate-600">{record.causalChain || "No causal chain written yet."}</p>
                {record.tradeImplication ? <p className="mt-2 text-sm font-semibold text-slate-700">Trade: {record.tradeImplication}</p> : null}
              </article>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

function ChainField({
  label,
  value,
  onChange,
  large = false
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  large?: boolean;
}) {
  return (
    <label className={`grid gap-1.5 ${large ? "sm:col-span-2" : ""}`}>
      <span className="label">{label}</span>
      <textarea
        className="field min-h-20"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={`Write ${label.toLowerCase()}...`}
      />
    </label>
  );
}

function KnowledgeEngine({
  conceptFilter,
  setConceptFilter,
  conceptSearch,
  setConceptSearch,
  filteredConcepts
}: {
  conceptFilter: "All" | ConceptCategory;
  setConceptFilter: (value: "All" | ConceptCategory) => void;
  conceptSearch: string;
  setConceptSearch: (value: string) => void;
  filteredConcepts: typeof concepts;
}) {
  return (
    <section>
      <SectionHeader eyebrow="Knowledge Engine" title="Browse market concepts">
        <Pill>{filteredConcepts.length} shown</Pill>
      </SectionHeader>
      <div className="mb-4 grid gap-3 rounded-lg border border-slate-200 bg-white p-3 shadow-soft lg:grid-cols-[1fr_auto]">
        <label className="relative">
          <Search className="pointer-events-none absolute left-3 top-3 text-slate-400" size={18} />
          <input className="field pl-10" value={conceptSearch} onChange={(event) => setConceptSearch(event.target.value)} placeholder="Search concepts, usage, or related assets" />
        </label>
        <div className="flex gap-2 overflow-x-auto">
          {conceptCategories.map((item) => (
            <button
              key={item}
              onClick={() => setConceptFilter(item)}
              className={`shrink-0 rounded-full px-3 py-2 text-sm font-semibold transition ${
                conceptFilter === item ? "bg-slate-950 text-white" : "border border-slate-200 bg-white text-slate-600"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {filteredConcepts.map((concept) => (
          <Card key={concept.concept} className="p-4 transition hover:-translate-y-0.5 hover:border-slate-300">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold">{concept.concept}</h3>
                <p className="mt-1 text-xs font-semibold text-slate-500">{concept.category}</p>
              </div>
              <DifficultyBadge value={concept.difficulty} />
            </div>
            <p className="mt-3 text-sm leading-6 text-slate-700">{concept.definition}</p>
            <dl className="mt-3 grid gap-2 text-sm">
              <div><dt className="label">Market usage</dt><dd className="text-slate-700">{concept.marketUsage}</dd></div>
              <div><dt className="label">Example</dt><dd className="text-slate-700">{concept.example}</dd></div>
              <div><dt className="label">Related assets</dt><dd className="text-slate-700">{concept.relatedAssets.join(", ")}</dd></div>
            </dl>
          </Card>
        ))}
      </div>
    </section>
  );
}

function TradeIdeaBuilder({
  tradeIdeas,
  setTradeIdeas
}: {
  tradeIdeas: TradeIdeaRecord[];
  setTradeIdeas: (value: TradeIdeaRecord[]) => void;
}) {
  const [form, setForm] = useState(emptyTradeIdea);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<AiFeedback | null>(null);
  const [isLoadingFeedback, setIsLoadingFeedback] = useState(false);
  const [feedbackError, setFeedbackError] = useState("");

  async function requestFeedback() {
    setIsLoadingFeedback(true);
    setFeedbackError("");
    try {
      const response = await fetch("/api/ai/challenge-trade-idea", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      if (!response.ok) {
        throw new Error("Could not challenge this trade idea.");
      }
      const data = (await response.json()) as { feedback: AiFeedback };
      setFeedback(data.feedback);
    } catch {
      setFeedbackError("AI feedback is unavailable right now. Try again after the app reconnects.");
    } finally {
      setIsLoadingFeedback(false);
    }
  }

  function saveTradeIdea(event: FormEvent) {
    event.preventDefault();
    if (!form.asset.trim() && !form.thesis.trim()) return;

    if (editingId) {
      setTradeIdeas(tradeIdeas.map((record) => (record.id === editingId ? { ...record, ...form } : record)));
      setEditingId(null);
    } else {
      setTradeIdeas([{ id: makeId(), createdAt: new Date().toISOString(), ...form }, ...tradeIdeas]);
    }
    setForm(emptyTradeIdea);
  }

  function editTradeIdea(record: TradeIdeaRecord) {
    setEditingId(record.id);
    setForm({
      asset: record.asset,
      direction: record.direction,
      thesis: record.thesis,
      pricedIn: record.pricedIn,
      catalyst: record.catalyst,
      entry: record.entry,
      target: record.target,
      stop: record.stop,
      size: record.size,
      risks: record.risks,
      reviewDate: record.reviewDate,
      status: record.status
    });
  }

  return (
    <div className="grid gap-4 xl:grid-cols-[0.95fr_1.05fr]">
      <Card>
        <SectionHeader eyebrow="Investment memo" title={editingId ? "Edit trade idea" : "Trade idea builder"}>
          <div className="hidden items-center gap-2 text-xs font-semibold text-slate-500 sm:flex">
            <Target size={15} />
            Thesis to risk
          </div>
        </SectionHeader>
        <form className="grid gap-3 sm:grid-cols-2" onSubmit={saveTradeIdea}>
          <div className="rounded-lg border border-slate-100 bg-slate-50 p-3 sm:col-span-2">
            <p className="label mb-2">Setup</p>
            <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1.5">
            <span className="label">Asset</span>
            <input className="field" value={form.asset} onChange={(event) => setForm({ ...form, asset: event.target.value })} placeholder="Asset" />
          </label>
          <label className="grid gap-1.5">
            <span className="label">Direction</span>
            <select className="field" value={form.direction} onChange={(event) => setForm({ ...form, direction: event.target.value as TradeIdeaRecord["direction"] })}>
              <option>Long</option>
              <option>Short</option>
              <option>Relative Value</option>
            </select>
          </label>
            </div>
          </div>
          <div className="rounded-lg border border-slate-100 bg-slate-50 p-3 sm:col-span-2">
            <p className="label mb-2">Risk / reward</p>
            <div className="grid gap-3 sm:grid-cols-2">
          <TradeInput label="Entry price" value={form.entry} onChange={(value) => setForm({ ...form, entry: value })} />
          <TradeInput label="Target price" value={form.target} onChange={(value) => setForm({ ...form, target: value })} />
          <TradeInput label="Stop loss" value={form.stop} onChange={(value) => setForm({ ...form, stop: value })} />
          <TradeInput label="Position size" value={form.size} onChange={(value) => setForm({ ...form, size: value })} />
            </div>
          </div>
          <div className="rounded-lg border border-slate-100 bg-slate-50 p-3 sm:col-span-2">
            <p className="label mb-2">Tracking</p>
            <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1.5">
            <span className="label">Review date</span>
            <input className="field" type="date" value={form.reviewDate} onChange={(event) => setForm({ ...form, reviewDate: event.target.value })} />
          </label>
          <label className="grid gap-1.5">
            <span className="label">Status</span>
            <select className="field" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value as TradeIdeaRecord["status"] })}>
              <option>Active</option>
              <option>Closed</option>
              <option>Watchlist</option>
            </select>
          </label>
            </div>
          </div>
          <div className="rounded-lg border border-slate-100 bg-slate-50 p-3 sm:col-span-2">
            <p className="label mb-2">Memo</p>
            <div className="grid gap-3">
          <TradeTextArea label="Thesis" value={form.thesis} onChange={(value) => setForm({ ...form, thesis: value })} />
          <TradeTextArea label="Market priced-in assumption" value={form.pricedIn} onChange={(value) => setForm({ ...form, pricedIn: value })} />
          <TradeTextArea label="Catalyst" value={form.catalyst} onChange={(value) => setForm({ ...form, catalyst: value })} />
          <TradeTextArea label="Key risks" value={form.risks} onChange={(value) => setForm({ ...form, risks: value })} />
            </div>
          </div>
          <div className="flex gap-2 sm:col-span-2">
            <button type="submit" className="flex-1 rounded-lg bg-slate-950 px-4 py-3 text-sm font-semibold text-white">
              {editingId ? "Update idea" : "Add idea"}
            </button>
            <button
              type="button"
              onClick={requestFeedback}
              className="rounded-lg border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700"
            >
              {isLoadingFeedback ? "Challenging..." : "AI challenge"}
            </button>
            {editingId ? (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForm(emptyTradeIdea);
                }}
                className="rounded-lg border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700"
              >
                Cancel
              </button>
            ) : null}
          </div>
        </form>
        <div className="mt-4">
          <AiFeedbackPanel
            feedback={feedback}
            error={feedbackError}
            emptyText="Use AI challenge to pressure-test whether the trade is already priced, measurable, and clearly expressed."
          />
        </div>
      </Card>
      <section className="space-y-4">
        {tradeStatuses.map((status) => {
          const ideas = tradeIdeas.filter((idea) => idea.status === status);
          return (
            <Card key={status}>
              <SectionHeader title={`${status} ideas`}>
                <StatusBadge value={status} count={ideas.length} />
              </SectionHeader>
              <RecordListEmpty show={!ideas.length} message={`No ${status.toLowerCase()} ideas saved yet.`} />
              <div className="space-y-3">
                {ideas.map((idea) => (
                  <article key={idea.id} className="rounded-lg border border-slate-100 bg-slate-50/60 p-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-semibold">{idea.direction} {idea.asset || "Untitled asset"}</h3>
                        <p className="text-xs text-slate-500">Review {idea.reviewDate || "not set"} · {idea.size || "size not set"}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <StatusBadge value={status} />
                        <RecordActions onEdit={() => editTradeIdea(idea)} onDelete={() => setTradeIdeas(tradeIdeas.filter((item) => item.id !== idea.id))} />
                      </div>
                    </div>
                    <p className="mt-2 text-sm leading-5 text-slate-700">{idea.thesis || "No thesis written yet."}</p>
                    <p className="mt-2 text-xs font-semibold text-slate-500">Entry {idea.entry || "-"} · Target {idea.target || "-"} · Stop {idea.stop || "-"}</p>
                  </article>
                ))}
              </div>
            </Card>
          );
        })}
      </section>
    </div>
  );
}

function TradeInput({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="grid gap-1.5">
      <span className="label">{label}</span>
      <input className="field" value={value} onChange={(event) => onChange(event.target.value)} placeholder={label} />
    </label>
  );
}

function TradeTextArea({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="grid gap-1.5 sm:col-span-2">
      <span className="label">{label}</span>
      <textarea className="field min-h-20" value={value} onChange={(event) => onChange(event.target.value)} placeholder={label} />
    </label>
  );
}

function InterviewCoach({
  questionIndex,
  setQuestionIndex,
  interviewAnswers,
  setInterviewAnswers
}: {
  questionIndex: number;
  setQuestionIndex: (value: SetStateAction<number>) => void;
  interviewAnswers: InterviewAnswerRecord[];
  setInterviewAnswers: (value: InterviewAnswerRecord[]) => void;
}) {
  const question = interviewQuestions[questionIndex];
  const [answer, setAnswer] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<AiFeedback | null>(null);
  const [isLoadingFeedback, setIsLoadingFeedback] = useState(false);
  const [feedbackError, setFeedbackError] = useState("");

  async function requestFeedback() {
    setIsLoadingFeedback(true);
    setFeedbackError("");
    try {
      const response = await fetch("/api/ai/score-interview-answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: question.question, category: question.category, answer })
      });
      if (!response.ok) {
        throw new Error("Could not score this answer.");
      }
      const data = (await response.json()) as { feedback: AiFeedback };
      setFeedback(data.feedback);
    } catch {
      setFeedbackError("AI feedback is unavailable right now. Try again after the app reconnects.");
    } finally {
      setIsLoadingFeedback(false);
    }
  }

  function saveAnswer(event: FormEvent) {
    event.preventDefault();
    if (!answer.trim()) return;

    if (editingId) {
      setInterviewAnswers(
        interviewAnswers.map((record) =>
          record.id === editingId
            ? { ...record, answer, question: question.question, category: question.category }
            : record
        )
      );
      setEditingId(null);
    } else {
      setInterviewAnswers([
        {
          id: makeId(),
          createdAt: new Date().toISOString(),
          question: question.question,
          category: question.category,
          answer
        },
        ...interviewAnswers
      ]);
    }
    setAnswer("");
  }

  function editAnswer(record: InterviewAnswerRecord) {
    const targetQuestionIndex = interviewQuestions.findIndex((item) => item.question === record.question);
    if (targetQuestionIndex >= 0) {
      setQuestionIndex(targetQuestionIndex);
    }
    setEditingId(record.id);
    setAnswer(record.answer);
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_0.8fr]">
      <Card>
        <SectionHeader eyebrow="Interview Coach" title={editingId ? "Edit answer" : "Practice prompt"}>
          <button
            onClick={() => {
              setQuestionIndex((questionIndex + 1) % interviewQuestions.length);
              setEditingId(null);
              setAnswer("");
            }}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold"
          >
            <Shuffle size={16} /> Random
          </button>
        </SectionHeader>
        <Pill tone="blue">{question.category}</Pill>
        <p className="mt-4 text-xl font-semibold leading-8 text-slate-950">{question.question}</p>
        <form onSubmit={saveAnswer}>
          <label className="mt-5 grid gap-1.5">
            <span className="label">Answer</span>
            <textarea
              className="field min-h-56"
              value={answer}
              onChange={(event) => setAnswer(event.target.value)}
              placeholder="Structure your answer: headline, drivers, implications, risks."
            />
          </label>
          <div className="mt-3 flex gap-2">
            <button type="submit" className="flex-1 rounded-lg bg-slate-950 px-4 py-3 text-sm font-semibold text-white">
              {editingId ? "Update answer" : "Save answer"}
            </button>
            <button
              type="button"
              onClick={requestFeedback}
              className="rounded-lg border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700"
            >
              {isLoadingFeedback ? "Scoring..." : "AI score"}
            </button>
            {editingId ? (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setAnswer("");
                }}
                className="rounded-lg border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700"
              >
                Cancel
              </button>
            ) : null}
          </div>
        </form>
      </Card>
      <div className="space-y-4">
        <Card>
          <SectionHeader eyebrow="Placeholder" title="Scoring" />
          <div className="mb-4 space-y-4">
            {["Structure", "Logic", "Market sense", "Trade sense"].map((item, index) => (
              <div key={item}>
                <div className="mb-2 flex justify-between text-sm font-semibold">
                  <span>{item}</span>
                  <span className="text-slate-500">{[72, 68, 74, 61][index]}/100</span>
                </div>
                <ProgressBar value={[72, 68, 74, 61][index]} />
              </div>
            ))}
          </div>
          <AiFeedbackPanel
            feedback={feedback}
            error={feedbackError}
            emptyText="Ask for AI scoring to sharpen structure, logic, market sense, and trade sense."
          />
        </Card>
        <Card>
          <SectionHeader title="Saved answers">
            <Pill>{interviewAnswers.length}</Pill>
          </SectionHeader>
          <RecordListEmpty show={!interviewAnswers.length} message="No interview answers saved yet. Answer a prompt to build your practice bank." />
          <div className="space-y-3">
            {interviewAnswers.map((record) => (
              <article key={record.id} className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-slate-500">{formatDate(record.createdAt)} · {record.category}</p>
                    <h3 className="mt-1 text-sm font-semibold leading-5 text-slate-950">{record.question}</h3>
                  </div>
                  <RecordActions onEdit={() => editAnswer(record)} onDelete={() => setInterviewAnswers(interviewAnswers.filter((item) => item.id !== record.id))} />
                </div>
                <p className="mt-2 whitespace-pre-line text-sm leading-5 text-slate-600">{record.answer}</p>
              </article>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

function WeeklyReview({
  dailyDrills,
  causalChains,
  tradeIdeas,
  interviewAnswers
}: {
  dailyDrills: DailyDrillRecord[];
  causalChains: CausalChainRecord[];
  tradeIdeas: TradeIdeaRecord[];
  interviewAnswers: InterviewAnswerRecord[];
}) {
  const [feedback, setFeedback] = useState<AiFeedback | null>(null);
  const [isLoadingFeedback, setIsLoadingFeedback] = useState(false);
  const [feedbackError, setFeedbackError] = useState("");

  async function requestFeedback() {
    setIsLoadingFeedback(true);
    setFeedbackError("");
    try {
      const response = await fetch("/api/ai/weekly-review-feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dailyDrills, causalChains, tradeIdeas, interviewAnswers })
      });
      if (!response.ok) {
        throw new Error("Could not generate weekly feedback.");
      }
      const data = (await response.json()) as { feedback: AiFeedback };
      setFeedback(data.feedback);
    } catch {
      setFeedbackError("AI feedback is unavailable right now. Try again after the app reconnects.");
    } finally {
      setIsLoadingFeedback(false);
    }
  }

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <SectionHeader eyebrow="Weekly Review" title="Routine scorecard">
          <button
            type="button"
            onClick={requestFeedback}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700"
          >
            {isLoadingFeedback ? "Reviewing..." : "AI review"}
          </button>
        </SectionHeader>
        <div className="grid gap-3 sm:grid-cols-4">
          <Metric label="Completed drills" value={dailyDrills.length} />
          <Metric label="Causal chains" value={causalChains.length} />
          <Metric label="Trade ideas" value={tradeIdeas.length} />
          <Metric label="Interview reps" value={interviewAnswers.length} />
        </div>
        {!dailyDrills.length && !causalChains.length && !tradeIdeas.length && !interviewAnswers.length ? (
          <div className="mt-4 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 text-sm leading-6 text-slate-600">
            No saved records yet. Your review will populate as you save drills, chains, ideas, and interview answers.
          </div>
        ) : null}
        <div className="mt-4">
          <AiFeedbackPanel
            feedback={feedback}
            error={feedbackError}
            emptyText="Generate AI review feedback after you have a few saved records, or use mock feedback to preview the workflow."
          />
        </div>
      </Card>
      <Card>
        <SectionHeader title="Weak areas" />
        <div className="space-y-2">
          {weeklyReview.weakAreas.map((area) => <Pill key={area}>{area}</Pill>)}
        </div>
      </Card>
      <Card className="lg:col-span-3">
        <SectionHeader title="Next week focus" />
        <div className="grid gap-3 md:grid-cols-3">
          {weeklyReview.nextWeekFocus.map((focus, index) => (
            <div key={focus} className="rounded-lg border border-slate-100 bg-slate-50 p-4">
              <p className="label mb-2">Focus {index + 1}</p>
              <p className="text-sm font-semibold leading-6 text-slate-800">{focus}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-slate-100 bg-slate-50 p-4">
      <p className="text-3xl font-bold tracking-tight">{value}</p>
      <p className="mt-1 text-sm font-semibold text-slate-500">{label}</p>
    </div>
  );
}

function ProgressRing({ value }: { value: number }) {
  const clamped = Math.max(0, Math.min(value, 100));
  return (
    <div
      className="grid h-20 w-20 shrink-0 place-items-center rounded-full"
      style={{ background: `conic-gradient(#ffffff ${clamped}%, rgba(255,255,255,0.18) 0)` }}
      aria-label={`${clamped}% complete`}
    >
      <div className="grid h-14 w-14 place-items-center rounded-full bg-slate-950 text-center">
        <span className="text-lg font-bold text-white">{clamped}%</span>
      </div>
    </div>
  );
}

function ClassBadge({ value }: { value: AssetClass }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${assetClassStyles[value]}`}>
      {value}
    </span>
  );
}

function StatusBadge({ value, count }: { value: TradeIdeaRecord["status"]; count?: number }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${tradeStatusStyles[value]}`}>
      {count === undefined ? value : `${count} ${value}`}
    </span>
  );
}

function DifficultyBadge({ value }: { value: "Core" | "Intermediate" | "Advanced" }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${difficultyStyles[value]}`}>
      {value}
    </span>
  );
}

function RecordActions({ onEdit, onDelete }: { onEdit: () => void; onDelete: () => void }) {
  return (
    <div className="flex shrink-0 items-center gap-1">
      <button
        type="button"
        onClick={onEdit}
        className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600"
        aria-label="Edit record"
      >
        <Edit3 size={14} />
      </button>
      <button
        type="button"
        onClick={onDelete}
        className="rounded-lg border border-slate-200 bg-white p-2 text-rose-600"
        aria-label="Delete record"
      >
        <Trash2 size={14} />
      </button>
    </div>
  );
}

function RecordListEmpty({ show, message }: { show: boolean; message: string }) {
  if (!show) return null;

  return (
    <div className="mt-4 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 text-sm leading-6 text-slate-600">
      {message}
    </div>
  );
}

function AiFeedbackPanel({
  feedback,
  error,
  emptyText
}: {
  feedback: AiFeedback | null;
  error: string;
  emptyText: string;
}) {
  if (error) {
    return (
      <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm leading-6 text-rose-700">
        {error}
      </div>
    );
  }

  if (!feedback) {
    return (
      <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4">
        <Sparkles className="mb-3 text-slate-500" size={22} />
        <p className="text-sm leading-6 text-slate-600">{emptyText}</p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h3 className="font-semibold text-slate-950">AI coach notes</h3>
        <Pill tone={feedback.source === "mock" ? "slate" : "green"}>{feedback.source}</Pill>
      </div>
      <p className="text-sm leading-6 text-slate-700">{feedback.summary}</p>
      <div className="mt-4 grid gap-3 text-sm">
        <CoachLine label="Missing variables" value={feedback.missingVariables.join(", ")} />
        <CoachLine label="Priced-in challenge" value={feedback.pricedInChallenge} />
        <CoachLine label="Wrong-way test" value={feedback.wrongWayTest} />
        <CoachLine label="Clearer expression" value={feedback.clearerExpression} />
        <CoachLine label="Next action" value={feedback.nextAction} />
      </div>
    </div>
  );
}

function CoachLine({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="label mb-1">{label}</p>
      <p className="leading-6 text-slate-700">{value}</p>
    </div>
  );
}
