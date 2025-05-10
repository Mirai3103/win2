const data = JSON.parse(await Bun.file("src/data.json").text());
const finalData = data.data.map((item: any) => {
	return {
		name: item.name,
		offer: item.group_marketplace_config.marketplace_offer,
		website: item.website,
		detail:
			"https://dash.partnerstack.com/marketplace/all/details/" +
			item.slug,
		countryShare: "",
		monthlyVisits: "",
		engagementOverview: "",
	};
});

Bun.write("src/partnerstack.json", JSON.stringify(finalData, null, 2));
