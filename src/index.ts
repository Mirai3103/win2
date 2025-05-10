// /util/index.ts
import got from "got";
import { getAccessToken, uploadToGoogleSheet } from "./util";
import {
	getCountryShareString,
	getDomainFromUrl,
	getEngagementOverview,
	getMonthlyVisits,
} from "./util/metric";

const END_PAGE = parseInt(process.env.END_PAGE || "432");
const START_PAGE = parseInt(process.env.START_PAGE || "1");
if (isNaN(END_PAGE) || isNaN(START_PAGE)) {
	console.error(
		"❌ Lỗi: END_PAGE và START_PAGE phải là số nguyên hợp lệ."
	);
	process.exit(1);
}

const API_URL = (page: number) =>
	`https://mkp-api.uppromote.com/api/v1/marketplace-offer/find-offer/datatable/data?page=${page}&per_page=20&keyword=&sort_by=most_relevant&sort=&tab%5B0%5D=all-offers&pathPage=%2Foffers%2Ffind-offers&mobile=false`;

const SHEET_API_URL = process.env.APP_SCRIPT_URL ? process.env.APP_SCRIPT_URL : (() => { throw new Error("❌ Không tìm thấy biến môi trường APP_SCRIPT_URL"); })();

async function fetchPage(page: number, token: string) {
	const res = await got(API_URL(page), {
		headers: {
			accept: "application/json",
			authorization: `Bearer ${token}`,
			"content-type": "application/json",
		},
		responseType: "json",
	}).catch((err) => {
		console.error(
			`❌ Lỗi khi tải trang ${page}:`,
			err.response?.body || err.message
		);
		throw err;
	});

	return (res.body as any).data?.data || [];
}
export async function getWebsite(
	itemId: string,
	token: string
): Promise<string> {
	const url = `https://mkp-api.uppromote.com/api/v1/marketplace-offer/offer-detail/${itemId}`;

	const res = await got.get(url, {
		headers: {
			authorization: `Bearer ${token}`,
			referer: "https://marketplace.uppromote.com/",
			"accept-language": "vi,en-US;q=0.9,en;q=0.8",
			"sec-ch-ua": `"Chromium";v="136", "Brave";v="136", "Not.A/Brand";v="99"`,
			"sec-ch-ua-mobile": "?0",
			"sec-ch-ua-platform": '"Windows"',
			"user-agent":
				"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/136.0.0.0 Safari/537.36",
			accept: "application/json",
			"content-type": "application/json",
			priority: "u=1, i",
		},
		responseType: "json",
	});

	const website = (res.body as any)?.data?.website;
	console.log(`shopId: ${itemId} - website: ${website}`);
	if (!website) throw new Error("❌ Không tìm thấy trường `data.website`");

	return website;
}
async function transform(
	data: any[],
	token: string
): Promise<Record<string, string | number>[]> {
	// Giới hạn tốc độ gửi request 1p/1 lần
	console.log("⏳ Đang chờ 60 giây trước khi gửi tiếp...");
	await new Promise((resolve) => setTimeout(resolve, 60000));
	return Promise.all(
		data.map(async (item) => {
			const website = await getWebsite(item.shop_id, token);
			const domain = getDomainFromUrl(website);
			return {
				name: item.name,
				payment_support: Object.entries(item.payment_support || {})
					.filter(([, v]) => v === 1)
					.map(([k]) => k)
					.join(", "),
				website,
				countryShare: await getCountryShareString(domain),
				monthlyVisits: await getMonthlyVisits(domain),
				engagementOverview: await getEngagementOverview(domain),
				detail_url: `https://marketplace.uppromote.com/brand/${item.shop_id}`,
				commissionText: item.commissionText,
				categories: item.categories,
				commission: item.commission,
				cookie: item.cookie,
				promotion_details: (item.promotion_details || []).join(", "),
				payout_rate: item.payout_rate,
				apply_url: item.apply_url,
				currency: item.currency,
			};
		})
	);
}
let page = START_PAGE;

(async () => {
	const token = await getAccessToken(
		"thangcritanoronaldosiuuuu@gmail.com",
		"Thang17102003@"
	);

	let allData: Record<string, string | number>[] = [];

	console.log(`🚀 Bắt đầu tải dữ liệu và gửi lên Google Sheet...`);

	while (page <= END_PAGE) {
		console.log(`📄 Đang tải trang ${page}...`);
		const pageData = await fetchPage(page, token);
		if (pageData.length === 0) break;

		const transformed = await transform(pageData, token);
		await uploadToGoogleSheet(SHEET_API_URL, transformed); // gửi từng trang để tránh timeout
		allData.push(...transformed);

		page++;
	}

	if (allData.length === 0) {
		console.log("⚠️ Không có dữ liệu để gửi.");
	} else {
		console.log(`✅ Đã gửi tổng cộng ${allData.length} dòng.`);
	}
})().catch((err) => {
	console.error("❌ Lỗi ở page", page, err);
});
process.on("beforeExit", () => {
	console.log("🛑 Kết thúc chương trình ở page", page);
});
