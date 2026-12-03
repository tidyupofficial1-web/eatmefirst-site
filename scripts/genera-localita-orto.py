"""Convert the three GeoNames dump files into per-country OrtoFirst catalogs.

Usage: python scripts/genera-localita-orto.py DOWNLOAD_DIR OUTPUT_DIR
Download cities500.zip, admin1CodesASCII.txt and admin2Codes.txt from GeoNames.
"""

import csv
import json
import sys
import zipfile
from pathlib import Path
src,dest=map(Path,sys.argv[1:])
dest.mkdir(parents=True,exist_ok=True)
def admin(file):
    with (src/file).open(encoding='utf-8') as stream:
        return {r[0]:list(dict.fromkeys(r[1:3])) for r in csv.reader(stream,delimiter='\t')}
regions=admin('admin1CodesASCII.txt')
provinces=admin('admin2Codes.txt')
countries={}
with zipfile.ZipFile(src/'cities500.zip') as archive:
    for line in archive.read('cities500.txt').decode('utf-8').splitlines():
        r=line.split('\t')
        if r[7] in {'PPLX','PPLH','PPLQ','PPLW','PPLS'} or not r[17]:
            continue
        code=r[8]
        district='.'.join([code,r[10],r[11]])
        region='.'.join([code,r[10]])
        data=countries.setdefault(code,{'regions':{},'provinces':{},'places':[]})
        if region in regions: data['regions'][r[10]]=regions[region]
        if district in provinces: data['provinces'][r[10]+'.'+r[11]]=provinces[district]
        elevation=int(r[15] or r[16]) if (r[15] or r[16]) else None
        data['places'].append([r[1],round(float(r[4]),4),round(float(r[5]),4),r[17],r[10],r[11],int(r[14] or 0),elevation])
for code,data in countries.items():
    (dest/(code+'.json')).write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf-8')
