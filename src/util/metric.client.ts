import fs from "fs";
import { CookieJar } from "tough-cookie";

const raw = fs.readFileSync("cookies.json", "utf-8");
const parsed = JSON.parse(raw);

const jar = new CookieJar();

for (const c of parsed.cookies) {
  const cookieStr = `${c.name}=${c.value}; Domain=${c.domain}; Path=${c.path}; ${c.secure ? "Secure;" : ""} ${c.httpOnly ? "HttpOnly;" : ""}`;
  try {
    jar.setCookieSync(cookieStr, parsed.url);
  } catch (err) {
    console.warn("❌ Không thể load cookie:", c.name, err);
  }
}

import got from "got";

const client = got.extend({
  cookieJar: jar,
  responseType: 'json',
});

export default client;