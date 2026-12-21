# Builds index.html from src.html: inlines the local stylesheets so nothing blocks the first paint.
import re
s=open('src.html').read()
def inline(m):
    return '<style>'+open(m.group(1)).read()+'</style>'
s=re.sub(r'<link rel="stylesheet" href="([a-z]+\.css)">',inline,s)
open('index.html','w').write(s)
print('index.html',len(s)//1024,'KB')
