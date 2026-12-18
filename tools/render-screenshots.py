#!/usr/bin/env python3
"""Render THE CLOCKWORK AVIARY screenshots: bright painted dome world,
two owl cones + dawn gate on the cover hero, roster forget-timers,
quantified planner, giant counts. 4 shots 1024x640."""
import math, random
from PIL import Image, ImageDraw, ImageFont

W, H = 1024, 640
FB = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FS = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
def f(sz, serif=False): return ImageFont.truetype(FS if serif else FB, sz)

INK=(20,33,61); PAPER=(255,248,228); GOLD=(255,198,64); RED=(214,48,49)
TEAL=(13,148,136); GREEN=(34,197,94); DGREEN=(6,95,70); PURPLE=(124,58,237)
ORANGE=(255,140,40); PINK=(190,24,93); BLUE=(37,99,235); CREAM=(255,233,184)

def rr(d, box, r, **kw): d.rounded_rectangle(box, r, **kw)
def text(d, xy, s, sz, fill=INK, anchor="la", serif=False, stroke=0, sf=None):
    d.text(xy, s, font=f(sz, serif), fill=fill, anchor=anchor,
           stroke_width=stroke, stroke_fill=sf or fill)
def sign(d, x, y, s, sz=24, fill=INK, bg=PAPER, anchor="la"):
    bb = d.textbbox((0,0), s, font=f(sz)); w, h = bb[2]-bb[0], bb[3]-bb[1]
    if anchor=="ma": x -= w//2
    rr(d, [x-11, y-6, x+w+11, y+h+12], 10, fill=bg, outline=INK, width=3)
    d.text((x, y), s, font=f(sz), fill=fill); return w

def backdrop(img, top, mid, bot, seed, ribs=True):
    d = ImageDraw.Draw(img, "RGBA"); rnd = random.Random(seed)
    for y in range(64, 556):
        t=(y-64)/492
        c=tuple(int(top[i]+(mid[i]-top[i])*t*2) if t<.5 else int(mid[i]+(bot[i]-mid[i])*(t-.5)*2) for i in range(3))
        d.line([(0,y),(W,y)], fill=c)
    if ribs:  # glass dome ribs + panes
        for cx in range(-200, 1300, 170):
            d.arc([cx-420, -260, cx+420, 760], 20, 160, fill=(255,255,255,90), width=5)
        for r in (180, 300, 430):
            d.arc([512-r, 560-r, 512+r, 560+r], 180, 360, fill=(255,255,255,70), width=4)
    for _ in range(240):  # leaf flecks / pollen sparkle = dense texture
        x,y=rnd.uniform(0,W),rnd.uniform(80,550); r=rnd.uniform(2,6)
        col=rnd.choice([(255,255,255,110),(255,220,120,130),(20,120,80,90)])
        d.ellipse([x-r,y-r,x+r,y+r], fill=col)
    return d

def perch(d, x0,y0,x1,y1, col=(146,92,44), dark=(96,58,26)):
    rr(d,[x0,y0,x1,y1],16,fill=col,outline=dark,width=4)
    rnd=random.Random(int(x0+y0))
    for _ in range(30):
        x,y=rnd.uniform(x0+10,x1-10),rnd.uniform(y0+8,y1-8)
        d.line([(x,y),(x+rnd.uniform(14,44),y)],fill=dark,width=3)

def canopy(d, x, y, w=300, label=True, seed=5):
    rnd=random.Random(seed)
    for i in range(26):  # dense leaf cluster
        cx=x-w/2+w*rnd.random(); cy=y+rnd.uniform(-34,34); r=rnd.uniform(26,52)
        col=rnd.choice([(34,197,94),(22,163,74),(74,222,128),(21,128,61)])
        d.ellipse([cx-r,cy-r*.62,cx+r,cy+r*.62],fill=col+(235,),outline=(6,95,70,255),width=3)
    rr(d,[x-w/2,y-46,x+w/2,y+46],34,outline=(13,148,136),width=7)
    if label: sign(d, x, y-15, "CANOPY = HIDE · SAFE", 26, fill=DGREEN, anchor="ma")

