import client from "./metric.client";
import dayjs from "dayjs";
const nearestMonth = dayjs().subtract(1, "month").format("YYYY-MM");
const startOfNearestMonth = dayjs(nearestMonth)
  .startOf("month")
  .format("YYYY|MM|DD");
const endOfNearestMonth = dayjs(nearestMonth)
  .endOf("month")
  .format("YYYY|MM|DD");

  console.log("Start date:", startOfNearestMonth);
    console.log("End date:", endOfNearestMonth);
function getCountryShares(resBody: any): string {
  const filters = resBody.Filters?.country || [];
  const data = resBody.Data || [];

  const idToCountryName = Object.fromEntries(
    filters.map((c: any) => [String(c.id), c.text])
  );

  return data
    .map((item: any) => {
      const countryId = String(item.Country);
      const countryName =
        idToCountryName[countryId] || `Unknown (${countryId})`;
      const sharePercent = (item.Share * 100).toFixed(2);
      return `${countryName} - ${sharePercent}%`;
    })
    .join("; ");
}

export async function getCountryShareString(website: string): Promise<string> {
  const url =
    "https://pro.similarweb.com/widgetApi/WebsiteGeography/Geography/Table";

  const params = {
    country: 999,
    includeSubDomains: true,
    webSource: "Total",
    timeGranularity: "Monthly",
    orderBy: "TotalShare desc",
    keys: website,
    pageSize: 5,
    from: startOfNearestMonth,
    to: endOfNearestMonth,
    isWindow: false,
  };

  try {
    const res = await client.get(url, {
      headers: {
        accept: "application/json",
        "accept-language":
          "vi-VN,vi;q=0.9,fr-FR;q=0.8,fr;q=0.7,en-US;q=0.6,en;q=0.5",
        "content-type": "application/json; charset=utf-8",
        priority: "u=1, i",
        referer: "https://pro.similarweb.com/",
        "sec-ch-ua":
          '"Chromium";v="136", "Google Chrome";v="136", "Not.A/Brand";v="99"',
        "sec-ch-ua-mobile": "?0",
        "sec-ch-ua-platform": '"Windows"',
        "sec-fetch-dest": "empty",
        "sec-fetch-mode": "cors",
        "sec-fetch-site": "same-origin",
        "user-agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/136.0.0.0 Safari/537.36",
        "x-requested-with": "XMLHttpRequest",
        "x-sw-page": `https://pro.similarweb.com/^#/digitalsuite/websiteanalysis/overview/website-performance/*/999/1m?webSource=Total&key=${website}`,
        "x-sw-page-view-id": "986e3211-2ae9-4908-a2ac-7619f3a30a31",
      },
      searchParams: params,
    });

    return getCountryShares(res.body);
  } catch (err: any) {
    console.error("❌ Request failed:", err.response?.body || err.message);
    return "Error";
  }
}

export async function getMonthlyVisits(website: string): Promise<any | null> {
  const url =
    "https://pro.similarweb.com/widgetApi/WebsiteOverview/EngagementVisits/SingleMetric";

  const params = {
    country: 999,
    from: startOfNearestMonth,
    to: endOfNearestMonth,
    includeSubDomains: true,
    isWindow: false,
    keys: website,
    timeGranularity: "Monthly",
    webSource: "Total",
    ShouldGetVerifiedData: false,
  };

  try {
    const res = await client.get<any>(url, {
      headers: {
        accept: "application/json",
        "content-type": "application/json; charset=utf-8",
        "sec-ch-ua":
          '"Chromium";v="136", "Google Chrome";v="136", "Not.A/Brand";v="99"',
        "sec-ch-ua-mobile": "?0",
        "sec-ch-ua-platform": '"Windows"',
        "x-requested-with": "XMLHttpRequest",
        "x-sw-page": `https://pro.similarweb.com/#/digitalsuite/websiteanalysis/overview/website-performance/*/999/1m?webSource=Total&key=${website}`,
        "x-sw-page-view-id": "23de2689-905b-4b08-9761-e99a7eae4f7a",
        Referer: "https://pro.similarweb.com/",
        "Referrer-Policy": "strict-origin-when-cross-origin",
      },
      searchParams: params,
    });

    const data = res.body.Data as Record<string, { TotalVisits: number }>;
    return Object.entries(data)?.[0]?.[1].TotalVisits;
  } catch (err: any) {
    console.error(
      "❌ Failed to fetch visits:",
      err.response?.body || err.message
    );
    return null;
  }
}

export async function getEngagementOverview(website: string): Promise<string> {
  const url =
    "https://pro.similarweb.com/widgetApi/WebsiteOverview/EngagementOverview/Table";

  const params = {
    country: 999,
    from: startOfNearestMonth,
    to: endOfNearestMonth,
    isWindow: false,
    webSource: "Total",
    isDurationChanged: true,
    isWebSourceChanged: false,
    ignoreFilterConsistency: false,
    includeSubDomains: true,
    timeGranularity: "Monthly",
    keys: website,
    ShouldGetVerifiedData: false,
  };

  try {
    const res = await client.get<any>(url, {
      headers: {
        accept: "application/json",
        "content-type": "application/json; charset=utf-8",
        "sec-ch-ua":
          '"Chromium";v="136", "Google Chrome";v="136", "Not.A/Brand";v="99"',
        "sec-ch-ua-mobile": "?0",
        "sec-ch-ua-platform": '"Windows"',
        "x-requested-with": "XMLHttpRequest",
        "x-sw-page": `https://pro.similarweb.com/#/digitalsuite/websiteanalysis/overview/website-performance/*/999/1m?webSource=Total&key=${website}`,
        "x-sw-page-view-id": "2a5aec45-1cfe-46d2-8e15-85664220bad3",
        Referer: "https://pro.similarweb.com/",
        "Referrer-Policy": "strict-origin-when-cross-origin",
      },
      searchParams: params,
    });

    const data = res.body?.Data?.[0];
    if (!data) return "No engagement data";

    const duration = secondsToHMS(data.AvgVisitDuration);
    const pages = data.PagesPerVisit?.toFixed(2);
    const bounce = (data.BounceRate * 100).toFixed(2);

    return `Avg Visit Duration: ${duration}; Pages/Visit: ${pages}; Bounce Rate: ${bounce}%`;
  } catch (err: any) {
    console.error(
      "❌ EngagementOverview error:",
      err.response?.body || err.message
    );
    return "Error";
  }
}

function secondsToHMS(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.round(seconds % 60);
  return `${mins}m ${secs}s`;
}

export function getDomainFromUrl(url: string): string {
  const match = url.match(/^(?:https?:\/\/)?(?:www\.)?([^\/]+)/);
  if (match) {
    return match[1]!;
  }
  return url;
}
