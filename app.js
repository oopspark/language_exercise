const $ = s => document.querySelector(s)
const input = $('#entry'), dialog = $('dialog')
const key='tadak-hsk5-v1'
const orderKey=key+'-order'
const reviewKey=key+'-review'
function shuffleFrom(first){
 const order=sentences.map((_,i)=>i)
 for(let i=order.length-1;i>first;i--){
   const j=first+Math.floor(Math.random()*(i-first+1))
   const tmp=order[i]
   order[i]=order[j]
   order[j]=tmp
 }
 localStorage.setItem(orderKey,JSON.stringify(order))
 return order
}
const records=JSON.parse(localStorage.getItem('tadak')||'[]')
let completed=Number(localStorage.getItem(key))||0
// Legacy progress counts the completed prefix of the original syllabus.
const order=JSON.parse(localStorage.getItem(orderKey)) || shuffleFrom(completed%sentences.length)
let items=order.map(i=>sentences[i])
let index=completed<items.length?completed:Number(localStorage.getItem(reviewKey))||0
let start, composing=false

function prepare(){
 start=0
 const item=items[index]
 $('#word').textContent=item.word
 $('#reading').textContent=item.reading
 $('#definition').textContent=item.definition
 const percent=(100*completed/items.length).toFixed(2)
 $('#status').textContent='학습 완료 '+completed.toLocaleString()+' / '+items.length.toLocaleString()+' · '+percent+'%'
 $('progress').max=items.length
 $('progress').value=completed
 $('#count').textContent=(completed===items.length?'복습':'학습 단어')+' · '+(index+1)
 $('#next').innerHTML='다음 문장 <kbd>↵</kbd>'
 input.value=''
 $('#meaning').textContent=item.meaning
 composing=false
 render()
}
function measure(){
 const target=items[index].text, value=input.value
 let correct=0
 for(let i=0;i<value.length;i++)if(value[i]===target[i]){
   correct++
 }
 const typed=value.length
 const seconds=start?(performance.now()-start)/1000:0
 $('#speed').textContent=Math.round(correct*60/Math.max(seconds,1))
 $('#accuracy').textContent=typed?Math.round(correct*100/typed):100
 $('#timer').textContent=[seconds/60,seconds%60].map(n=>String(Math.floor(n)).padStart(2,'0')).join(':')
}
function render(){
 const target=items[index].text, value=input.value
 const {tones,word}=items[index]
 const offset=target.indexOf(word)
 $('#prompt').lang=input.lang
 $('#prompt').replaceChildren(...[...target].map((c,i)=>{
   const span=document.createElement('span')
   span.textContent=c
   span.className=i===value.length?'current':i<value.length?(value[i]===c?'good':'bad'):''
   if(tones[i]){
     const pair=document.createElement('span')
     pair.className=i>=offset&&i<offset+word.length?'syllable highlight':'syllable'
     const tone=document.createElement('small')
     tone.lang='zh-Latn'
     tone.textContent=tones[i]
     pair.append(tone,span)
     return pair
   }
   return span
 }))
 $('#hint').textContent=!start?'첫 글자를 입력하면 시간이 시작됩니다':value===target?'잘했어요! Enter를 눌러 주세요':value.length>=target.length?'오타를 수정해 주세요':'문장 부호까지 정확히 입력해 주세요'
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
 if(input.value!==items[index].text){
   $('#hint').textContent='문장 부호까지 정확히 입력해야 완료됩니다'
   return
 }
 measure()
 const result=items[index].word+' · '+$('#speed').textContent+' CPM · '+$('#timer').textContent
 records.unshift(new Date().toLocaleDateString('ko-KR')+' · '+result)
 records.length=Math.min(100,records.length)
 localStorage.setItem('tadak',JSON.stringify(records))
 const learning=completed<items.length
 if(learning){
   completed=Math.max(index+1,Number(localStorage.getItem(key))||0)
   localStorage.setItem(key,String(completed))
 }
 index=(learning?completed:index+1)%items.length
 if(completed===items.length){
   if(index===0)items=shuffleFrom(0).map(i=>sentences[i])
   localStorage.setItem(reviewKey,String(index))
 }
 prepare()
 if(learning&&completed===items.length)show('HSK 5급 학습 완료',['모든 문장을 완료했습니다. 이제 처음부터 복습할 수 있습니다.'])
}
input.onkeydown=e=>{
 if(e.key==='Enter'&&!e.isComposing&&e.keyCode!==229){
   e.preventDefault()
   next()
 }
}
$('#next').onclick=next
$('#reset').onclick=()=>{prepare();input.focus()}

$('#records').onclick=()=>show('연습 기록',records.length?records:['아직 완료한 연습이 없습니다.'])
$('#close').onclick=()=>dialog.close()
document.body.classList.toggle('dark',localStorage.theme==='dark')
$('#theme').onclick=()=>localStorage.theme=document.body.classList.toggle('dark')?'dark':'light'
prepare()
