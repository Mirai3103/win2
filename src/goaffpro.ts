import got from "got";
import { GoogleSheetService } from "./services/sheet.service";

const totalCount = 22510;
const pageSize = 20;
const startPage = 1;
const endPage = Math.ceil(totalCount / pageSize);

function parseCommission(commission: any): string | string[] {
  if (commission.type === "percentage") {
    return `${commission.amount}% ${commission.on}`;
  } else if (commission.type === "fixed") {
    return `${commission.amount} ${commission.on}`;
  } else if (commission.type === "tiered") {
    return commission.tiers.map((tier: any) => `${tier.amount} ${tier.on}`);
  }
  return Object.entries(commission)
    .map(([key, value]) => `${key}: ${value}`)
    .join(", ");
}

async function fetchStore(page: number) {
  const url = `https://api-server-3.goaffpro.com/v1/public/sites?keyword=&country=&currency=&category=&limit=${pageSize}&offset=${
    (page - 1) * pageSize
  }`;

  const res = await got.get<any>(url, {
    responseType: "json",
  });

  return res.body.stores.map((item: any) => ({
    name: item.name,
    offer: parseCommission(item.commission),
    website: item.website,
    currency: item.currency,
    countryShare: "",
    monthlyVisits: "",
    engagementOverview: "",
  }));
}

async function main() {
  const service = new GoogleSheetService(process.env.APP_SCRIPT_URL2!);

  for (let page = startPage; page <= endPage; page++) {
    console.log(`Fetching page ${page}/${endPage}`);
    const stores = await fetchStore(page);

    await service.send({
      action: "insert",
      records: stores,
      sheetName: "goaffpro",
      spreadsheetId: process.env.SPREADSHEET_ID!,
    });

    console.log(`Inserted ${stores.length} records from page ${page}`);
  }

  console.log("All data inserted.");
}

main().catch(console.error);
