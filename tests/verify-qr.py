"""Verify the JS QR encoder against the reference `qrcode` Python library:
for each test string, at least one of the 8 forced masks must match the
reference matrix exactly (data + ECC + placement + format info all correct).
"""
import json
import qrcode

with open('/tmp/qr-matrices.json') as f:
    data = json.load(f)

failures = 0
for text, entry in data.items():
    qr = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_L, border=0)
    qr.add_data(qrcode.util.QRData(text.encode('utf-8'), mode=qrcode.util.MODE_8BIT_BYTE))
    qr.make()
    ref = qr.modules  # list of lists of bool
    ref_size = len(ref)
    mine_best = entry['best']
    assert len(mine_best) == ref_size, f'{text}: size mismatch {len(mine_best)} vs {ref_size}'
    match_masks = [m for m, mat in entry['byMask'].items() if mat == ref]
    status = 'OK' if match_masks else 'MISMATCH'
    if not match_masks:
        failures += 1
    print(f'{status}: {text!r} size={ref_size} matching masks={match_masks} (ref version={qr.version})')

print('FAILURES:', failures)
raise SystemExit(1 if failures else 0)
