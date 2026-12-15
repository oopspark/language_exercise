const $ = s => document.querySelector(s)
const sets = [
 ['햇살이 나뭇잎 사이로 부드럽게 스며듭니다.','작은 발걸음이 모여 긴 여행이 됩니다.','비가 그친 골목에 풀 향기가 가득했다.','기차 창밖으로 푸른 들판이 펼쳐졌다.','오늘은 조금 일찍 일어나 산책을 했다.','바람이 불 때마다 풍경이 맑게 울린다.','잔잔한 호수 위로 달빛이 번졌다.','좋아하는 노래를 들으며 저녁을 준비했다.','구름 사이로 별이 하나둘 보이기 시작했다.','따뜻한 차 한 잔으로 하루를 마무리했다.'],
 ['Sunlight filters gently through the leaves.','Small steps can take you a long way.','The air smells fresh after the rain.','Green fields stretch beyond the railway.','I went for a walk before breakfast.','The wind chimes ring in the breeze.','Moonlight shines on the quiet lake.','Music fills the kitchen as we cook.','Stars appear between the clouds.','The day ends with a warm cup of tea.'],
 ['阳光透过树叶洒在地上。','每天走一小步也能走得很远。','雨后的空气很清新。','窗外是一片绿色的田野。','今天早上我出去散步了。','微风吹响了窗边的风铃。','月光照在平静的湖面上。','我喜欢一边听歌一边做饭。','星星从云层中露了出来。','睡觉前我喝了一杯热茶。']
]
const words = ['햇살 바다 무지개 산책 구름 바람 모래 하늘 별빛 숲길 나무 봄날 꽃잎 마음 여행','sunshine ocean rainbow walk cloud wind sand sky starlight forest tree spring leaf heart travel','阳光 大海 彩虹 散步 白云 微风 沙子 天空 星光 森林 大树 春天 叶子 心情 旅行']
// Match whole phrases so readings can vary with context.
const readings = new Map([...sets[2], ...words[2].split(' ')].map((text,i)=>[text, [
 'yáng guāng tòu guò shù yè sǎ zài dì shang',
 'měi tiān zǒu yì xiǎo bù yě néng zǒu de hěn yuǎn',
 'yǔ hòu de kōng qì hěn qīng xīn',
 'chuāng wài shì yí piàn lǜ sè de tián yě',
 'jīn tiān zǎo shang wǒ chū qù sàn bù le',
 'wēi fēng chuī xiǎng le chuāng biān de fēng líng',
 'yuè guāng zhào zài píng jìng de hú miàn shàng',
 'wǒ xǐ huan yì biān tīng gē yì biān zuò fàn',
 'xīng xing cóng yún céng zhōng lòu le chū lái',
 'shuì jiào qián wǒ hē le yì bēi rè chá',
 'yáng guāng','dà hǎi','cǎi hóng','sàn bù','bái yún','wēi fēng','shā zi',
 'tiān kōng','xīng guāng','sēn lín','dà shù','chūn tiān','yè zi','xīn qíng','lǚ xíng'
][i]]))
function pinyinFor(text){
 return text.match(/[^。]+。?/g).flatMap(phrase=>{
   const syllables=readings.get(phrase)?.split(' ') || []
   return Array.from(phrase,(_,i)=>syllables[i])
 })
}
const input = $('#entry'), mode = $('#mode'), dialog = $('dialog')
const tabs = [...$('#languages').children]
let lang=new URLSearchParams(location.search).get('lang')==='zh'?2:0, items, index, start, total, hits, strokes, composing=false
const records=JSON.parse(localStorage.getItem('tadak')||'[]')
function reset(shuffle=true){
 const list=mode.selectedIndex===1?words[lang].split(' '):[...sets[lang]]
 if(shuffle) for(let i=list.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1))
   ;[list[i],list[j]]=[list[j],list[i]]
 }
 items=mode.selectedIndex===2?Array.from({length:5},(_,i)=>list.slice(i*2,i*2+2).join(lang===2?'':' ')):list.slice(0,5)
 index=start=total=hits=strokes=0
 tabs.forEach((t,i)=>t.classList.toggle('active',i===lang))
 $('#unit').textContent=['타/분','WPM','CPM'][lang]
 input.lang=['ko','en','zh'][lang]
 prepare()
}
function prepare(){
 input.value=''
 composing=false
 $('#count').textContent=(mode.selectedIndex===1?'단어 ':'문장 ')+(index+1)+' / 5'
 $('progress').value=index
 $('#next').innerHTML=(index===4?'결과 보기':mode.selectedIndex===1?'다음 단어':'다음 문장')+' <kbd>↵</kbd>'
 render()
}
function weight(c){
 const n=c.charCodeAt(0)-44032
 if(lang||n<0||n>11171)return 1
 return 2+Number(n%28!==0)+Number([3,5,6,9,10,11,12,13,14,15,18].includes(n%28))+Number([9,10,11,14,15,16,19].includes(Math.floor(n/28)%21))
}
function measure(){
 const target=items[index], value=input.value
 let correct=hits, units=strokes
 for(let i=0;i<value.length;i++)if(value[i]===target[i]){
   correct++
   units+=weight(value[i])
 }
 const length=total+Math.max(value.length,target.length)
 const typed=total+value.length
 const seconds=start?(performance.now()-start)/1000:0
 $('#speed').textContent=Math.round(units*60/Math.max(seconds,1)/(lang===1?5:1))
 $('#accuracy').textContent=typed?Math.round(correct*100/typed):100
 $('#timer').textContent=[seconds/60,seconds%60].map(n=>String(Math.floor(n)).padStart(2,'0')).join(':')
 return {correct,units,length}
}
function render(){
 const target=items[index], value=input.value
 const tones=lang===2?pinyinFor(target):[]
 $('#prompt').lang=input.lang
 $('#prompt').replaceChildren(...[...target].map((c,i)=>{
   const span=document.createElement('span')
   span.textContent=c
   span.className=i===value.length?'current':i<value.length?(value[i]===c?'good':'bad'):''
   if(tones[i]){
     const pair=document.createElement('span')
     pair.className='syllable'
     const tone=document.createElement('small')
     tone.lang='zh-Latn'
     tone.textContent=tones[i]
     pair.append(tone,span)
     return pair
   }
   return span
 }))
 $('#hint').textContent=!start?'첫 글자를 입력하면 시간이 시작됩니다':value===target?'잘했어요! Enter를 눌러 주세요':value.length>=target.length?'오타를 수정하거나 Enter로 넘어가세요':'입력 후 Enter를 눌러 주세요'
 measure()
}
function begin(){if(!start)start=performance.now()}
input.oncompositionstart=()=>{begin();composing=true}
input.oncompositionend=()=>{composing=false;render()}
input.oninput=e=>{begin();if(!composing&&!e.isComposing)render()}
setInterval(()=>{if(start&&!composing)measure()},250)
function show(title,lines){
 $('h2').textContent=title
 $('#summary').innerText=lines.join('\n')
 dialog.showModal()
}
function next(){
 input.focus()
 if(composing||!input.value)return
 const {correct,units,length}=measure()
 hits=correct;strokes=units;total=length
 if(++index<5)return prepare()
 const result=tabs[lang].textContent+' · '+mode.value+' · '+$('#speed').textContent+' '+$('#unit').textContent+' · '+Math.round(hits*100/total)+'% · '+$('#timer').textContent
 records.unshift(new Date().toLocaleDateString('ko-KR')+'\n'+result)
 localStorage.setItem('tadak',JSON.stringify(records.slice(0,100)))
 reset()
 show('연습 완료',[result])
}
input.onkeydown=e=>{
 if(e.key==='Enter'&&!e.isComposing&&e.keyCode!==229){
   e.preventDefault()
   next()
 }
}
$('#next').onclick=next
$('#reset').onclick=()=>{reset();input.focus()}
mode.onchange=()=>reset()
tabs.forEach((t,i)=>t.onclick=()=>{lang=i;reset(false);input.focus()})
$('#records').onclick=()=>show('연습 기록',records.length?records:['아직 완료한 연습이 없습니다.'])
$('#close').onclick=()=>dialog.close()
document.body.classList.toggle('dark',localStorage.theme==='dark')
$('#theme').onclick=()=>localStorage.theme=document.body.classList.toggle('dark')?'dark':'light'
reset(false)
