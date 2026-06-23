import { readFileSync } from "node:fs";

const source = readFileSync(new URL("../src/data/mockData.ts", import.meta.url), "utf8");

function assertIncludes(value, message) {
  if (!source.includes(value)) {
    throw new Error(message);
  }
}

assertIncludes('nameZh: "华沿机器人"', "华沿机器人 should have a canonical Chinese name.");
assertIncludes('nameEn: "Huayan Robotics"', "华沿机器人 should have a canonical English name.");
assertIncludes('ticker: "01021.HK"', "UI ticker should be 01021.HK.");
assertIncludes('displayTicker: "01021.HK"', "Huayan display ticker should be 01021.HK.");
assertIncludes('apiTicker: "1021.HK"', "API ticker should be 1021.HK.");
assertIncludes('display_ticker: "01021.HK"', "Huayan snake-case display ticker should be stored.");
assertIncludes('api_ticker: "1021.HK"', "Huayan snake-case API ticker should be stored.");
assertIncludes('daily_change_percent: "+1.2%"', "Huayan should have mock daily percent change.");
assertIncludes('yahooTicker: "1021.HK"', "Yahoo ticker should be 1021.HK.");
assertIncludes('exchange: "HKEX"', "Exchange should be HKEX.");
assertIncludes('assetClass: "Equity"', "华沿机器人 should be an Equity asset.");
assertIncludes("watchlist: true", "华沿机器人 should also appear in Watchlist.");
assertIncludes('"华沿机器人", "Huayan Robotics", "01021", "01021.HK", "1021.HK"', "Huayan aliases should be present.");
assertIncludes('nameZh: "地平线机器人-W"', "地平线机器人-W should have a canonical Chinese name.");
assertIncludes('nameEn: "Horizon Robotics"', "Horizon Robotics should have a canonical English name.");
assertIncludes('ticker: "09660.HK"', "Horizon UI ticker should be 09660.HK.");
assertIncludes('displayTicker: "09660.HK"', "Horizon display ticker should be 09660.HK.");
assertIncludes('apiTicker: "9660.HK"', "Horizon API ticker should be 9660.HK.");
assertIncludes('display_ticker: "09660.HK"', "Horizon snake-case display ticker should be stored.");
assertIncludes('api_ticker: "9660.HK"', "Horizon snake-case API ticker should be stored.");
assertIncludes('daily_change_percent: "-0.7%"', "Horizon should have mock daily percent change.");
assertIncludes('yahooTicker: "9660.HK"', "Horizon Yahoo ticker should be 9660.HK.");
assertIncludes('"地平线机器人", "地平线机器人-W", "Horizon Robotics", "09660", "09660.HK", "9660.HK"', "Horizon aliases should be present.");
assertIncludes('"horizon robotics": "09660.HK"', "Horizon Robotics should remain separate.");
assertIncludes('"地平线机器人": "09660.HK"', "地平线机器人 should resolve to 09660.HK.");
assertIncludes('"地平线机器人-w": "09660.HK"', "地平线机器人-W should remain separate.");
assertIncludes('"9660.hk": "09660.HK"', "Yahoo-style Horizon ticker should resolve to display ticker.");
assertIncludes("resolveCanonicalAsset", "A canonical asset resolver should be exported.");
assertIncludes("toHkexApiTicker", "HKEX API ticker formatter should be exported.");
assertIncludes("getApiTicker", "API ticker helper should be exported.");
assertIncludes("getAssetPriceView", "Asset price fallback helper should be exported.");
assertIncludes("getPriceFetchList", "Price fetch list helper should be exported.");
assertIncludes("logPriceFetchFailure", "Failed price fetch logging helper should be exported.");
assertIncludes('"1021.HK": {', "Huayan mock market data should use API ticker.");
assertIncludes('"9660.HK": {', "Horizon mock market data should use API ticker.");

console.log("Asset mapping checks passed.");
