# -*- coding: utf-8 -*-
"""合成《少年征途》竖版宣传海报：AI 主视觉 + 排版文字"""
from PIL import Image, ImageDraw, ImageFont, ImageFilter

SRC = r"F:/比赛/changzheng/少年征途/assets/poster/vertical_movie_poster_style_il_2026-11-21T16-24-58.png"
OUT = r"F:/比赛/changzheng/少年征途/少年征途_宣传海报_竖版.png"
F_DIR = r"C:/Windows/Fonts/"

art = Image.open(SRC).convert("RGBA")
W, H = art.size
print("art size:", W, H)

overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
d = ImageDraw.Draw(overlay)

# ---- 底部渐变暗带（保证文字可读）----
grad_h = int(H * 0.34)
for i in range(grad_h):
    a = int(150 * (i / grad_h) ** 1.4)
    d.rectangle([0, H - grad_h + i, W, H - grad_h + i + 1], fill=(40, 20, 8, a))

# ---- 顶部轻微暗晕，托住标题 ----
top_h = int(H * 0.18)
for i in range(top_h):
    a = int(90 * (1 - i / top_h) ** 1.6)
    d.rectangle([0, i, W, i + 1], fill=(30, 12, 5, a))

art = Image.alpha_composite(art, overlay)
d = ImageDraw.Draw(art)

F_XK = F_DIR + "STXINGKA.TTF"   # 华文行楷：主标题
F_XW = F_DIR + "STXINWEI.TTF"   # 华文新魏：副标
F_KT = F_DIR + "STKAITI.TTF"    # 楷体：标语
F_MS = F_DIR + "msyh.ttc"       # 微软雅黑：小字
F_MSB = F_DIR + "msyhbd.ttc"

RED = (138, 26, 18, 255)
DEEP = (60, 22, 10, 255)
CREAM = (255, 244, 220, 255)
GOLD = (255, 214, 130, 255)

def text_c(draw, xy, s, font, fill, stroke=0, sc=None, anchor="mm"):
    draw.text(xy, s, font=font, fill=fill, stroke_width=stroke,
              stroke_fill=sc or fill, anchor=anchor)

# ---- 主标题 ----
f_title = ImageFont.truetype(F_XK, 200)
text_c(d, (W//2, 150), "少年征途", f_title, CREAM, stroke=10, sc=(120, 28, 16, 255))
text_c(d, (W//2, 150), "少年征途", f_title, (196, 44, 26, 255), stroke=3, sc=(120, 28, 16, 255))

# ---- 英文名 ----
f_en = ImageFont.truetype(F_MSB, 44)
text_c(d, (W//2, 290), "Y O U N G   M A R C H", f_en, CREAM, stroke=4, sc=(90, 40, 12, 255))

# ---- 副标 ----
f_sub = ImageFont.truetype(F_KT, 42)
text_c(d, (W//2, 366), "—— 重走长征路 · 少年科普闯关 ——", f_sub, (255, 236, 200, 255), stroke=3, sc=(90, 40, 12, 255))

# ---- 底部标语 ----
f_tag = ImageFont.truetype(F_XW, 64)
text_c(d, (W//2, H-390), "以少年之足，丈量二万五千里", f_tag, CREAM, stroke=6, sc=(70, 26, 10, 255))

# ---- 底部特性行 ----
f_feat = ImageFont.truetype(F_MSB, 40)
text_c(d, (W//2, H-280), "10 个关卡  ·  6 少年岗位  ·  潜行解谜  ·  历史科普", f_feat, (255, 228, 170, 255), stroke=4, sc=(60, 30, 8, 255))

# ---- 底部落款 ----
f_foot = ImageFont.truetype(F_MS, 30)
text_c(d, (W//2, H-90), "网页 3D 冒险 · AI 辅助创作 · 适合 8 岁以上少年儿童", f_foot, (255, 244, 226, 255))

# ---- 右上角红色印章 ----
seal_w, seal_h = 64, 190
sx, sy = W - 130, 120
d.rounded_rectangle([sx, sy, sx+seal_w, sy+seal_h], radius=10, fill=(178, 40, 24, 235))
f_seal = ImageFont.truetype(F_XW, 52)
for i, ch in enumerate("长征科普"):
    d.text((sx+seal_w/2, sy+30+i*44), ch, font=f_seal, fill=(255, 240, 214, 255), anchor="mm")

out = art.convert("RGB")
out.save(OUT, "PNG")
print("saved:", OUT, out.size)
