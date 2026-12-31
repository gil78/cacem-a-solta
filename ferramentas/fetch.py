# Overture Maps (dados OpenStreetMap, ODbL) -> data/*.json
import pyarrow.dataset as ds, pyarrow.fs as fs, pyarrow.compute as pc, json, time, shapely, os
B=(-9.325,38.750,-9.270,38.786); R="overturemaps-us-west-2/release/2026-12-16.0"
S=fs.S3FileSystem(anonymous=True,region="us-west-2",proxy_options=os.environ.get("HTTPS_PROXY"))
f=(pc.field("bbox","xmin")<B[2])&(pc.field("bbox","xmax")>B[0])&(pc.field("bbox","ymin")<B[3])&(pc.field("bbox","ymax")>B[1])
for th,ty in [("transportation","segment"),("buildings","building"),("buildings","building_part"),("places","place"),("base","land_use"),("base","land"),("base","water"),("base","infrastructure")]:
    t=time.time()
    try:
        d=ds.dataset(f"{R}/theme={th}/type={ty}/",filesystem=S,format="parquet")
        rows=d.to_table(filter=f).to_pylist()
        with open(f"data/{ty}.json","w") as o:
            for r in rows:
                r["geometry"]=shapely.from_wkb(r["geometry"]).wkt; o.write(json.dumps(r,default=str,ensure_ascii=False)+"\n")
        print(ty,len(rows),round(time.time()-t),flush=True)
    except Exception as e: print(ty,repr(e)[:400],flush=True)