def cone(d, x, y, ang, length=320, spread=0.46):
    pts=[(x,y)]
    for i in range(25):
        a=ang-spread+2*spread*i/24
        pts.append((x+length*math.cos(a), y+length*math.sin(a)))
    d.polygon(pts, fill=(255,140,40,100))
    d.line([pts[0],pts[1]],fill=(234,88,12,235),width=6)
    d.line([pts[0],pts[-1]],fill=(234,88,12,235),width=6)
    d.arc([x-length,y-length,x+length,y+length],
          math.degrees(ang-spread),math.degrees(ang+spread),fill=(234,88,12,235),width=6)

def owl(d, x, y, name, body, s=1.0, cool=None, memory=None):
    d.ellipse([x-40*s,y+44*s,x+40*s,y+62*s],fill=(0,0,0,70))
    d.ellipse([x-38*s,y-46*s,x+38*s,y+52*s],fill=body,outline=(255,255,255),width=max(3,int(5*s)))
    for k in range(3):  # belly gear rings
        r=(26-k*7)*s; d.ellipse([x-r,y+16*s-r*.7,x+r,y+16*s+r*.7],outline=GOLD,width=max(2,int(4*s)))
    for ex in (-16,16):
        d.ellipse([x+(ex-14)*s,y-34*s,x+(ex+14)*s,y-6*s],fill=(255,255,255),outline=INK,width=3)
        d.ellipse([x+(ex-5)*s,y-26*s,x+(ex+5)*s,y-16*s],fill=INK)
    d.polygon([(x-8*s,y-4*s),(x+8*s,y-4*s),(x,y+8*s)],fill=GOLD,outline=INK)
    for ex in (-30,30):  # ear tufts
        d.polygon([(x+ex*s,y-40*s),(x+(ex+12)*s,y-64*s),(x+(ex+18)*s,y-34*s)],fill=body,outline=(255,255,255))
    if cool:  # quantified cooldown bar on the body
        pct, secs = cool
        rr(d,[x-52*s,y+58*s,x+52*s,y+78*s],7,fill=(20,33,61,230),outline=(255,255,255),width=2)
        d.rectangle([x-48*s,y+62*s,x-48*s+96*s*pct/100,y+74*s],fill=RED if pct>50 else GREEN)
        text(d,(x,y+80*s),f"{pct}% -> 18% · cools {secs}s",17,fill=INK,anchor="ma",
             stroke=3,sf=(255,255,255))
    sign(d, x, y-96*s, name, int(21*s), anchor="ma")
    if memory: sign(d, x, y+104*s, memory, 20, fill=RED, anchor="ma")

def sparrow(d, x, y, s=1.0, label="YOU · KEY $560", ghost=False):
    a=120 if ghost else 255
    d.ellipse([x-36*s,y+34*s,x+36*s,y+50*s],fill=(0,0,0,70))
    d.ellipse([x-34*s,y-26*s,x+38*s,y+38*s],fill=BLUE+(a,),outline=(255,255,255,a),width=max(3,int(5*s)))
    d.ellipse([x+8*s,y-48*s,x+46*s,y-12*s],fill=(96,165,250,a),outline=(255,255,255,a),width=4)
    d.polygon([(x+44*s,y-32*s),(x+66*s,y-24*s),(x+44*s,y-16*s)],fill=GOLD+(a,),outline=INK+(a,))
    d.ellipse([x+24*s,y-38*s,x+34*s,y-28*s],fill=INK+(a,))
    d.polygon([(x-30*s,y+6*s),(x-66*s,y-14*s),(x-58*s,y+22*s)],fill=(29,78,216,a),outline=(255,255,255,a))
    # wind-up key
    d.line([(x-6*s,y-20*s),(x-30*s,y-52*s)],fill=GOLD+(a,),width=max(3,int(7*s)))
    d.ellipse([x-52*s,y-78*s,x-14*s,y-44*s],outline=GOLD+(a,),width=max(3,int(7*s)))
    d.ellipse([x-38*s,y-66*s,x-26*s,y-54*s],fill=GOLD+(a,))
    if label: sign(d, x, y+56*s, label, int(20*s), fill=BLUE, anchor="ma")

