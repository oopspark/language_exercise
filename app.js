const $ = s => document.querySelector(s)
const sentences = [
  {"text": "阳光透过树叶洒在地上。", "pinyin": "yáng guāng tòu guò shù yè sǎ zài dì shang", "meaning": "Sunlight filters through the leaves and falls on the ground."},
  {"text": "每天走一小步也能走得很远。", "pinyin": "měi tiān zǒu yì xiǎo bù yě néng zǒu de hěn yuǎn", "meaning": "Even a small step every day can take you a long way."},
  {"text": "雨后的空气很清新。", "pinyin": "yǔ hòu de kōng qì hěn qīng xīn", "meaning": "The air is fresh after the rain."},
  {"text": "窗外是一片绿色的田野。", "pinyin": "chuāng wài shì yí piàn lǜ sè de tián yě", "meaning": "A green field stretches beyond the window."},
  {"text": "今天早上我出去散步了。", "pinyin": "jīn tiān zǎo shang wǒ chū qù sàn bù le", "meaning": "I went out for a walk this morning."},
  {"text": "微风吹响了窗边的风铃。", "pinyin": "wēi fēng chuī xiǎng le chuāng biān de fēng líng", "meaning": "A gentle breeze sets the wind chimes by the window ringing."},
  {"text": "月光照在平静的湖面上。", "pinyin": "yuè guāng zhào zài píng jìng de hú miàn shàng", "meaning": "Moonlight shines on the still surface of the lake."},
  {"text": "我喜欢一边听歌一边做饭。", "pinyin": "wǒ xǐ huan yì biān tīng gē yì biān zuò fàn", "meaning": "I like listening to music while I cook."},
  {"text": "星星从云层中露了出来。", "pinyin": "xīng xing cóng yún céng zhōng lòu le chū lái", "meaning": "Stars peek out from behind the clouds."},
  {"text": "睡觉前我喝了一杯热茶。", "pinyin": "shuì jiào qián wǒ hē le yì bēi rè chá", "meaning": "I had a cup of hot tea before bed."}
]
const words = [
  {"text": "阳光", "pinyin": "yáng guāng", "meaning": "Sunlight"},
  {"text": "大海", "pinyin": "dà hǎi", "meaning": "Ocean"},
  {"text": "彩虹", "pinyin": "cǎi hóng", "meaning": "Rainbow"},
  {"text": "散步", "pinyin": "sàn bù", "meaning": "To take a walk"},
  {"text": "白云", "pinyin": "bái yún", "meaning": "White clouds"},
  {"text": "微风", "pinyin": "wēi fēng", "meaning": "Gentle breeze"},
  {"text": "沙子", "pinyin": "shā zi", "meaning": "Sand"},
  {"text": "天空", "pinyin": "tiān kōng", "meaning": "Sky"},
  {"text": "星光", "pinyin": "xīng guāng", "meaning": "Starlight"},
  {"text": "森林", "pinyin": "sēn lín", "meaning": "Forest"},
  {"text": "大树", "pinyin": "dà shù", "meaning": "Big tree"},
  {"text": "春天", "pinyin": "chūn tiān", "meaning": "Spring"},
  {"text": "叶子", "pinyin": "yè zi", "meaning": "Leaf"},
  {"text": "心情", "pinyin": "xīn qíng", "meaning": "Mood"},
  {"text": "旅行", "pinyin": "lǚ xíng", "meaning": "To travel"}
]
const input = $('#entry'), mode = $('#mode'), dialog = $('dialog')
let items, index, start, total, hits, composing=false
const records=JSON.parse(localStorage.getItem('tadak')||'[]')
function reset(shuffle=true){
 const list=[...(mode.selectedIndex===1?words:sentences)]
 if(shuffle) for(let i=list.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1))
   ;[list[i],list[j]]=[list[j],list[i]]
 }
 const size=mode.selectedIndex===2?2:1
 items=Array.from({length:5},(_,i)=>{
   const group=list.slice(i*size,(i+1)*size)
   return {
     text:group.map(item=>item.text).join(''),
     meaning:group.map(item=>item.meaning).join(' '),
     tones:group.flatMap(({text,pinyin})=>{
       const syllables=pinyin.split(' ')
       return Array.from(text,(_,i)=>syllables[i])
     })
   }
 })
 index=start=total=hits=0
 prepare()
}
function prepare(){
 input.value=''
 $('#meaning').textContent=items[index].meaning
 composing=false
 $('#count').textContent=(mode.selectedIndex===1?'단어 ':'문장 ')+(index+1)+' / 5'
 $('progress').value=index
 $('#next').innerHTML=(index===4?'결과 보기':mode.selectedIndex===1?'다음 단어':'다음 문장')+' <kbd>↵</kbd>'
 render()
}
function measure(){
 const target=items[index].text, value=input.value
 let correct=hits
 for(let i=0;i<value.length;i++)if(value[i]===target[i]){
   correct++
 }
 const length=total+Math.max(value.length,target.length)
 const typed=total+value.length
 const seconds=start?(performance.now()-start)/1000:0
 $('#speed').textContent=Math.round(correct*60/Math.max(seconds,1))
 $('#accuracy').textContent=typed?Math.round(correct*100/typed):100
 $('#timer').textContent=[seconds/60,seconds%60].map(n=>String(Math.floor(n)).padStart(2,'0')).join(':')
 return {correct,length}
}
function render(){
 const target=items[index].text, value=input.value
 const tones=items[index].tones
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
 const {correct,length}=measure()
 hits=correct;total=length
 if(++index<5)return prepare()
 const result='中文 · '+mode.value+' · '+$('#speed').textContent+' '+$('#unit').textContent+' · '+Math.round(hits*100/total)+'% · '+$('#timer').textContent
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
$('#records').onclick=()=>show('연습 기록',records.length?records:['아직 완료한 연습이 없습니다.'])
$('#close').onclick=()=>dialog.close()
document.body.classList.toggle('dark',localStorage.theme==='dark')
$('#theme').onclick=()=>localStorage.theme=document.body.classList.toggle('dark')?'dark':'light'
reset(false)
