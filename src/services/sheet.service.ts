export type SpreadsheetAction = "insert" | "update" | "delete";

export type BasePayload = {
  spreadsheetId: string;
  sheetName: string;
  action: SpreadsheetAction;
};

export type InsertRequest = BasePayload & {
  action: "insert";
  records: Record<string, string | number | boolean | null>[];
};

export type UpdateRequest = BasePayload & {
  action: "update";
  rowIndex: number;
  record: Partial<Record<string, string | number | boolean | null>>;
};

export type DeleteRequest = BasePayload & {
  action: "delete";
  rowIndex: number;
};

export type SpreadsheetRequest = InsertRequest | UpdateRequest | DeleteRequest;

export class GoogleSheetService {
  constructor(private readonly endpoint: string) {}

  async send(request: SpreadsheetRequest): Promise<string> {
    const res = await fetch(this.endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(request),
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Request failed: ${res.status} ${text}`);
    }

    return await res.text();
  }
  async readRange(
    sheetId: string,
    sheetName: string,
    startRowIndex: number,
    endRowIndex: number
  ) : Promise<Array<Record<string, any>>> {
    const url = new URL(this.endpoint);
    url.searchParams.set("spreadsheetId", sheetId);
    url.searchParams.set("sheetName", sheetName);
    url.searchParams.set("startRowIndex", startRowIndex.toString());
    url.searchParams.set("endRowIndex", endRowIndex.toString());
    const res = await fetch(url.toString());
    if (!res.ok) throw new Error(await res.text());
    console.log(url.toString());
    return await res.json() as any; // Trả về Array<Record<string, any>>
  }
}




