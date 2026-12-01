# Builds scene.html: grand.html with JellyStream's logo shapes and soundtrack (from Web/client.js) injected.
import os, re, json
HERE = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(HERE, '..', '..', 'Jellyfin.Plugin.JellyStream', 'Web', 'client.js')).read()
jo = re.search(r"const JF_OUT = '([^']*)'", src).group(1)
ji = re.search(r"const JF_IN = '([^']*)'", src).group(1)
s = src.index('  const jfScore = (ac, t, part, k = 1, T = JF_T) => {')
e = src.index('  const playJfIntro = () => {')
score = src[s:e]
inject = "<script>const JF_OUT=%s,JF_IN=%s;const JF_T={floor:3200,dive:1000};const lite=()=>false;\n%s\nwindow.jfScore=jfScore;</script>\n" % (json.dumps(jo), json.dumps(ji), score)
page = open(os.path.join(HERE, 'grand.html')).read()
page = page.replace('<div id="stage">', inject + '<div id="stage">', 1)
open(os.path.join(HERE, 'scene.html'), 'w').write(page)
