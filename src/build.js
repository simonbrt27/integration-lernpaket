const fs=require('fs'),path=require('path'),katex=require('katex');
const S=__dirname+'/';
let body=fs.readFileSync(S+'body.html','utf8');
let errors=0;
function r(tex,display){try{return katex.renderToString(tex,{displayMode:display,throwOnError:true,strict:false,output:'html'});}catch(e){errors++;console.error('KaTeX-Fehler:',e.message,'\n  in:',tex.slice(0,80));return tex;}}
body=body.replace(/\\\[([\s\S]+?)\\\]/g,(m,t)=>r(t,true));
body=body.replace(/\\\(([\s\S]+?)\\\)/g,(m,t)=>r(t,false));
// welche Fonts werden genutzt?
const used=new Set();
const fam={'katex-display':[], };
let kcss=fs.readFileSync(__dirname+'/../node_modules/katex/dist/katex.min.css','utf8');
const fontDir=__dirname+'/../node_modules/katex/dist/fonts/';
kcss=kcss.replace(/@font-face\{[^}]*\}/g,blk=>{
  const m=blk.match(/url\(fonts\/(KaTeX_[A-Za-z0-9-]+)\.woff2\)/); if(!m) return '';
  const name=m[1];
  if(/Fraktur|Script|Caligraphic|SansSerif|Typewriter/.test(name)) return '';
  const data=fs.readFileSync(fontDir+name+'.woff2').toString('base64');
  return blk.replace(/src:[^;}]*/, `src:url(data:font/woff2;base64,${data}) format("woff2")`);
});
const css=fs.readFileSync(S+'style.css','utf8'), js=fs.readFileSync(S+'app.js','utf8');
const html=`<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<title>Substitution &amp; partielle Integration – Lernpaket zur HÜ am 17.12.2026</title>
<meta name="claude:search" content="Lernseite für Mathe-LK zur Integration durch Substitution und partiellen Integration. Mit Theorie, Lernplan zum Abhaken, Übungsaufgaben mit aufklappbaren Lösungen, Probe-HÜ mit Timer, Fehlerliste und Spickzettel. Interaktive Werkzeuge: Funktionsplotter mit Flächenrechner, Ableitungs-Probe, Flächenbild der Formel und LIATE-Trainer.">
<style>${kcss}</style>
<style>${css}</style>
</head>
<body>
${body}
<script>${js}</script>
</body>
</html>`;
fs.writeFileSync(__dirname+'/../index.html',html);
console.log('KaTeX-Fehler:',errors,' Größe:',(html.length/1024).toFixed(0),'KB');
if(/\\\(|\\\[/.test(body)) console.log('WARN: unrendered delimiters remain');
