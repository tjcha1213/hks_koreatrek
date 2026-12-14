import { sheetRequest } from "./sheets";
import { requireOrganizer } from "./organizer";
import { withPaymentWriteLock } from "./payment-placement";
import {
  LOGISTICS_HEADERS,
  logisticsMutation,
  logisticsRow,
  readLogistics,
  prepareLogisticsUpdate,
  type LogisticsInput,
} from "./logistics";
import type { Cell } from "./payment-schema";
const range = encodeURIComponent("'Logistics'!A:L");
async function hasTab() {
  const meta = await sheetRequest<{
    sheets?: { properties: { title: string } }[];
  }>("?fields=sheets.properties.title");
  return meta.sheets?.some((s) => s.properties.title === "Logistics");
}
async function readRows() {
  return (
    (
      await sheetRequest<{ values?: Cell[][] }>(
        `/values/${range}?valueRenderOption=UNFORMATTED_VALUE`,
      )
    ).values || []
  );
}
export async function getLogisticsLog() {
  await requireOrganizer();
  if (!(await hasTab())) return [];
  return readLogistics(await readRows());
}
export async function saveLogistics(
  input: LogisticsInput,
  id: string,
  updateId: string,
  version: string,
) {
  const actor = await requireOrganizer();
  return withPaymentWriteLock(
    `${process.env.GOOGLE_SHEET_ID}:Logistics`,
    async () => {
      let exists = await hasTab();
      const updates = exists ? readLogistics(await readRows()) : [];
      const update = prepareLogisticsUpdate(
        updates,
        input,
        id,
        updateId,
        version,
        actor,
        new Date().toISOString(),
      );
      if (!update) return false;
      if (!exists) {
        const sheetId = Math.floor(Math.random() * 2_000_000_000);
        try {
          await sheetRequest(":batchUpdate", "POST", {
            requests: [
              {
                addSheet: {
                  properties: {
                    sheetId,
                    title: "Logistics",
                    gridProperties: { frozenRowCount: 1 },
                  },
                },
              },
              {
                updateCells: {
                  start: { sheetId, rowIndex: 0, columnIndex: 0 },
                  rows: [
                    {
                      values: LOGISTICS_HEADERS.map((h) => ({
                        userEnteredValue: { stringValue: h },
                      })),
                    },
                  ],
                  fields: "userEnteredValue",
                },
              },
            ],
          });
        } catch (error) {
          exists = await hasTab();
          if (!exists) throw error;
          readLogistics(await readRows());
        }
      }
      await sheetRequest("/values:batchUpdate", "POST", {
        valueInputOption: "RAW",
        data: [{ range: "'Logistics'!L1", values: [["Color"]] }],
      });
      await sheetRequest(
        `/values/${range}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`,
        "POST",
        { values: [logisticsRow(update)] },
      );
      return version === "";
    },
  );
}

export async function changeLogisticsLog(
  updateId: string,
  version: string,
  input?: LogisticsInput,
) {
  await requireOrganizer();
  return withPaymentWriteLock(
    `${process.env.GOOGLE_SHEET_ID}:Logistics`,
    async () => {
      const writes = logisticsMutation(
        await readRows(),
        updateId,
        version,
        input,
      );
      if (!writes.length) return;
      await sheetRequest("/values:batchUpdate", "POST", {
        valueInputOption: "RAW",
        data: [
          { range: "'Logistics'!L1", values: [["Color"]] },
          ...writes.map((w) => ({ ...w, range: `'Logistics'!${w.range}` })),
        ],
      });
    },
  );
}
