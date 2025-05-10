import {
  GoogleSheetService,
  type UpdateRequest,
} from "./services/sheet.service";
import {
  getCountryShareString,
  getDomainFromUrl,
  getEngagementOverview,
  getMonthlyVisits,
} from "./util/metric";

const TOTAL_ROWS = 2221;
const BATCH_SIZE = 100;

const service = new GoogleSheetService(process.env.APP_SCRIPT_URL2!);
let callTime = 0;

for (let i = 358; i < TOTAL_ROWS; i += BATCH_SIZE) {
  const processRows = await service.readRange(
    process.env.SPREADSHEET_ID!,
    process.env.SHEET_NAME!,
    i,
    i + BATCH_SIZE
  );

  for (let j = 0; j < processRows.length; j++) {
    const row = processRows[j]!;
    const rowIndex = i + j;

    if (
      !row.website ||
      (row.countryShare !== "Error" &&
        row.countryShare != null &&
        row.countryShare !== "")
    ) {
      continue;
    }

    const domain = getDomainFromUrl(row.website);
    if (!domain) {
      console.log(`⚠️ Không thể lấy domain từ URL tại dòng ${rowIndex}`);
      continue;
    }

    console.log(`🔄 Đang xử lý dòng ${rowIndex} với website ${domain}`);
    callTime += 3;

    const [countryShare, monthlyVisits, engagementOverview] = await Promise.all([
      getCountryShareString(domain),
      getMonthlyVisits(domain),
      getEngagementOverview(domain),
    ]);

    const updateRow: UpdateRequest = {
      action: "update",
      rowIndex,
      record: {
        countryShare,
        monthlyVisits,
        engagementOverview,
      },
      sheetName: process.env.SHEET_NAME!,
      spreadsheetId: process.env.SPREADSHEET_ID!,
    };

    service.send(updateRow).then((data) => {
      console.log(
        `✅ Đã cập nhật dòng ${rowIndex} với website ${row.website} thành công!`,
        data
      );
    });

    await new Promise((resolve) => setTimeout(resolve, 2000)); // nghỉ 2s

    if (callTime >= 50) {
      console.log(`🕒 Nghỉ 2 phút do đạt giới hạn call`);
      await new Promise((resolve) => setTimeout(resolve, 60 * 1000));
      callTime = 0;
    }
  }
}
