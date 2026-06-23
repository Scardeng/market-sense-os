import {
  assets,
  getApiTicker,
  getAssetPriceView,
  getDisplayTicker,
  getPriceFetchList,
  resolveAssetAlias,
  resolveCanonicalAsset,
  toHkexApiTicker
} from "../work/test-build/mockData.js";

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

const huayanAliases = ["华沿机器人", "Huayan Robotics", "01021", "01021.HK", "1021.HK"];
for (const alias of huayanAliases) {
  const asset = resolveCanonicalAsset(alias);
  assert(asset?.nameZh === "华沿机器人", `${alias} should resolve to 华沿机器人.`);
  assert(getDisplayTicker(asset) === "01021.HK", `${alias} should resolve to display ticker 01021.HK.`);
  assert(getApiTicker(asset) === "1021.HK", `${alias} should fetch with API ticker 1021.HK.`);
}

const horizonAliases = ["地平线机器人", "地平线机器人-W", "Horizon Robotics", "09660", "09660.HK", "9660.HK"];
for (const alias of horizonAliases) {
  const asset = resolveCanonicalAsset(alias);
  assert(asset?.nameZh === "地平线机器人-W", `${alias} should resolve to 地平线机器人-W.`);
  assert(getDisplayTicker(asset) === "09660.HK", `${alias} should resolve to display ticker 09660.HK.`);
  assert(getApiTicker(asset) === "9660.HK", `${alias} should fetch with API ticker 9660.HK.`);
}

assert(resolveAssetAlias("机器人") === undefined, "Resolver should not infer an exchange or asset from language alone.");
assert(resolveCanonicalAsset("机器人") === undefined, "Canonical resolver should require explicit mapping.");
assert(toHkexApiTicker("01021.HK") === "1021.HK", "HKEX API formatter should remove leading zeroes.");
assert(toHkexApiTicker("09660.HK") === "9660.HK", "HKEX API formatter should remove leading zeroes.");

const huayan = resolveCanonicalAsset("01021.HK");
const horizon = resolveCanonicalAsset("09660.HK");
const fetchTickers = getPriceFetchList().map((item) => item.ticker);

assert(getDisplayTicker(huayan) === "01021.HK", "Huayan should display the 5-digit HKEX ticker.");
assert(getApiTicker(huayan) === "1021.HK", "Huayan should fetch with the Yahoo-style ticker.");
assert(getDisplayTicker(horizon) === "09660.HK", "Horizon should display the 5-digit HKEX ticker.");
assert(getApiTicker(horizon) === "9660.HK", "Horizon should fetch with the Yahoo-style ticker.");
assert(fetchTickers.includes("1021.HK"), "Huayan should be included in the price fetch list.");
assert(fetchTickers.includes("9660.HK"), "Horizon should be included in the price fetch list.");
assert(huayan.assetClass === "Equity" && huayan.watchlist === true, "Huayan should show under Equity and Watchlist.");
assert(horizon.assetClass === "Equity" && horizon.watchlist === true, "Horizon should show under Equity and Watchlist.");

const huayanPrice = getAssetPriceView(huayan);
const horizonPrice = getAssetPriceView(horizon);
assert(huayanPrice.price !== "N/A" && huayanPrice.dailyMove !== "N/A", "Huayan should have mock price and daily change.");
assert(horizonPrice.price !== "N/A" && horizonPrice.dailyMove !== "N/A", "Horizon should have mock price and daily change.");

const missingPrice = getAssetPriceView({
  name: "Missing API Asset",
  ticker: "MISSING",
  assetClass: "Equity",
  price: "",
  dailyMove: "",
  weeklyTrend: "Flat",
  driver: "No price data."
});
assert(missingPrice.price === "N/A", "Missing API data should fall back to N/A price.");
assert(missingPrice.dailyMove === "N/A", "Missing API data should fall back to N/A daily change.");
assert(missingPrice.message === "Price data unavailable", "Missing API data should show a clear fallback message.");

const equityAndWatchlist = assets.filter((asset) => asset.assetClass === "Equity" || asset.watchlist);
assert(equityAndWatchlist.some((asset) => getDisplayTicker(asset) === "01021.HK"), "Huayan should be in Equity or Watchlist views.");
assert(equityAndWatchlist.some((asset) => getDisplayTicker(asset) === "09660.HK"), "Horizon should be in Equity or Watchlist views.");

console.log("Runtime asset resolver checks passed.");
