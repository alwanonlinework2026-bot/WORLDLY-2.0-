(function(){
var AK="worldly_life_arena_v1",EK="worldly_energy_v1";
var TOOLS={
"prompt-doctor":{name:"Dr. Prompt",level:1,cost:1},
"job-safety":{name:"AI Job Safety Checker",level:2,cost:1},
"slot-machine":{name:"Prompt Slot Machine",level:3,cost:1}
};
function today(){var d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function readArena(){
var s=null;try{s=JSON.parse(localStorage.getItem(AK))}catch(e){}
if(!s||typeof s!=="object")s={xp:0,streak:0,lastFull:"",day:"",done:[false,false,false],badges:[]};
var points=Number(s.xp);
s.xp=Number.isFinite(points)&&points>0?Math.floor(points):0;
return s}
function xp(){return readArena().xp}
function level(){return Math.floor(Math.sqrt(xp()/50))+1}
function rank(){var l=level();return l>=6?"Master":l>=4?"Builder":l>=2?"Explorer":"Starter"}
function nextLevelXP(){var l=level();return 50*l*l}
function maxEnergy(){return Math.min(15,3+2*(level()-1))}
function readE(){
var d=null;try{d=JSON.parse(localStorage.getItem(EK))}catch(e){}
var t=today();if(!d||typeof d!=="object"||d.day!==t)d={day:t,used:0};
d.used=Math.max(0,Math.floor(Number(d.used)||0));
return d}
function energyLeft(){return Math.max(0,maxEnergy()-Math.min(maxEnergy(),readE().used))}
function addXP(n){
var gain=Number(n);if(!Number.isFinite(gain)||gain<=0)return;
var s=readArena();s.xp+=Math.floor(gain);
try{localStorage.setItem(AK,JSON.stringify(s))}catch(e){}}
function check(id){
var t=TOOLS[id];
if(!t)return{ok:false,reason:"Unknown tool"};
if(level()<t.level)return{ok:false,reason:"Unlocks at level "+t.level};
if(energyLeft()<t.cost)return{ok:false,reason:"No AI energy left today. Earn XP to level up."};
return{ok:true}}
function use(id){
var c=check(id);if(!c.ok)return c;
var d=readE();d.used+=TOOLS[id].cost;
try{localStorage.setItem(EK,JSON.stringify(d))}catch(e){}
return{ok:true}}
window.Worldly={tools:TOOLS,xp:xp,level:level,rank:rank,nextLevelXP:nextLevelXP,maxEnergy:maxEnergy,energyLeft:energyLeft,addXP:addXP,check:check,use:use};
})();
