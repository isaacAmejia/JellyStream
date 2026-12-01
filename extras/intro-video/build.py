import os, re, json
HERE = os.path.dirname(os.path.abspath(__file__))
src=open(os.path.join(HERE, '..', '..', 'Jellyfin.Plugin.JellyStream', 'Web', 'client.js')).read()
lines=src.split('\n')
a=next(i for i,l in enumerate(lines) if 'service intro: plays over the screen' in l)
b=next(i for i,l in enumerate(lines) if '.js-switcher svg.js-sw-logo { display: block; }' in l)
css='\n'.join(lines[a:b]).replace('\\`','`')
jo=re.search(r"const JF_OUT = '([^']*)'",src).group(1);ji=re.search(r"const JF_IN = '([^']*)'",src).group(1)
s=src.index('  const playJfIntro = () => {'); e=src.index('    document.body.appendChild(el);',s)
build=src[s:e]
s2=src.index('  const jfScore = (ac, t, part, k = 1, T = JF_T) => {'); e2=src.index('  const playJfIntro = () => {')
score=src[s2:e2]
js="""window.JF_OUT=%s;window.JF_IN=%s;const JF_T={floor:3200,dive:1000};let jfSeq=0;const lite=()=>false;
%s
window.buildIntro=()=>{%s
    document.body.appendChild(el);return {el,k,T};};
window.jfScore=jfScore;"""%(json.dumps(jo),json.dumps(ji),score,build.replace('  const playJfIntro = () => {','',1))
html="<!doctype html><html><body style='margin:0;background:#000;overflow:hidden'><style>%s</style><script>const JF_OUT=%s,JF_IN=%s;</script><script>%s</script></body></html>"%(css,json.dumps(jo),json.dumps(ji),js)
open(os.path.join(HERE, 'intro.html'), 'w').write(html)
