import os
d=os.path.dirname(os.path.abspath(__file__))
out_dir=os.path.dirname(d)
r=lambda f:open(os.path.join(d,f),encoding='utf-8').read()
js='\n'.join(r(f) for f in ['d1.js','d2.js','d3.js','mcq1.js','mcq2.js','mcq3.js','exam.js','diagrams.js','app.js'])
assert '</script' not in js.lower()
html=f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="apple-mobile-web-app-title" content="SocPsy Rev">
<meta name="theme-color" content="#5b5bd6">
<meta name="format-detection" content="telephone=no">
<title>Social Psychology Revision Hub · HKMU</title>
<link rel="apple-touch-icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 180 180'%3E%3Crect width='180' height='180' rx='40' fill='%235b5bd6'/%3E%3Ctext x='90' y='120' font-size='100' text-anchor='middle'%3E%F0%9F%A7%A0%3C/text%3E%3C/svg%3E">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ctext y='.9em' font-size='90'%3E%F0%9F%A7%A0%3C/text%3E%3C/svg%3E">
<style>
{r('styles.css')}
</style>
</head>
<body>
<header id="topbar">
 <button id="burger" aria-label="Menu">☰</button>
 <div class="brand">🧠<span class="bt"> SocPsy</span> <small>Revision Hub</small></div>
 <div id="searchWrap"><input id="search" type="search" placeholder="Search concepts, studies, researchers…" autocomplete="off"></div>
 <div class="seg" id="modeSeg"><button data-mode="cram">⚡ <span class="hidesm">Quick </span>Cram</button><button data-mode="deep">🔬 Deep<span class="hidesm">-Dive</span></button></div>
 <button class="iconbtn" id="examBtn" title="Exam Focus filter">🎯<span class="hidesm"> Exam Focus</span></button>
 <button class="iconbtn" id="themeBtn" title="Theme">🌙</button>
</header>
<nav id="sidebar"></nav><div id="scrim"></div>
<main id="main"></main>
<div id="hltool"></div><div class="toast" id="toast"></div>
<script>
{js}
</script>
</body>
</html>'''
out=os.path.join(out_dir,'index.html')
open(out,'w',encoding='utf-8').write(html)
print(out,len(html))
