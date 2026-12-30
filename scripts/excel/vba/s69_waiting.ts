function main(workbook: ExcelScript.Workbook) {
  // Counts the requests that are waiting, and gives the result to the flow
  const table = workbook.getTable("Requests");
  const rows = table.getRangeBetweenHeaderAndTotal().getValues();
  let count = 0;
  let total = 0;
  for (const row of rows) {
    if (row[4] === "Waiting") {
      count = count + 1;
      total = total + Number(row[3]);
    }
  }
  return { count: count, total: total };
}
