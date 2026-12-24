import subprocess,re,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
os.makedirs('web',exist_ok=True)
subprocess.run(['npx','esbuild','src/main.js','--bundle','--minify','--target=es2019','--outfile=web/jogo.js','--log-level=warning'],check=True)
h=open('src/index.html').read();css=open('src/style.css').read();js=open('web/jogo.js').read().replace('</script','<\\/script')
import os;os.makedirs('web',exist_ok=True)
subprocess.run('rm -rf web/conteudo && cp -r conteudo web/',shell=True)
b='<script src="conteudo/config.js"></script><script src="conteudo/livro/livro.js"></script>'
open('web/index.html','w').write(h.replace('<!--CSS-->','<style>'+css+'</style>').replace('<!--JS-->',b+'<script src="jogo.js"></script>'));open('web/jogo.js','w').write(js)
inl='<script>'+open('conteudo/config.js').read()+'</script><script>'+open('conteudo/livro/livro.js').read()+'</script><script>'+js+'</script>'
open('web/jogo-navegador.html','w').write(h.replace('<!--CSS-->','<style>'+css+'</style>').replace('<!--JS-->',inl));print(len(js)//1024,'KB')
