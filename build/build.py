import json,re,sys
src=open('src.html',encoding='utf-8').read()
D=json.load(open('dict.json'))
s=src
def rep(old,new,count=1):
    global s
    assert s.count(old)>=1, old[:80]
    s=s.replace(old,new,count)
# 1. no network base maps inside the artifact: empty flat layer, hide base buttons + offline note
rep("'平面图': flatLayer(),","'平面图': L.layerGroup(),")
rep('<div class="map-base" role="group" aria-label="底图样式">','<div class="map-base" role="group" aria-label="底图样式" hidden style="display:none">')
# city labels at every zoom on the overview (no base-map place names here)
rep("return curDay === 0 && map.getZoom() < 9 && labelMode !== 'off';","return curDay === 0 && labelMode !== 'off';")
rep("map.attributionControl.setPrefix(false);","map.attributionControl.setPrefix(false); map.attributionControl.addAttribution('Natural Earth · © OSM / OSRM');")
# credits text
old='地图：联网时底图来自 Esri（地形图、卫星图）和 OpenStreetMap（街道图）；没网时显示 Natural Earth 公有领域海岸轮廓。路线按 OpenStreetMap 道路数据由 OSRM 计算，车程为不堵车估算。'
new='地图：海岸轮廓来自 Natural Earth 公有领域数据。路线按 OpenStreetMap 道路数据由 OSRM 计算，车程为不堵车估算。'
rep(old,new); D[new]=D.pop(old)
rep('加州海岸五日自驾 · 手机版','加州海岸五日自驾'); D['加州海岸五日自驾']='California Coast Road Trip'
# drop service-worker/manifest bits if any
s=re.sub(r'<link rel="manifest"[^>]*>','',s)
css='''<style>
.lang-toggle{position:absolute;top:14px;right:14px;z-index:5;cursor:pointer;border:1px solid rgba(255,255,255,.55);background:rgba(10,30,24,.45);color:#fff;
 font:600 .85rem/1 system-ui,sans-serif;padding:8px 14px;border-radius:999px;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}
.lang-toggle:hover{background:rgba(10,30,24,.65)}
.lang-mini{margin-left:6px}
@media(max-width:900px){.mapwrap{height:27.2vh;min-height:176px}}
.map-hidden .mapwrap,.map-hidden .map-hint,.map-hidden #label-mode{display:none}
.map-hidden .map-foot{margin-top:6px}
.map-hide[aria-pressed=true]{background:var(--ink,#16312c);color:#fff;border-color:transparent}
.map-full{overflow:hidden}
.map-full .mapcol{position:fixed!important;inset:0;top:0;z-index:5000;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);background:var(--paper,#f6f4ec)}
.map-full .mapcard{height:100%;display:flex;flex-direction:column}
.map-full .mapwrap{flex:1 1 auto;height:auto!important;min-height:0;border-radius:0}
.map-full .map-hint{display:none}
.map-full .map-foot{padding:6px 10px 8px}
.map-full-btn[aria-pressed=true]{background:var(--ink,#16312c);color:#fff;border-color:transparent}
@media(min-width:901px){.map-hidden .layout{grid-template-columns:minmax(0,680px)}.map-hidden .mapcol{top:0;padding:12px 0 10px;z-index:1200;background:var(--paper)}}
</style>'''
rep('</head>',css+'\n</head>')
rep("['洛杉矶',[34.0522,-118.2437],'right']","['洛杉矶',[34.0522,-118.2437],'left']")
D={k:v.replace('\u2011','-') for k,v in D.items()}
D.update({'隐藏地图':'Hide map','显示地图':'Show map','全屏地图':'Full-screen map','退出全屏':'Exit full screen'})
js=open('i18n.js',encoding='utf-8').read().replace('__DICT__',json.dumps(D,ensure_ascii=False))
idx=s.rfind('</body>')
s=s[:idx]+'<script>\n'+open('maptoggle.js',encoding='utf-8').read()+'\n</script>\n<script>\n'+js+'\n</script>\n'+s[idx:]
out=sys.argv[1]
open(out,'w',encoding='utf-8').write(s)
print(len(s.encode())/1048576,'MiB', 'data URIs:', s.count('data:image'), 'sw:', 'serviceWorker' in s)