def mouse(d, x, y):
    for r in (64,44): d.ellipse([x-r,y-r*.7,x+r,y+r*.7],outline=(168,85,247,200),width=5)
    d.ellipse([x-34,y-20,x+36,y+24],fill=PURPLE,outline=(255,255,255),width=4)
    d.ellipse([x-6,y-38,x+20,y-14],fill=(216,180,254),outline=(255,255,255),width=3)
    d.polygon([(x+32,y-8),(x+56,y),(x+32,y+10)],fill=PURPLE,outline=(255,255,255))
    d.line([(x-32,y+8),(x-66,y+26)],fill=PINK,width=6)
    sign(d, x, y+40, "DECOY MOUSE 3.2s", 20, fill=PURPLE, anchor="ma")

def prints(d, pts):
    for (x,y) in pts:
        d.ellipse([x-13,y-5,x+13,y+5],fill=(255,255,255,235),outline=INK,width=2)
        d.line([(x-10,y),(x+10,y)],fill=INK,width=2)

def gate(d, x, y, s=1.0):
    d.ellipse([x-90*s,y-150*s,x+90*s,y+40*s],fill=(255,214,90,110))
    rr(d,[x-58*s,y-128*s,x+58*s,y+66*s],18,fill=(245,158,11),outline=(255,255,255),width=6)
    for k in range(-2,3): d.line([(x+k*22*s,y-120*s),(x+k*22*s,y+58*s)],fill=(146,64,14),width=5)
    d.ellipse([x-26*s,y-44*s,x+26*s,y+8*s],fill=GOLD,outline=INK,width=4)  # dawn keyhole
    sign(d, x, y+76*s, "DAWN GATE →", int(22*s), fill=(146,64,14), anchor="ma")

def bell(d, x, y, ring=False):
    if ring:
        for r in (56,88,120): d.arc([x-r,y-r,x+r,y+r],200,340,fill=RED,width=7)
    d.polygon([(x-30,y+28),(x+30,y+28),(x+14,y-26),(x-14,y-26)],fill=GOLD,outline=INK)
    d.ellipse([x-10,y+24,x+10,y+42],fill=RED,outline=INK,width=3)
    sign(d, x, y+52, "BELL -$45", 19, fill=RED, anchor="ma")

def meters(d, seen, alarm, wind):
    rr(d,[18,76,386,196],14,fill=(20,33,61,232),outline=(255,255,255),width=3)
    for i,(lab,v,col) in enumerate([("SEEN",seen,RED if seen>60 else GOLD),
                                    ("ALARM",alarm,ORANGE),("WIND",wind,TEAL)]):
        y=88+i*38; text(d,(34,y),lab,23,fill=(255,255,255))
        rr(d,[132,y+2,306,y+24],8,fill=(70,84,104))
        rr(d,[132,y+2,132+174*v/100,y+24],8,fill=col)
        text(d,(314,y),f"{v}%",24,fill=(255,255,255))

def roster(d, x, y):
    rr(d,[x,y,x+352,y+118],14,fill=(20,33,61,232),outline=(255,255,255),width=3)
    text(d,(x+16,y+8),"OWL ROSTER · turn / forget",20,fill=GOLD)
    rows=[("ODILE",ORANGE,"turn 2.4s · forget 6s"),("BRAM",PURPLE,"turn 3.1s · forget 9s"),
          ("VESPER",TEAL,"turn 1.9s · forget 12s"),("MOTH",PINK,"turn 4.0s · forget 4s")]
    for i,(n,c,t) in enumerate(rows):
        cy=y+44+i*19
        d.ellipse([x+16,cy,x+30,cy+14],fill=c,outline=(255,255,255),width=2)
        text(d,(x+38,cy-3),n,17,fill=(255,255,255))
        text(d,(x+128,cy-3),t,17,fill=(220,235,255))

