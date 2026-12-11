"""Read the supplied workbook once into typed, traceable frontend fixtures."""
import json
from pathlib import Path
import openpyxl

source = Path(r'C:\Users\Admin\Downloads\bid_evaluation (3).xlsx')
book = openpyxl.load_workbook(source, data_only=True)
def rows(sheet):
    values = list(book[sheet].values)
    return [dict(zip(values[0], row), sourceRow=i) for i, row in enumerate(values[1:], 2)]
payload = {
    'filename': source.name,
    'tenderReference': 'tender_34a048723267',
    'ranking': rows('Ranking'),
    'records': rows('Compliance matrix'),
}
assert len(payload['ranking']) == 6
assert len(payload['records']) == 282
assert all(sum(r['Bidder'] == b['Bidder'] for r in payload['records']) == 47 for b in payload['ranking'])
target = Path(__file__).resolve().parents[1] / 'src/prototype/workbook-data.json'
target.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding='utf-8')
print('Imported 6 bidders and 282 records with sheet row references.')
