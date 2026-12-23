const { createCanvas }=require('@napi-rs/canvas');
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const code=fs.readFileSync(__dirname+'/check.js','utf8');
const canvas=createCanvas(430,900),ctx=canvas.getContext('2d');
const entries={};function element(id){if(entries[id])return entries[id];let e={id,textContent:'',children:[],innerHTML:'',attrs:{},classList:{s:new Set(),add(c){this.s.add(c)},remove(c){this.s.delete(c)}},setAttribute(n,v){this.attrs[n]=v},append(...vals){this.children.push(...vals)},querySelector(q){return element(id+q)},click(){if(this.onclick)this.onclick()}};return entries[id]=e}
let raf;const scene=element('scene');scene.clientWidth=430;scene.clientHeight=900;scene.getContext=()=>ctx;
let mem={};let tick=2000;
const sandbox={document:{getElementById:element,createElement:()=>element('extra'+Math.random()),createTextNode:s=>s},localStorage:{getItem:k=>mem[k],setItem:(k,v)=>mem[k]=v},window:{devicePixelRatio:1},ResizeObserver:class{observe(){}},requestAnimationFrame:cb=>raf=cb,performance:{now:()=>tick},setTimeout:()=>0,clearTimeout(){},Math,Date,JSON,console};
vm.createContext(sandbox);vm.runInContext(code,sandbox);raf(tick);
fs.writeFileSync(__dirname+'/tree-render.png',canvas.toBuffer('image/png'));
element('snow').click();element('stars').click();element('lights').click();assert(element('lights').attrs['aria-pressed']==='false');
element('cut').click();assert(element('toast').textContent.includes('негодник'));
element('fortune').click();tick+=2200;raf(tick);assert(element('modal').classList.s.has('show'));
let first=element('cardp').textContent;assert(first);
element('close').click();element('fortune').click();assert(element('cardp').textContent===first);
element('close').click();element('nextDay').click();element('fortune').click();tick+=2200;raf(tick);assert(element('cardp').textContent!==first);
assert(Object.keys(JSON.parse(mem['tc-holiday-preview-v1']).opened).length===2);
console.log('PASS: Canvas rendering, snow/stars/lights/cut controls, reveal animation, repeat same day, distinct next day, collection persistence');
