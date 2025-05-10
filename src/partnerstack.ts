import { GoogleSheetService } from "./services/sheet.service";

const data = JSON.parse(await Bun.file("src/data.json").text());
const finalData = data.data.map((item: any) => {
  return {
    name: item.name,
    offer: item.group_marketplace_config.marketplace_offer,
    website: item.website,
    detail:
      "https://dash.partnerstack.com/marketplace/all/details/" + item.slug,
    countryShare: "",
    monthlyVisits: "",
    engagementOverview: "",
  };
});


function chunkArray<T>(array: T[], chunkSize: number): T[][] {
  const result: T[][] = [];
  for (let i = 0; i < array.length; i += chunkSize) {
    result.push(array.slice(i, i + chunkSize));
  }
  return result;
}

const chunks = chunkArray(finalData, 10);

const service = new GoogleSheetService(process.env.APP_SCRIPT_URL2!);

for (const chunk of chunks) {
  await service.send({
    action: "insert",
    records: chunk as any,
    sheetName: "partnerstack",
    spreadsheetId: process.env.SPREADSHEET_ID!,
  });
}