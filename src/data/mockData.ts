import {
  BarChart3,
  BookOpen,
  BrainCircuit,
  ClipboardCheck,
  LineChart,
  MessageSquareText,
  Network,
  type LucideIcon
} from "lucide-react";

export type TabId = "today" | "assets" | "chain" | "knowledge" | "trade" | "coach" | "review";

export type AssetClass = "Equity" | "Rates" | "FX" | "Commodity" | "Credit" | "Watchlist";

export type Asset = {
  id?: string;
  name: string;
  nameZh?: string;
  nameEn?: string;
  ticker: string;
  displayTicker?: string;
  apiTicker?: string;
  display_ticker?: string;
  api_ticker?: string;
  yahooTicker?: string;
  exchange?: string;
  market?: string;
  currency?: string;
  assetClass: AssetClass;
  region?: string;
  sector?: string;
  theme?: string[];
  aliases?: string[];
  watchlist?: boolean;
  price: string;
  dailyMove: string;
  daily_change_percent?: string;
  weeklyTrend: "Up" | "Down" | "Flat" | "Mixed";
  driver: string;
};

export type MarketPrice = {
  price: string;
  daily_change_percent: string;
  currency?: string;
  source: "mock" | "api";
};

export type ConceptCategory = "Equity" | "Rates" | "FX" | "Credit" | "Commodity";

export type Concept = {
  concept: string;
  category: ConceptCategory;
  definition: string;
  marketUsage: string;
  example: string;
  relatedAssets: string[];
  difficulty: "Core" | "Intermediate" | "Advanced";
};

