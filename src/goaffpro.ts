import got from "got";

const totalCount = 22510;
const pageSize = 100;
const startPage = 1;
const endPage = Math.ceil(totalCount / pageSize);
function parseCommission(commission: any) {
	if (commission.type === "percentage") {
		return `${commission.amount}% ${commission.on}`;
	} else if (commission.type === "fixed") {
		return `${commission.amount} ${commission.on}`;
	} else if (commission.type === "tiered") {
		return commission.tiers.map((tier: any) => {
			return `${tier.amount} ${tier.on}`;
		});
	}
	return Object.entries(commission)
		.map(([key, value]) => {
			`${key}: ${value}`;
		})
		.join(", ");
}

async function fetchStore(page: number) {
	const url = `https://api-server-3.goaffpro.com/v1/public/sites?keyword=&country=&currency=&category=&limit=${pageSize}&offset=${
		(page - 1) * pageSize
	}`;

	const res = await got.get<any>(url, {
		responseType: "json",
	});

	return res.body.stores.map((item: any) => {
		return {
			name: item.name,
			offer: parseCommission(item.commission),
			website: item.website,
			currency: item.currency,
			countryShare: "",
			monthlyVisits: "",
			engagementOverview: "",
		};
	});
}

Bun.write("src/goaffpro.json", JSON.stringify(await fetchStore(1)));
