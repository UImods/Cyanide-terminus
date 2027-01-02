(function () {

'use strict';

function say(m){
try{
log('[RecentDock] '+String(m));
}
catch(e){
}
}

function cls(n){
try{
return r_class(n);
}
catch(e){
return 0;
}
}

function isPtr(v){
return v!==null&&v!==undefined&&v!==0&&v!=='0'&&v!=='0x0';
}

function ns(s){
try{
return r_nsstr(String(s));
}
catch(e){
return 0;
}
}

function msgM(obj,sel,a1,a2,a3,a4){
if(!isPtr(obj))return 0;
try{
return r_msg2_main(obj,sel,a1||0,a2||0,a3||0,a4||0);
}
catch(e){
return 0;
}
}

function responds(obj,sel){
if(!isPtr(obj))return false;
try{
return typeof r_responds==='function'?r_responds(obj,sel)!=0:false;
}
catch(e){
return false;
}
}

function intVal(v){
if(typeof v==='string'){
var n=parseInt(v,16);
return isFinite(n)?(n|0):0;
}
var m=Number(v);
return isFinite(m)?(m|0):0;
}

function objcStr(p,max){
if(!isPtr(p))return '';
var len=intVal(msgM(p,'length'));
if(!(len>0))return '';
var n=Math.min(len,max||120),out='';
for(var i=0;
i<n;
i++)out+=String.fromCharCode(intVal(msgM(p,'characterAtIndex:',i))&0xffff);
return out;
}

function countOf(a){
return isPtr(a)?intVal(msgM(a,'count')):-1;
}

function try0(o,s){
return (isPtr(o)&&responds(o,s))?msgM(o,s):0;
}

function num(n){
return msgM(cls('NSNumber'),'numberWithInt:',n);
}

function dblBits(x){
var buf=new ArrayBuffer(8),dv=new DataView(buf);
dv.setFloat64(0,x,true);
var lo=dv.getUint32(0,true),hi=dv.getUint32(4,true);
return '0x'+('00000000'+hi.toString(16)).slice(-8)+('00000000'+lo.toString(16)).slice(-8);
}

function parseNums(s){
var m=String(s).match(/-?\d+(?:\.\d+)?/g),a=[];
if(m)for(var i=0;
i<m.length;
i++)a.push(parseFloat(m[i]));
return a;
}

function parseNum(v){
var a=parseNums(v);
return a.length?a[0]:0;
}

function kvcNum(o,k,v){
if(!responds(o,k)||!responds(o,'setValue:forKey:'))return 0;
var n=msgM(msgM(cls('NSNumber'),'alloc'),'initWithDouble:',dblBits(v));
if(!isPtr(n))return 0;
msgM(o,'setValue:forKey:',n,ns(k));
return 1;
}

var B64='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

function b64(bytes){
var out='',i=0;
while(i<bytes.length){
var b0=bytes[i++],has1=i<bytes.length,b1=has1?bytes[i++]:0;
var has2=i<bytes.length,b2=has2?bytes[i++]:0;
out+=B64.charAt(b0>>2)+B64.charAt(((b0&3)<<4)|(b1>>4));
out+=has1?B64.charAt(((b1&15)<<2)|(b2>>6)):'=';
out+=has2?B64.charAt(b2&63):'=';
}
return out;
}

function nsvalueDoubles(values,encoding){
var buf=new ArrayBuffer(values.length*8),dv=new DataView(buf),bytes=[];
for(var i=0;
i<values.length;
i++)dv.setFloat64(i*8,values[i],true);
for(var j=0;
j<buf.byteLength;
j++)bytes.push(dv.getUint8(j));
var data=msgM(msgM(cls('NSData'),'alloc'),'initWithBase64EncodedString:options:',ns(b64(bytes)),0);
if(!isPtr(data))return 0;
var ptr=msgM(data,'bytes');
if(!isPtr(ptr))return 0;
var encStr=ns(encoding),encC=msgM(encStr,'UTF8String');
if(!isPtr(encC))return 0;
return msgM(cls('NSValue'),'valueWithBytes:objCType:',ptr,encC);
}

function val(o,k,max){
if(!responds(o,k)||!responds(o,'valueForKey:'))return 'nil';
var v=msgM(o,'valueForKey:',ns(k));
if(!isPtr(v))return 'nil';
return objcStr(msgM(v,'description'),max||70);
}

function icsOf(o){
return val(o,'iconContentScale',20);
}

function setTransformV(v,s){
var tf=nsvalueDoubles([s,0,0,s,0,0],'{CGAffineTransform=dddddd}');
if(isPtr(tf)&&responds(v,'setValue:forKey:'))msgM(v,'setValue:forKey:',tf,ns('transform'));
}

function setFrameV(v,r){
var nv=nsvalueDoubles(r,'{CGRect={CGPoint=dd}{CGSize=dd}}');
if(isPtr(nv)&&responds(v,'setValue:forKey:'))msgM(v,'setValue:forKey:',nv,ns('frame'));
}

function layoutListsOnly(userList,recentList){
var lists=[userList,recentList];
for(var i=0;
i<lists.length;
i++){
var l=lists[i];
if(!isPtr(l))continue;
if(responds(l,'setIconsNeedLayout'))msgM(l,'setIconsNeedLayout');
if(responds(l,'layoutIconsIfNeeded'))msgM(l,'layoutIconsIfNeeded');
if(responds(l,'layoutIconsNow'))msgM(l,'layoutIconsNow');
if(responds(l,'setNeedsLayout'))msgM(l,'setNeedsLayout');
if(responds(l,'layoutIfNeeded'))msgM(l,'layoutIfNeeded');
}
}

function layoutDockOnly(dockView,platter){
var views=[platter,dockView];
for(var i=0;
i<views.length;
i++){
var v=views[i];
if(!isPtr(v))continue;
if(responds(v,'setNeedsLayout'))msgM(v,'setNeedsLayout');
if(responds(v,'layoutIfNeeded'))msgM(v,'layoutIfNeeded');
}
}

function layoutHostOnly(fdc){
var v=msgM(fdc,'view');
if(isPtr(v)&&responds(v,'setNeedsLayout'))msgM(v,'setNeedsLayout');
if(isPtr(v)&&responds(v,'layoutIfNeeded'))msgM(v,'layoutIfNeeded');
}

function updPlatter(dockView){
if(responds(dockView,'updateMainPlatterMetrics'))msgM(dockView,'updateMainPlatterMetrics');
}

function report(tag,dockView,platter,userList,recentList,divider){
var o=[tag+' dv='+val(dockView,'frame',60)+' ics='+icsOf(dockView)+' tr='+val(dockView,'transform',70)+' pl='+val(platter,'frame',60)+' pb='+val(platter,'bounds',60)+' ptr='+val(platter,'transform',70)];
o.push(tag+' ul='+val(userList,'frame',50)+' ics='+icsOf(userList)+' sp='+val(userList,'iconSpacing',20));
o.push(tag+' rl='+val(recentList,'frame',50)+' ics='+icsOf(recentList)+' sp='+val(recentList,'iconSpacing',20));
o.push(tag+' div='+val(divider,'frame',50));
o.push(tag+' ulm='+val(try0(userList,'layoutMetrics'),'description',260));
for(var q=0;
q<o.length;
q++)say(o[q]);
}

var seen={
}
,out=[],applied=0;

function applyDock(fdc,tag){

if(!isPtr(fdc)){
out.push(tag+' fdc=nil');
return;
}

if(responds(fdc,'loadViewIfNeeded'))msgM(fdc,'loadViewIfNeeded');

var svc=try0(fdc,'suggestionsViewController');

var sm=isPtr(svc)?try0(svc,'suggestionsModel'):0;

var rc=isPtr(sm)?try0(sm,'recentsController'):0;

var dockView=try0(fdc,'dockView');
if(!isPtr(dockView))dockView=try0(fdc,'floatingDockView');

var platter=isPtr(dockView)?try0(dockView,'mainPlatterView'):0;

var userList=try0(fdc,'userIconListView');
if(!isPtr(userList)&&isPtr(dockView))userList=try0(dockView,'userIconListView');

var recentList=isPtr(svc)?try0(svc,'listView'):0;
if(!isPtr(recentList))recentList=try0(fdc,'recentIconListView');
if(!isPtr(recentList)&&isPtr(dockView))recentList=try0(dockView,'recentIconListView');

var divider=isPtr(dockView)?try0(dockView,'recentDividerView'):0;

if(!isPtr(sm)||!isPtr(svc)||!isPtr(dockView)||!isPtr(platter)||!isPtr(userList)||!isPtr(recentList)||!isPtr(divider)){
say(tag+' missing');
return;
}

var key='m'+String(sm);
if(seen[key]){
out.push(tag+' shared');
return;
}
seen[key]=true;

var defaults=try0(sm,'floatingDockDefaults');

if(isPtr(defaults)&&responds(defaults,'recentsEnabled')&&responds(defaults,'setRecentsEnabled:')){

if(intVal(try0(defaults,'recentsEnabled'))===0)msgM(defaults,'setRecentsEnabled:',1);

}

if(intVal(try0(sm,'recentsEnabled'))===0){

if(responds(sm,'setRecentsEnabled:'))msgM(sm,'setRecentsEnabled:',1);
else if(responds(sm,'_setRecentsEnabled:'))msgM(sm,'_setRecentsEnabled:',1);

}

if(responds(sm,'setMaxSuggestions:'))msgM(sm,'setMaxSuggestions:',2);

if(responds(sm,'maxSuggestions')&&responds(sm,'setValue:forKey:'))msgM(sm,'setValue:forKey:',num(2),ns('maxSuggestions'));

if(responds(svc,'setNumberOfRecents:'))msgM(svc,'setNumberOfRecents:',2);

if(isPtr(rc)&&responds(rc,'setNumberOfRecents:'))msgM(rc,'setNumberOfRecents:',2);

if(responds(sm,'setMaximumNumberOfRecents:'))msgM(sm,'setMaximumNumberOfRecents:',2);

if(responds(sm,'setMaxRecents:'))msgM(sm,'setMaxRecents:',2);

if(isPtr(rc)&&responds(rc,'setDelegate:'))msgM(rc,'setDelegate:',sm);

var loc=try0(userList,'iconLocation');
if(isPtr(loc)&&responds(recentList,'setIconLocation:'))msgM(recentList,'setIconLocation:',loc);

var subs=try0(divider,'subviews'),sc=countOf(subs),sepCls=cls('SBHFloatingDockSeparatorView'),nv=0,isNew=false;

for(var si=0;
si<sc;
si++){
var sv=msgM(subs,'objectAtIndex:',si);
if(isPtr(sv)&&isPtr(sepCls)&&responds(sv,'isKindOfClass:')&&intVal(msgM(sv,'isKindOfClass:',sepCls))!==0){
nv=sv;
continue;
}
msgM(sv,'setHidden:',1);
}

if(!isPtr(nv)&&isPtr(sepCls)){
nv=msgM(msgM(sepCls,'alloc'),'initWithFrame:',0);
if(isPtr(nv))isNew=true;
}

if(isPtr(nv)){

if(isNew){
msgM(nv,'setTranslatesAutoresizingMaskIntoConstraints:',0);
msgM(divider,'addSubview:',nv);
}

else msgM(nv,'setHidden:',0);

if(isNew||countOf(try0(nv,'constraints'))===0){

var cw=msgM(msgM(nv,'widthAnchor'),'constraintEqualToAnchor:multiplier:',msgM(divider,'widthAnchor'),dblBits(0.6667));

var ch=msgM(msgM(nv,'heightAnchor'),'constraintEqualToAnchor:multiplier:',msgM(divider,'heightAnchor'),dblBits(0.6667));

var cwMin=msgM(msgM(nv,'widthAnchor'),'constraintGreaterThanOrEqualToConstant:',dblBits(1.0));

var chMin=msgM(msgM(nv,'heightAnchor'),'constraintGreaterThanOrEqualToConstant:',dblBits(1.0));

var ccx=msgM(msgM(nv,'centerXAnchor'),'constraintEqualToAnchor:',msgM(divider,'centerXAnchor'));

var ccy=msgM(msgM(nv,'centerYAnchor'),'constraintEqualToAnchor:',msgM(divider,'centerYAnchor'));

if(isPtr(cw))msgM(cw,'setActive:',1);
if(isPtr(ch))msgM(ch,'setActive:',1);
if(isPtr(cwMin))msgM(cwMin,'setActive:',1);
if(isPtr(chMin))msgM(chMin,'setActive:',1);
if(isPtr(ccx))msgM(ccx,'setActive:',1);
if(isPtr(ccy))msgM(ccy,'setActive:',1);

}

}

if(responds(sm,'_reloadRecentsAndSuggestions'))msgM(sm,'_reloadRecentsAndSuggestions');

setTransformV(platter,1.0);

if(isPtr(rc)&&responds(rc,'setDelegate:'))msgM(rc,'setDelegate:',sm);

if(responds(recentList,'layoutIconsNow'))msgM(recentList,'layoutIconsNow');

if(responds(svc,'_didChangeNumberOfIcons'))msgM(svc,'_didChangeNumberOfIcons');

var uF=val(userList,'frame',80),isHoriz=false;
var mF=String(uF).match(/-?\d+(?:\.\d+)?/g);
if(mF&&mF.length>=4)isHoriz=parseFloat(mF[2])>parseFloat(mF[3]);

var oriFix=0,cols=intVal(try0(recentList,'iconColumnsForCurrentOrientation'));

if(!isHoriz&&cols!==1&&responds(recentList,'setOrientation:')){
msgM(recentList,'setOrientation:',intVal(try0(userList,'orientation')));
oriFix=1;
}

if(isPtr(nv))msgM(divider,'layoutIfNeeded');

updPlatter(dockView);
layoutListsOnly(userList,recentList);
layoutDockOnly(dockView,platter);

say(tag+' P interSp='+val(dockView,'interIconSpacing',10)+' maxInterSp='+val(dockView,'maximumInterIconSpacing',10)+' minUser='+val(dockView,'minimumUserIconSpaces',10)+' contentH='+val(dockView,'contentHeight',20)+' maxPlatH='+val(dockView,'maximumPlatterHeight',20));

report(tag+' T0',dockView,platter,userList,recentList,divider);

function refLog(t){
say(t+' refH='+val(platter,'referenceHeight',20)+' maxPlatH='+val(dockView,'maximumPlatterHeight',20)+' contentH='+val(dockView,'contentHeight',20)+' ics='+icsOf(dockView)+' pl='+val(platter,'frame',70)+' pb='+val(platter,'bounds',70));
}

var oldRef=parseNum(val(platter,'referenceHeight',20));

say(tag+' X0 plGetter='+val(dockView,'platterFrame',70)+' maxIcon='+val(dockView,'maximumIconSize',50)+' ref='+val(dockView,'_referenceIconSize',50)+' pvm='+val(dockView,'platterVerticalMargin',15)+' pad='+val(dockView,'paddingEdgeInsets',70)+' dvb='+val(dockView,'bounds',60));

var df=parseNums(val(dockView,'frame',70));
var pf=parseNums(val(platter,'frame',70));

var target=parseNum(val(dockView,'maximumPlatterHeight',20));
if(!(target>10&&target<66))target=60.48;

var usedFrame=false;

if(df.length>=4&&pf.length>=4&&df[2]<df[3]&&pf[2]>66){

var newW=target+(df[2]-pf[2]);
var nx=df[0]+(df[2]-newW)/2;

setFrameV(dockView,[nx,df[1],newW,df[3]]);

layoutListsOnly(userList,recentList);
layoutDockOnly(dockView,platter);

report(tag+' X1',dockView,platter,userList,recentList,divider);

say(tag+' X1 dvf='+val(dockView,'frame',60)+' dvb='+val(dockView,'bounds',60)+' plf='+val(platter,'frame',60)+' pb='+val(platter,'bounds',60)+' pfl='+val(dockView,'platterFrame',60)+' ptr='+val(platter,'transform',70));

layoutHostOnly(fdc);
layoutDockOnly(dockView,platter);

report(tag+' X2',dockView,platter,userList,recentList,divider);

say(tag+' X2 dvf='+val(dockView,'frame',60)+' dvb='+val(dockView,'bounds',60)+' plf='+val(platter,'frame',60)+' pb='+val(platter,'bounds',60)+' pfl='+val(dockView,'platterFrame',60));

var pf2=parseNums(val(platter,'frame',70)),pb2=parseNums(val(platter,'bounds',70));

if(pf2.length>=3&&pb2.length>=3&&pf2[2]>0&&pf2[2]<=66&&pb2[2]>0&&pb2[2]<=66){

say(tag+' FRAME_OK width='+pf2[2]+' boundsW='+pb2[2]);
setTransformV(platter,1.0);
layoutDockOnly(dockView,platter);
usedFrame=true;

}
else{

setFrameV(dockView,[nx,df[1],newW,df[3]]);
layoutDockOnly(dockView,platter);

var pf3=parseNums(val(platter,'frame',70)),pb3=parseNums(val(platter,'bounds',70));

if(pf3.length>=3&&pb3.length>=3&&pf3[2]>0&&pf3[2]<=66&&pb3[2]>0&&pb3[2]<=66){

say(tag+' FRAME_OK_REAPPLY width='+pf3[2]+' boundsW='+pb3[2]);
setTransformV(platter,1.0);
layoutDockOnly(dockView,platter);
usedFrame=true;

}
else{

say(tag+' FRAME_FAIL width='+(pf3.length>=3?pf3[2]:0));
setFrameV(dockView,df);
layoutDockOnly(dockView,platter);

}

}

}

if(!usedFrame){

var pf4=parseNums(val(platter,'frame',70)),pb4=parseNums(val(platter,'bounds',70));
var w4=pf4.length>=3?pf4[2]:0,bw4=pb4.length>=3?pb4[2]:0;

if(w4>0&&w4<=66&&bw4>0&&bw4<=66){
say(tag+' NATIVE_OK width='+w4+' boundsW='+bw4);
setTransformV(platter,1.0);
layoutDockOnly(dockView,platter);
}

else{
kvcNum(platter,'referenceHeight',oldRef);
layoutDockOnly(dockView,platter);
setTransformV(platter,0.84);
layoutListsOnly(userList,recentList);
layoutDockOnly(dockView,platter);
say(tag+' FALLBACK transform=0.84 width='+w4+' boundsW='+bw4);
}

}

report(tag+' F0',dockView,platter,userList,recentList,divider);

say(tag+' F1 maxPlatH='+val(dockView,'maximumPlatterHeight',20)+' contentH='+val(dockView,'contentHeight',20)+' pl='+val(platter,'frame',60)+' pb='+val(platter,'bounds',60)+' ptr='+val(platter,'transform',70));

applied++;

say('oriFix='+oriFix);

}

var app=msgM(cls('UIApplication'),'sharedApplication');

var set=isPtr(app)&&responds(app,'connectedScenes')?msgM(app,'connectedScenes'):0;

var arr=isPtr(set)?msgM(set,'allObjects'):0;

var n=countOf(arr);
out.push('scenes='+n);

for(var i=0;
i<n&&i<8;
i++){
var scene=msgM(arr,'objectAtIndex:',i);
if(!isPtr(scene))continue;
var fdcOuter=try0(scene,'floatingDockController');
var fdc=try0(fdcOuter,'floatingDockViewController');
if(!isPtr(fdc)&&isPtr(fdcOuter))fdc=fdcOuter;
if(!isPtr(fdc)){
out.push('S'+i+' no-fdc');
continue;
}
applyDock(fdc,'S'+i);
}

if(applied===0){
var mgr=try0(msgM(cls('SBIconController'),'sharedInstance'),'iconManager');
var fdc0=try0(mgr,'floatingDockViewController');
if(isPtr(fdc0))applyDock(fdc0,'MGR');
}

out.push('applied='+applied);

for(var li=0;
li<out.length;
li++)say('O'+(li+1)+' '+out[li]);

say('DONE');

}
)();
