// Makes an Excel order sheet in the browser. With pieces picked it lists those, otherwise all of them.
// The Excel library is only downloaded when somebody asks for the sheet.
export async function downloadOrderSheet(pieces) {
  const { default: writeXlsxFile } = await import('write-excel-file/browser');
  const head = (value) => ({ value, fontWeight: 'bold', backgroundColor: '#053b34', textColor: '#ffffff', height: 24 });
  const rows = [
    ['Code', 'Item', 'Description', 'Size', 'Quantity', 'Notes'].map(head),
    ...pieces.map((p) => [{ value: p.code || '' }, { value: p.name }, { value: p.note, wrap: true }, null, null, null]),
  ];
  const columns = [{ width: 12 }, { width: 30 }, { width: 44 }, { width: 14 }, { width: 12 }, { width: 34 }];
  await writeXlsxFile(rows, { columns, stickyRowsCount: 1, sheet: 'Order' }).toFile('JS Tablewares order sheet.xlsx');
}
