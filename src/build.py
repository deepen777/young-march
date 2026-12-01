# -*- coding: utf-8 -*-
"""《少年征途》单文件构建脚本：src/* -> index.html（内嵌 6 张立绘）"""
import io, base64, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)

def rd(name):
    return io.open(os.path.join(HERE, name), encoding='utf-8').read()

HEAD = '''<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<title>少年征途 · 长征十关</title>
<script src="https://cdn.jsdelivr.net/npm/three@0.149.0/build/three.min.js" onerror="window.__three_failed=true"></script>
<style>
'''

out = (HEAD + rd('css_base.css') + "\n" + rd('css_add.css') + "\n</style>\n</head>\n<body>\n"
       + rd('body.html') + '\n<script>\n'
       + rd('roles.js') + "\n" + rd('data.js') + "\n" + rd('content.js') + "\n" + rd('comic.js') + "\n" + rd('comic_svg.js') + "\n" + rd('scene.js') + "\n"
       + rd('logic1.js') + "\n" + rd('logic2.js')
       + '\n</script>\n</body>\n</html>\n')

for i in range(1, 7):
    b64 = base64.b64encode(open(os.path.join(ROOT, 'assets', 'portrait%d.jpg' % i), 'rb').read()).decode()
    out = out.replace('{{P%d}}' % i, 'data:image/jpeg;base64,' + b64)

# 科普漫画：assets/comic/comicN.jpg -> {{Cn}}（缺图则置空，UI 自动隐藏）
comic_dir = os.path.join(ROOT, 'assets', 'comic')
for i in range(1, 11):
    p = os.path.join(comic_dir, 'comic%d.jpg' % i)
    b64 = base64.b64encode(open(p, 'rb').read()).decode() if os.path.exists(p) else ''
    out = out.replace('{{C%d}}' % i, ('data:image/jpeg;base64,' + b64) if b64 else '')

target = os.path.join(ROOT, 'index.html')
tmp = target + '.tmp'
io.open(tmp, 'w', encoding='utf-8').write(out)
import time
for attempt in range(5):
    try:
        os.replace(tmp, target)
        break
    except PermissionError:
        if attempt == 4:
            os.rename(tmp, target + '.new')
            print('WARN: target locked, wrote', target + '.new')
            break
        time.sleep(1.2)
print('built', target, len(out), 'chars')