export type TradeIdea = {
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

export type InterviewQuestion = {
  category: "market update" | "equity" | "FX" | "rates" | "credit" | "trade idea defense";
  question: string;
};

export const navItems: { id: TabId; label: string; icon: LucideIcon }[] = [
  { id: "today", label: "Today", icon: ClipboardCheck },
  { id: "assets", label: "Assets", icon: LineChart },
  { id: "chain", label: "Chain", icon: Network },
  { id: "knowledge", label: "Knowledge", icon: BookOpen },
  { id: "trade", label: "Trade", icon: BarChart3 },
  { id: "coach", label: "Coach", icon: MessageSquareText },
  { id: "review", label: "Review", icon: BrainCircuit }
];

export const checklist = [
  { label: "Update key market prices", done: true },
  { label: "Write one-sentence market view", done: true },
  { label: "Analyze one news causal chain", done: false },
  { label: "Create or update one trade idea", done: false },
  { label: "Complete one mock interview question", done: true }
];

export const assets: Asset[] = [
  { name: "S&P 500", ticker: "SPX", assetClass: "Equity", price: "5,472", dailyMove: "+0.4%", weeklyTrend: "Up", driver: "Large-cap earnings revisions remain firm." },
  { name: "Nasdaq 100", ticker: "NDX", assetClass: "Equity", price: "19,640", dailyMove: "+0.7%", weeklyTrend: "Up", driver: "AI capex optimism supports mega-cap tech." },
  { name: "Hang Seng Index", ticker: "HSI", assetClass: "Equity", price: "18,230", dailyMove: "-0.6%", weeklyTrend: "Mixed", driver: "Property headlines offset policy hopes." },
  { name: "Hang Seng Tech", ticker: "HSTECH", assetClass: "Equity", price: "3,765", dailyMove: "-0.9%", weeklyTrend: "Down", driver: "Profit-taking after platform rally." },
  { name: "CSI 300", ticker: "CSI300", assetClass: "Equity", price: "3,558", dailyMove: "+0.2%", weeklyTrend: "Flat", driver: "Macro data keeps stimulus debate alive." },
  { name: "US 2Y Yield", ticker: "US2Y", assetClass: "Rates", price: "4.71%", dailyMove: "+3 bp", weeklyTrend: "Up", driver: "Front-end reprices fewer near-term cuts." },
  { name: "US 10Y Yield", ticker: "US10Y", assetClass: "Rates", price: "4.28%", dailyMove: "+1 bp", weeklyTrend: "Flat", driver: "Growth resilience balances inflation progress." },
  { name: "DXY", ticker: "DXY", assetClass: "FX", price: "105.4", dailyMove: "+0.2%", weeklyTrend: "Up", driver: "US rate differential remains supportive." },
  { name: "USD/CNH", ticker: "USDCNH", assetClass: "FX", price: "7.27", dailyMove: "+0.1%", weeklyTrend: "Up", driver: "China growth concerns pressure CNH." },
  { name: "USD/JPY", ticker: "USDJPY", assetClass: "FX", price: "158.2", dailyMove: "+0.3%", weeklyTrend: "Up", driver: "Carry demand persists despite intervention risk." },
  { name: "Brent Oil", ticker: "CO1", assetClass: "Commodity", price: "$84.6", dailyMove: "-0.5%", weeklyTrend: "Mixed", driver: "Supply risk premium meets softer demand signals." },
  { name: "Gold", ticker: "XAU", assetClass: "Commodity", price: "$2,336", dailyMove: "+0.4%", weeklyTrend: "Up", driver: "Central bank demand cushions real-rate pressure." },
  { name: "Copper", ticker: "HG", assetClass: "Commodity", price: "$4.47", dailyMove: "-1.1%", weeklyTrend: "Down", driver: "China demand checks speculative length." },
  { name: "VIX", ticker: "VIX", assetClass: "Credit", price: "13.8", dailyMove: "+0.6 pt", weeklyTrend: "Flat", driver: "Low realized volatility keeps risk appetite intact." },
  { name: "AKTS", ticker: "AKTS", assetClass: "Watchlist", price: "$0.42", dailyMove: "-2.3%", weeklyTrend: "Down", driver: "Balance sheet questions dominate trading." },
  { name: "VRDN", ticker: "VRDN", assetClass: "Watchlist", price: "$14.80", dailyMove: "+1.5%", weeklyTrend: "Up", driver: "Pipeline read-through supports sentiment." },
  { name: "NTLA", ticker: "NTLA", assetClass: "Watchlist", price: "$24.10", dailyMove: "-0.8%", weeklyTrend: "Mixed", driver: "Gene-editing names digest trial updates." },
  { name: "DFTX", ticker: "DFTX", assetClass: "Watchlist", price: "$3.18", dailyMove: "+0.9%", weeklyTrend: "Flat", driver: "Thin liquidity magnifies small flows." },
  { name: "ASMPT", ticker: "0522.HK", assetClass: "Watchlist", price: "HK$91.2", dailyMove: "+2.1%", weeklyTrend: "Up", driver: "Advanced packaging demand remains the key debate." },
  {
    id: "huayan-robotics-01021-hk",
    name: "华沿机器人",
    nameZh: "华沿机器人",
    nameEn: "Huayan Robotics",
    ticker: "01021.HK",
    displayTicker: "01021.HK",
    apiTicker: "1021.HK",
    display_ticker: "01021.HK",
    api_ticker: "1021.HK",
    yahooTicker: "1021.HK",
    exchange: "HKEX",
    market: "Hong Kong",
    currency: "HKD",
    assetClass: "Equity",
    region: "China / Hong Kong",
    sector: "Robotics",
    theme: ["Robotics", "Embodied AI", "Industrial Automation"],
    aliases: ["华沿机器人", "Huayan Robotics", "01021", "01021.HK", "1021.HK"],
    watchlist: true,
    price: "HK$6.82",
    dailyMove: "+1.2%",
    daily_change_percent: "+1.2%",
    weeklyTrend: "Flat",
    driver: "HKEX-listed robotics name; track Robotics, Embodied AI, and Industrial Automation themes."
  },
  {
    id: "horizon-robotics-09660-hk",
    name: "地平线机器人-W",
    nameZh: "地平线机器人-W",
    nameEn: "Horizon Robotics",
    ticker: "09660.HK",
    displayTicker: "09660.HK",
    apiTicker: "9660.HK",
    display_ticker: "09660.HK",
    api_ticker: "9660.HK",
    yahooTicker: "9660.HK",
    exchange: "HKEX",
    market: "Hong Kong",
    currency: "HKD",
    assetClass: "Equity",
    region: "China / Hong Kong",
    sector: "Robotics",
    theme: ["Robotics", "Autonomous Driving", "Edge AI"],
    aliases: ["地平线机器人", "地平线机器人-W", "Horizon Robotics", "09660", "09660.HK", "9660.HK"],
    watchlist: true,
    price: "HK$4.18",
    dailyMove: "-0.7%",
    daily_change_percent: "-0.7%",
    weeklyTrend: "Flat",
    driver: "HKEX-listed robotics and edge AI name; track autonomous driving and edge AI catalysts."
  },
  { name: "SK Hynix", ticker: "000660.KS", assetClass: "Watchlist", price: "₩232,000", dailyMove: "+1.8%", weeklyTrend: "Up", driver: "HBM demand underpins memory cycle optimism." }
];

export const mockMarketPrices: Record<string, MarketPrice> = {
  "1021.HK": {
    price: "HK$6.82",
    daily_change_percent: "+1.2%",
    currency: "HKD",
    source: "mock"
  },
  "9660.HK": {
    price: "HK$4.18",
    daily_change_percent: "-0.7%",
    currency: "HKD",
    source: "mock"
  }
};

export const assetAliasMap: Record<string, string> = {
  "华沿机器人": "01021.HK",
  "huayan robotics": "01021.HK",
  "01021": "01021.HK",
  "01021.hk": "01021.HK",
  "1021.hk": "01021.HK",
  "地平线机器人": "09660.HK",
  "地平线机器人-w": "09660.HK",
  "horizon robotics": "09660.HK",
  "09660": "09660.HK",
  "09660.hk": "09660.HK",
  "9660.hk": "09660.HK"
};

export function normalizeAssetAlias(value: string) {
  return value.trim().toLowerCase();
}

export function resolveAssetAlias(value: string) {
  return assetAliasMap[normalizeAssetAlias(value)];
}

export function resolveCanonicalAsset(value: string) {
  const displayTicker = resolveAssetAlias(value);
  if (!displayTicker) return undefined;
  return assets.find((asset) => getDisplayTicker(asset) === displayTicker);
}

export function toHkexApiTicker(displayTicker: string) {
  const match = displayTicker.match(/^0*(\d+)\.HK$/i);
  return match ? `${match[1]}.HK` : displayTicker;
}

export function getDisplayTicker(asset: Pick<Asset, "displayTicker" | "display_ticker" | "ticker">) {
  return asset.display_ticker ?? asset.displayTicker ?? asset.ticker;
}

export function getApiTicker(asset: Pick<Asset, "apiTicker" | "api_ticker" | "displayTicker" | "display_ticker" | "ticker" | "exchange">) {
  if (asset.api_ticker) return asset.api_ticker;
  if (asset.apiTicker) return asset.apiTicker;

  const displayTicker = getDisplayTicker(asset);
  if (asset.exchange === "HKEX" && displayTicker) {
    return displayTicker.replace(/^0+/, "").replace(".HK", "") + ".HK";
  }

  return displayTicker || asset.ticker;
}

export function getMockMarketPrice(asset: Asset) {
  return mockMarketPrices[getApiTicker(asset)];
}

export function getAssetPriceView(asset: Asset) {
  const marketPrice = getMockMarketPrice(asset);
  const price = marketPrice?.price ?? asset.price;
  const dailyMove = marketPrice?.daily_change_percent ?? asset.daily_change_percent ?? asset.dailyMove;
  const hasPrice = Boolean(price && price.trim() && !["n/a", "na", "hkd watch"].includes(price.trim().toLowerCase()));
  const hasDailyMove = Boolean(dailyMove && dailyMove.trim() && !["n/a", "na"].includes(dailyMove.trim().toLowerCase()));

  if (!hasPrice || !hasDailyMove) {
    return {
      price: "N/A",
      dailyMove: "N/A",
      unavailable: true,
      message: "Price data unavailable"
    };
  }

  return {
    price,
    dailyMove,
    unavailable: false,
    message: ""
  };
}

export function getPriceFetchList(assetList: Asset[] = assets) {
  return assetList
    .filter((asset) => asset.assetClass === "Equity" || asset.assetClass === "Watchlist" || asset.watchlist)
    .map((asset) => ({
      asset,
      ticker: getApiTicker(asset)
    }));
}

export function logPriceFetchFailure(asset: Asset, finalTicker: string, error: unknown) {
  console.error("Price fetch failed", {
    assetName: asset.name,
    display_ticker: getDisplayTicker(asset),
    api_ticker: asset.api_ticker ?? asset.apiTicker,
    finalTicker,
    errorMessage: error instanceof Error ? error.message : String(error)
  });
}

export const concepts: Concept[] = [
  { concept: "WACC", category: "Equity", definition: "Weighted average cost of capital used to discount firm cash flows.", marketUsage: "Frames valuation sensitivity to rates and risk premia.", example: "Higher WACC lowers the present value of long-duration growth stocks.", relatedAssets: ["SPX", "NDX"], difficulty: "Core" },
  { concept: "DCF", category: "Equity", definition: "Valuation method based on discounted future free cash flows.", marketUsage: "Connects fundamentals, terminal growth, and discount rates.", example: "A lower terminal margin can overwhelm strong near-term revenue.", relatedAssets: ["ASMPT", "SK Hynix"], difficulty: "Core" },
  { concept: "P/E", category: "Equity", definition: "Price divided by earnings per share.", marketUsage: "Quickly compares equity valuation across companies or cycles.", example: "Multiple expansion can drive returns even before EPS upgrades.", relatedAssets: ["SPX", "HSI"], difficulty: "Core" },
  { concept: "Duration", category: "Rates", definition: "Sensitivity of a bond price to changes in yield.", marketUsage: "Measures how much rates exposure a portfolio carries.", example: "Long-duration bonds sell off more when yields rise.", relatedAssets: ["US10Y"], difficulty: "Core" },
  { concept: "DV01", category: "Rates", definition: "Dollar value impact of a one basis point yield move.", marketUsage: "Standardizes rate risk across bonds and swaps.", example: "A larger DV01 means the position is more sensitive to small yield changes.", relatedAssets: ["US2Y", "US10Y"], difficulty: "Intermediate" },
  { concept: "Yield Curve", category: "Rates", definition: "The term structure of interest rates across maturities.", marketUsage: "Signals growth, inflation, and policy expectations.", example: "A steepening curve can reflect stronger growth or higher term premium.", relatedAssets: ["US2Y", "US10Y"], difficulty: "Core" },
  { concept: "2s10s", category: "Rates", definition: "Spread between 10-year and 2-year Treasury yields.", marketUsage: "A compact measure of curve steepness or inversion.", example: "Bull steepening often means front-end yields fall faster than long-end yields.", relatedAssets: ["US2Y", "US10Y"], difficulty: "Intermediate" },
  { concept: "SOFR", category: "Rates", definition: "Secured Overnight Financing Rate, a key USD reference rate.", marketUsage: "Anchors floating-rate loans and derivatives.", example: "SOFR futures price expected Fed policy paths.", relatedAssets: ["US2Y"], difficulty: "Intermediate" },
  { concept: "Interest Rate Parity", category: "FX", definition: "A relationship between spot FX, forward FX, and interest rate differentials.", marketUsage: "Explains carry and forward pricing.", example: "Higher US rates can make USD forwards trade at a discount versus spot.", relatedAssets: ["DXY", "USDJPY"], difficulty: "Advanced" },
  { concept: "CDS", category: "Credit", definition: "A derivative that transfers default risk of a reference entity.", marketUsage: "Tracks market-implied credit risk.", example: "Wider CDS spreads indicate rising perceived default risk.", relatedAssets: ["Credit indices"], difficulty: "Intermediate" },
  { concept: "Credit Spread", category: "Credit", definition: "Extra yield over a risk-free benchmark to compensate for credit risk.", marketUsage: "Shows risk appetite and default compensation.", example: "Spreads tighten when growth is resilient and defaults are contained.", relatedAssets: ["HY", "IG"], difficulty: "Core" },
  { concept: "Gold vs Real Yield", category: "Commodity", definition: "Gold often competes with inflation-adjusted bond yields.", marketUsage: "Helps separate safe-haven demand from rate pressure.", example: "Falling real yields can support gold even if nominal yields are stable.", relatedAssets: ["Gold", "US10Y"], difficulty: "Intermediate" }
];

export const tradeIdeas: TradeIdea[] = [
  { asset: "Gold", direction: "Long", thesis: "Central bank demand and geopolitical hedging offset sticky real yields.", pricedIn: "Market assumes real yields cap upside.", catalyst: "Softer inflation print or renewed haven demand.", entry: "$2,310", target: "$2,420", stop: "$2,250", size: "2% NAV", risks: "USD rally, real-yield spike", reviewDate: "2026-06-28", status: "Active" },
  { asset: "USD/JPY", direction: "Long", thesis: "Carry remains attractive while BoJ normalization is gradual.", pricedIn: "Intervention risk is high but not decisive.", catalyst: "Strong US payrolls or hawkish Fed tone.", entry: "157.4", target: "161.0", stop: "155.2", size: "Small", risks: "MoF intervention, US yield reversal", reviewDate: "2026-06-30", status: "Watchlist" },
  { asset: "HS Tech", direction: "Short", thesis: "Policy hopes are priced ahead of earnings confirmation.", pricedIn: "Investors expect policy follow-through.", catalyst: "Weak consumption data.", entry: "3,830", target: "3,520", stop: "3,980", size: "Closed", risks: "Large stimulus surprise", reviewDate: "2026-06-18", status: "Closed" }
];

export const interviewQuestions: InterviewQuestion[] = [
  { category: "market update", question: "Give me a 60-second market update across equities, rates, FX, and commodities." },
  { category: "equity", question: "A company beats EPS but the stock falls 8%. Walk me through possible reasons." },
  { category: "FX", question: "What would make you bullish USD/JPY from here, and what could break the trade?" },
  { category: "rates", question: "Explain a bear steepener and name the assets you would monitor." },
  { category: "credit", question: "How do credit spreads behave when growth expectations improve but rates rise?" },
  { category: "trade idea defense", question: "Defend a long gold trade to a portfolio manager who thinks real yields are too high." }
];

export const weeklyReview = {
  completedDrills: 18,
  causalChains: 7,
  tradeIdeas: 4,
  weakAreas: ["FX forward pricing", "Credit spread drivers", "Exit discipline"],
  nextWeekFocus: ["Explain one curve move per day", "Write cleaner reverse-risk sections", "Review every active idea on Friday"]
};