def header(d, decision):
    d.rectangle([0,0,W,64],fill=INK)
    text(d,(22,11),"THE CLOCKWORK AVIARY",28,fill=GOLD,serif=True)
    text(d,(W-22,15),decision,23,fill=(255,255,255),anchor="ra")

PLANNER=[("1 BANK","+$280 · seen 18%",GREEN),("2 DECOY","mouse 3.2s · -$40",PURPLE),
         ("3 WAIT","cools 78%->34% · 6s",TEAL),("4 CARRY","caught -$560 · 82%",RED)]
def footer(d, counts):
    d.rectangle([0,556,W,H],fill=INK)
    for i,(t,note,col) in enumerate(PLANNER):
        x=14+i*186
        rr(d,[x,566,x+178,630],10,fill=(32,48,80),outline=col,width=3)
        d.rectangle([x,566,x+10,630],fill=col)
        text(d,(x+20,572),t,22,fill=(255,255,255))
        text(d,(x+20,600),note,16,fill=(210,228,255))
    text(d,(W-18,572),counts,21,fill=GOLD,anchor="ra")
    text(d,(W-18,600),"bell -$45 · dawn -$2/s",16,fill=(210,228,255),anchor="ra")

def save(img, name):
    img.save(f"screenshots/{name}", quality=88)
    import os; print(name, os.path.getsize(f"screenshots/{name}"))

# ---- 1 COVER: dome hero, TWO cones + gate on hero, decoy+prints, roster
img=Image.new("RGB",(W,H),CREAM); d=backdrop(img,(255,233,184),(191,232,216),(127,200,188),7)
perch(d,-20,452,700,512); perch(d,620,300,1044,356,(120,72,34))
canopy(d,265,482,320,seed=11); canopy(d,760,520,280,label=False,seed=12)
gate(d,905,315,1.0)
cone(d,585,315,2.75,340); cone(d,745,485,3.7,280)
prints(d,[(440,452),(488,436),(536,420),(584,404)])
mouse(d,645,392)
owl(d,585,315,"ODILE · WATCHER",(232,100,27),1.1,cool=(78,6),memory="ODILE REMEMBERS WEST")
owl(d,745,485,"VESPER",(14,116,144),0.9,cool=(41,12))
sparrow(d,430,400,1.15)
sign(d,512,204,"STEAL THE DAWN KEY UNSEEN — OR LOSE $560",27,fill=RED,anchor="ma")
meters(d,64,78,37); roster(d,652,76)
text(d,(24,524),"320 ROOSTS · 1,280 OWLS · 960 MEDALS · 24 CANOPIES",27,fill=INK,
     stroke=4,sf=(255,255,255))
header(d,"BANK $280 · CARRY $560 = LOSE ALL")
footer(d,"320 roosts · bot 320/320"); save(img,"1-the-clockwork-aviary.jpg")

# ---- 2 GEAR LOFT: giant gears, winding noise ring, near-miss cooling
img=Image.new("RGB",(W,H),CREAM); d=backdrop(img,(254,215,170),(252,211,160),(214,160,110),21,ribs=False)
for (gx,gy,gr,col) in [(180,250,150,(180,120,60)),(470,180,110,(150,95,45)),
                       (760,280,170,(196,138,74)),(960,140,90,(150,95,45))]:
    for k in range(12):
        a=k*math.pi/6
        d.line([(gx+gr*.82*math.cos(a),gy+gr*.82*math.sin(a)),
                (gx+gr*math.cos(a),gy+gr*math.sin(a))],fill=col,width=26)
    d.ellipse([gx-gr*.82,gy-gr*.82,gx+gr*.82,gy+gr*.82],fill=col,outline=(96,58,26),width=6)
    d.ellipse([gx-gr*.3,gy-gr*.3,gx+gr*.3,gy+gr*.3],fill=CREAM,outline=(96,58,26),width=5)
