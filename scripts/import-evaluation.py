"""Read the supplied workbook once into typed, traceable frontend fixtures."""
import json
from pathlib import Path
import openpyxl

# Read the supplied workbook as a one-time fixture source.
source = Path(r'C:\Users\Admin\Downloads\bid_evaluation (3).xlsx')
book = openpyxl.load_workbook(source, data_only=True)
# Keep Excel row numbers so UI findings remain traceable.
def rows(sheet):
    values = list(book[sheet].values)
    return [dict(zip(values[0], row), sourceRow=i) for i, row in enumerate(values[1:], 2)]
# Export summary and requirement sheets together.
payload = {
    'filename': source.name,
    'tenderReference': 'tender_34a048723267',
    'ranking': rows('Ranking'),
    'records': rows('Compliance matrix'),
}
# Check the expected six bidders and 47 requirements per bidder.
assert len(payload['ranking']) == 6
assert len(payload['records']) == 282
assert all(sum(r['Bidder'] == b['Bidder'] for r in payload['records']) == 47 for b in payload['ranking'])
# Write the approved static fixture into the frontend source folder.
target = Path(__file__).resolve().parents[1] / 'src/prototype/workbook-data.json'
target.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding='utf-8')
print('Imported 6 bidders and 282 records with sheet row references.')
