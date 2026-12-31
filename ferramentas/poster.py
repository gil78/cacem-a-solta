import random,sys
random.seed(5)
o=[]
a=o.append
a('<svg id="arte" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="ceu" x2="0" y2="1"><stop offset="0" stop-color="#1b4a9c"/><stop offset=".55" stop-color="#6fa3d6"/><stop offset="1" stop-color="#f7d9a0"/></linearGradient><linearGradient id="lat" x2="0" y2="1"><stop offset="0" stop-color="#e2402f"/><stop offset="1" stop-color="#8d1420"/></linearGradient><linearGradient id="vid" x2="0" y2="1"><stop offset="0" stop-color="#cfe4f2"/><stop offset="1" stop-color="#28415f"/></linearGradient></defs><rect width="1600" height="900" fill="url(#ceu)"/><circle cx="1130" cy="330" r="92" fill="#ffe9b0"/>')
a('<path d="M0 470Q240 380 520 420T1010 370T1600 430V900H0Z" fill="#8fb0c9"/><path d="M0 520Q330 440 700 490T1600 470V900H0Z" fill="#6d93ae"/>')
def pred(x,y,w,h,c,s,win,cols,rows,var=0):
    a(f'<path d="M{x} {y}h{w}v{h}h-{w}z" fill="{c}"/><path d="M{x+w} {y}l{w*.22:.0f} 14v{h}h-{w*.22:.0f}z" fill="{s}"/>')
    d=''
    cw=w/cols;rh=h/rows if rows else 1
    for i in range(cols):
        for j in range(rows):
            d+=f'M{x+cw*(i+.24):.0f} {y+rh*(j+.28):.0f}h{cw*.52:.0f}v{rh*.44:.0f}h-{cw*.52:.0f}z'
    a(f'<path d="{d}" fill="{win}"/>')
    if var:
        d=''.join(f'M{x+2} {y+rh*(j+.78):.0f}h{w-4}v4h-{w-4}z' for j in range(rows))
        a(f'<path d="{d}" fill="{s}"/>')
for x,y,w,h,c,s in[(40,300,90,330,'#c9d3d8','#9db0bd'),(170,350,120,280,'#d8d2c2','#b0a894'),(330,280,86,350,'#cfd6d6','#9fb0b9'),(1290,300,100,330,'#d8d2c2','#aca492'),(1430,250,96,380,'#c9d3d8','#98abb9'),(1180,390,84,240,'#d9c8b4','#b39f88'),(450,390,110,240,'#d9cbb6','#b5a48c')]:
    pred(x,y,w,h,c,s,'#6b8296',3+(w>100),max(5,h//42))
for x,y,w,h,c,s in[(-40,360,190,330,'#f3ead6','#c7b793'),(215,430,170,260,'#e9b98a','#bb8656'),(1240,410,180,290,'#f6efe0','#c9bb9b'),(1455,370,200,330,'#e7c7a0','#b4906a')]:
    pred(x,y,w,h,c,s,'#38536f',4,max(4,h//52),1)
# estação
a('<path d="M430 690V560h740v130z" fill="#38536f"/><path d="M430 640h740v50H430z" fill="#24384f"/>')
d='M430 580'
for i in range(3): d+=f'C{430+i*247+30} 440 {430+i*247+217} 440 {430+(i+1)*247} 580'
a(f'<path d="{d}v22'+''.join(f'C{430+(3-i)*247-34} 470 {430+(2-i)*247+34} 470 {430+(2-i)*247} 602' for i in range(3))+'z" fill="#fff"/>')
a(''.join(f'<path d="M{x} 700L{x+34} 380h12L{x+22} 700z" fill="#fff"/>' for x in(542,789,1036)))
a('<path d="M430 604h741v6H430z" fill="#b9cbd8"/><path d="M455 640h690v44H455z" fill="#f4f6f7"/><path d="M455 668h690v10H455z" fill="#f2b705"/>'+'<path d="'+''.join(f'M{x} 646h34v16h-34z' for x in range(472,1120,46))+'" fill="#1c2c40"/>')
a('<path d="M0 690H1600V900H0z" fill="#5b5f66"/><path d="M0 690H1600v22H0z" fill="#d9d4c6"/><path d="M0 712H1600v7H0z" fill="#9c978a"/><path d="M40 815h210l-22 13H12zM420 815h210l-6 13H408zM1010 815h210l10 13h-210zM1400 815h210l26 13h-210z" fill="#e8e6de"/>')
# plátanos
for x,y,r in[(120,600,78),(1395,610,84),(1560,590,70),(360,630,52)]:
    a(f'<path d="M{x-6} {y}h12v{705-y}h-12z" fill="#6a5744"/><circle cx="{x}" cy="{y-20}" r="{r}" fill="#3f7a46"/><circle cx="{x-r*.25:.0f}" cy="{y-20-r*.25:.0f}" r="{r*.66:.0f}" fill="#5f9a55"/>')
# carro
a('<ellipse cx="800" cy="846" rx="330" ry="20" fill="#2f3238"/><path d="M490 800C484 752 492 728 530 716L640 700C690 650 730 626 800 624H905C965 626 1000 652 1034 694L1086 712C1112 722 1118 760 1112 800C1110 818 1098 824 1080 824H520C500 824 492 816 490 800z" fill="url(#lat)"/><path d="M672 698C712 658 744 642 800 640H812V700zM828 640H900C948 642 974 660 1006 700L828 702z" fill="url(#vid)"/><path d="M505 744C620 724 980 724 1106 744" stroke="#ff8a75" stroke-width="5" fill="none"/><path d="M820 704V812M664 706C654 750 656 790 670 812M1000 706C1010 740 1004 760 990 780" stroke="#6b0f19" stroke-width="3" fill="none"/><path d="M842 738h44v7h-44z" fill="#6b0f19"/><path d="M500 736L552 722C560 738 540 756 498 758z" fill="#fff6d8"/><path d="M1102 730L1068 722C1064 744 1078 756 1110 758z" fill="#ff5a3c"/><path d="M488 788h60v18h-56z" fill="#26282d"/>')
for x in(606,1004): a(f'<circle cx="{x}" cy="808" r="50" fill="#1b1d21"/><circle cx="{x}" cy="808" r="33" fill="#c8ccd2"/><path d="'+''.join(f'M{x} 808L{x+30*c:.0f} {808+30*s:.0f}' for c,s in((1,0),(.31,.95),(-.81,.59),(-.81,-.59),(.31,-.95)))+f'" stroke="#6e747d" stroke-width="9"/><circle cx="{x}" cy="808" r="8" fill="#3a3e45"/>')
a('</svg>')
print(''.join(o))
