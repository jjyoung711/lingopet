import pymupdf, sys, json
doc = pymupdf.open(sys.argv[1]); pno = int(sys.argv[2])
page = doc[pno]
d = page.get_text('dict')
for b in d['blocks']:
    if b['type'] == 1: print('IMG', [round(x) for x in b['bbox']]); continue
    for l in b['lines']:
        t = ''.join(s['text'] for s in l['spans'])
        s0 = l['spans'][0]
        print(round(l['bbox'][0]), round(l['bbox'][1]), round(s0['size'], 1), 'B' if 'Bold' in s0['font'] or s0['flags'] & 16 else ' ', s0['font'][:22], '|', t[:110])
for ln in page.get_links():
    print('LINK', ln.get('uri') or ('page ' + str(ln.get('page'))), [round(x) for x in ln['from']])