perch(d,-20,470,1044,528); canopy(d,250,486,360,seed=31)
cone(d,690,330,3.0,330); cone(d,155,185,0.7,270)
owl(d,690,330,"BRAM · WATCHER",PURPLE,1.15,cool=(66,9),memory="BRAM REMEMBERS EAST")
owl(d,155,185,"MOTH",PINK,0.9,cool=(22,4))
for r in (70,110,150): d.ellipse([330-r,420-r*.72,330+r,420+r*.72],outline=(37,99,235,220),width=6)
sparrow(d,330,420,1.1,label="YOU · WINDING = HEARD 150px")
sign(d,375,204,"NEAR MISS 78% -> 34% FROZEN IN CANOPY",26,fill=DGREEN,anchor="ma")
meters(d,38,34,12); roster(d,652,76)
gate(d,935,425,0.75)
header(d,"GEAR LOFT · PERCH 9/16")
footer(d,"320 roosts · 960 medals"); save(img,"2-the-gear-loft.jpg")

# ---- 3 ORCHARD ROWS: rows of trees, bell perch, prints chain to decoy
img=Image.new("RGB",(W,H),CREAM); d=backdrop(img,(224,242,254),(187,247,208),(110,200,160),41)
for i,x in enumerate(range(90,1000,150)):
    d.rectangle([x-10,300,x+10,540],fill=(120,72,34))
    canopy(d,x,250-(i%3)*36,240,label=(i==2),seed=50+i)
perch(d,-20,500,1044,552)
cone(d,300,360,0.25,330); cone(d,820,200,2.2,300)
prints(d,[(520,478),(566,456),(612,434),(658,412)])
mouse(d,712,392); bell(d,470,300,ring=True)
owl(d,300,360,"VESPER · WATCHER",(14,116,144),1.1,cool=(54,12))
owl(d,820,200,"ODILE",(232,100,27),0.95,cool=(18,6))
sparrow(d,430,462,1.1)
sign(d,470,204,"FEATHER PRINTS -> DECOY · PRINTS BETRAY 25s",25,fill=PURPLE,anchor="ma")
meters(d,52,61,58); roster(d,652,76)
header(d,"ORCHARD ROWS · PERCH 4/16")
footer(d,"1,280 owls · 24 canopies"); save(img,"3-orchard-rows.jpg")

# ---- 4 DAWN GATE: exit hero, carry decision, streak/codex
img=Image.new("RGB",(W,H),CREAM); d=backdrop(img,(255,214,165),(254,180,140),(240,130,110),61)
d.ellipse([700,-120,1120,300],fill=(255,190,80))  # rising sun
perch(d,-20,478,1044,536); canopy(d,220,492,320,seed=71)
gate(d,875,330,1.35)
cone(d,520,220,0.5,340); cone(d,180,190,0.9,270)
owl(d,520,220,"ODILE · WATCHER",(232,100,27),1.2,cool=(82,6),memory="ODILE REMEMBERS WEST")
owl(d,180,190,"BRAM",PURPLE,0.95,cool=(30,9))
prints(d,[(560,470),(610,452),(660,434)])
sparrow(d,725,445,1.2)
sign(d,645,204,"CARRY THE KEY OUT = $560 · CAUGHT = $0",27,fill=RED,anchor="ma")
sign(d,645,248,"STREAK 7 · CODEX 96 MEDALS",22,fill=DGREEN,anchor="ma")
meters(d,71,82,24); roster(d,24,206)
header(d,"DAWN GATE · FINAL PERCH 16/16")
footer(d,"bank $280 · carry $560"); save(img,"4-dawn-gate.jpg")
print("done")
