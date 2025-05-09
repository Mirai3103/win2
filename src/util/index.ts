// /util/index.ts
import got from 'got';


export async function uploadToGoogleSheet(
  endpointUrl: string,
  records: Record<string, string | number>[]
): Promise<void> {
    console.log(`🚀 Uploading ${records.length} records to Google Sheet ${endpointUrl}`);
  if (!Array.isArray(records) || records.length === 0) {
    throw new Error('records must be a non-empty array');
  }

  try {
    const response = await got.post(endpointUrl, {
      json: { records },
      responseType: 'text',
      headers: {
        'Content-Type': 'application/json',
      },
      retry:{
         limit: 0, 
      },
      
    });

    console.log(`✅ Uploaded ${records.length} rows: ${response.body}`);
  } catch (err: any) {
    // console.error('❌ Upload failed:', err.response?.body || err.message);
  }
}



import { CookieJar } from 'tough-cookie';


export async function getAccessToken(email: string, password: string): Promise<string> {
  const jar = new CookieJar();

  const client = got.extend({
    cookieJar: jar,
    headers: {
      "accept": "application/json",
      "accept-language": "vi,en-US;q=0.9,en;q=0.8",
      "authorization": "Bearer", // Cẩn thận: có thể không cần
      "content-type": "application/json",
      "priority": "u=1, i",
      "sec-ch-ua": `"Chromium";v="136", "Brave";v="136", "Not.A/Brand";v="99"`,
      "sec-ch-ua-mobile": "?0",
      "sec-ch-ua-platform": `"Windows"`,
      "sec-fetch-dest": "empty",
      "sec-fetch-mode": "cors",
      "sec-fetch-site": "same-origin",
      "sec-gpc": "1",
      "cookie": "crisp-client%2Fsession%2F05e6fabb-a838-419e-bfc5-81cf6f08e4c9=session_9d002d3d-7b49-440d-9968-9066eae700c4",
      "referer": "https://marketplace.uppromote.com/login",
      "referrer-policy": "strict-origin-when-cross-origin"
    },
    responseType: 'text',
    http2: false 
  });

  const url = "https://marketplace.uppromote.com/api/auth/login";

  const res = await client.post(url, {
    json: { email, password }
  });


  const cookies = await jar.getCookies(url);
  const accessCookie = cookies.find(c => c.key === 'marketplace_access_token');

  if (!accessCookie) {
    throw new Error("❌ Không tìm thấy access token trong cookie");
  }

  console.log("✅ Access Token:", accessCookie.value);
  return accessCookie.value;
}
