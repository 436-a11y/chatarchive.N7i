const chatInput=document.getElementById("chatInput");
const titleInput=document.getElementById("titleInput");
const subtitleInput=document.getElementById("subtitleInput");
const sourceInput=document.getElementById("sourceInput");
const preview=document.getElementById("documentPreview");
const imageSizeSelect=document.getElementById("imageSizeSelect");
const bodyFontSizeSelect=document.getElementById("bodyFontSizeSelect");
const bodyFontFamilySelect=document.getElementById("bodyFontFamilySelect");
const bodyTextColorInput=document.getElementById("bodyTextColorInput");
const backgroundColorInput=document.getElementById("backgroundColorInput");
const backgroundImageInput=document.getElementById("backgroundImageInput");
const backgroundOpacityInput=document.getElementById("backgroundOpacityInput");
const backgroundOpacityValue=document.getElementById("backgroundOpacityValue");
const backgroundDisplaySelect=document.getElementById("backgroundDisplaySelect");
const charCount=document.getElementById("charCount");
const messageCount=document.getElementById("messageCount");
const IMAGE_SIZES={square:{width:1080,height:1080},portrait:{width:1200,height:1600},story:{width:1080,height:1920},banner:{width:1500,height:500}};
let backgroundImageData="";

function escapeHTML(text){return text.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#039;");}
function parseInline(text){
  let r=escapeHTML(text);
  r=r.replace(/`([^`\n]+)`/g,"<code>$1</code>").replace(/\*\*([^*\n]+)\*\*/g,"<strong>$1</strong>").replace(/__([^_\n]+)__/g,"<strong>$1</strong>").replace(/\*([^*\n]+)\*/g,"<em>$1</em>");
  r=r.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,'<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
  return r;
}
function markdownToHTML(text){
  const lines=text.replace(/\r\n/g,"\n").split("\n"); let html="",p=[],list=null,code=false,codeLines=[];
  const fp=()=>{if(p.length){html+=`<p>${p.map(parseInline).join("<br>")}</p>`;p=[];}};
  const fl=()=>{if(list){html+=`</${list}>`;list=null;}};
  for(const line of lines){
    if(line.trim().startsWith("```")){fp();fl();if(!code){code=true;codeLines=[]}else{html+=`<pre>${escapeHTML(codeLines.join("\n"))}</pre>`;code=false;codeLines=[]}continue}
    if(code){codeLines.push(line);continue}
    const t=line.trim(); if(!t){fp();fl();continue}
    const h=t.match(/^(#{1,3})\s+(.+)$/); if(h){fp();fl();let n=h[1].length;html+=`<h${n}>${parseInline(h[2])}</h${n}>`;continue}
    if(/^>\s?/.test(t)){fp();fl();html+=`<blockquote>${parseInline(t.replace(/^>\s?/,""))}</blockquote>`;continue}
    const u=t.match(/^[-*+]\s+(.+)$/); if(u){fp();if(list!=="ul"){fl();html+="<ul>";list="ul"}html+=`<li>${parseInline(u[1])}</li>`;continue}
    const o=t.match(/^\d+\.\s+(.+)$/); if(o){fp();if(list!=="ol"){fl();html+="<ol>";list="ol"}html+=`<li>${parseInline(o[1])}</li>`;continue}
    fl();p.push(line);
  }
  if(code)html+=`<pre>${escapeHTML(codeLines.join("\n"))}</pre>`;fp();fl();return html;
}
function getTitle(){return titleInput.value.trim()||"대화 기록"}
function renderSourceHTML(v){const s=v.trim();if(!s)return"";const safe=escapeHTML(s);return /^https?:\/\//i.test(s)?`<a href="${safe}" target="_blank" rel="noopener noreferrer">${safe}</a>`:safe}
function getImageDimensions(){return IMAGE_SIZES[imageSizeSelect.value]||IMAGE_SIZES.portrait}
function updateImagePreviewSize(){const{width,height}=getImageDimensions();document.documentElement.style.setProperty("--image-ratio",`${width} / ${height}`);preview.classList.toggle("banner-mode",imageSizeSelect.value==="banner")}
function updateBodyFontSize(){document.documentElement.style.setProperty("--body-font-size",`${bodyFontSizeSelect.value}px`)}
function updateBodyTypography(){const fontFamilies={serif:'Georgia,"Noto Serif KR",serif',sans:'"Noto Sans KR","Malgun Gothic",sans-serif',mono:'ui-monospace,SFMono-Regular,Menlo,Consolas,monospace'};document.documentElement.style.setProperty("--body-font-family",fontFamilies[bodyFontFamilySelect.value]||fontFamilies.serif);document.documentElement.style.setProperty("--body-text-color",bodyTextColorInput.value)}
function updateAlignment(button){const type=button.dataset.alignType;const value=button.dataset.alignValue;const cssValue=type==="horizontal"?value:{top:"flex-start",center:"center",bottom:"flex-end"}[value];document.documentElement.style.setProperty(type==="horizontal"?"--body-text-align":"--body-vertical-align",cssValue);document.querySelectorAll(`[data-align-type="${type}"]`).forEach(item=>item.classList.toggle("active",item===button))}
function updateDocumentBackground(){const opacity=Number.parseInt(backgroundOpacityInput.value,10)||0;preview.style.backgroundColor=backgroundColorInput.value;preview.style.backgroundImage="none";preview.style.setProperty("--document-bg-image",backgroundImageData?`url("${backgroundImageData}")`:"none");preview.style.setProperty("--document-bg-opacity",`${opacity/100}`);preview.style.setProperty("--document-bg-size",backgroundDisplaySelect.value);backgroundOpacityValue.textContent=`${opacity}%`}
function resizeChatInput(){if(!chatInput.value.trim()){chatInput.style.height="200px";return}chatInput.style.height="auto";chatInput.style.height=`${chatInput.scrollHeight}px`}

function renderDocument(){
  charCount.textContent=`${chatInput.value.length.toLocaleString()}자`;
  const raw=chatInput.value.trim();
  if(!raw){preview.innerHTML='<div class="empty-state"><div class="empty-icon">💬</div><h3>아직 문서가 없습니다.</h3><p>왼쪽에 채팅 내용을 붙여넣고<br><b>문서로 변환</b>을 눌러주세요.</p></div>';messageCount.textContent="대화 0개";return}
  messageCount.textContent="본문 1개";
  let html=`<header class="document-header"><h1 class="document-title">${escapeHTML(getTitle())}</h1>${subtitleInput.value.trim()?`<div class="document-date">${escapeHTML(subtitleInput.value.trim())}</div>`:""}</header>`;
  html+=`<div class="message-body">${markdownToHTML(raw)}</div>`;
  if(sourceInput.value.trim())html+=`<footer class="document-source"><div class="source-value">${renderSourceHTML(sourceInput.value)}</div></footer>`;
  preview.innerHTML=html;
}
document.getElementById("convertBtn").addEventListener("click",renderDocument);
document.getElementById("sampleBtn").addEventListener("click",()=>{
  titleInput.value="캐릭터 대화 기록";subtitleInput.value="2XXX.XX.XX";sourceInput.value="https://cerebrospinal.luv3r.me";
  chatInput.value=`안녕?

안녕!`;renderDocument();
});
document.getElementById("clearBtn").addEventListener("click",()=>{if(!confirm("입력한 내용을 모두 지울까요?"))return;titleInput.value="";subtitleInput.value="";sourceInput.value="";chatInput.value="";backgroundImageData="";backgroundImageInput.value="";backgroundColorInput.value="#ffffff";backgroundOpacityInput.value="100";backgroundDisplaySelect.value="cover";updateDocumentBackground();renderDocument();resizeChatInput()});
async function createExportCanvas(){
  if(!chatInput.value.trim())return alert("먼저 채팅 내용을 입력해주세요.");
  if(typeof html2canvas!=="function")return alert("이미지 기능을 불러오지 못했습니다. 페이지를 새로고침해주세요.");
  const{width:imageWidth,height:imageHeight}=getImageDimensions();
  updateImagePreviewSize();
  renderDocument();
  const sourceCanvas=await html2canvas(preview,{backgroundColor:getComputedStyle(preview).backgroundColor||"#ffffff",scale:2,useCORS:true});
  const outputCanvas=document.createElement("canvas");outputCanvas.width=imageWidth;outputCanvas.height=imageHeight;
  const context=outputCanvas.getContext("2d");context.drawImage(sourceCanvas,0,0,imageWidth,imageHeight);
  return outputCanvas;
}
document.getElementById("imageBtn").addEventListener("click",async()=>{
  const outputCanvas=await createExportCanvas();if(!outputCanvas)return;
  const link=document.createElement("a");link.download=`${getTitle().replace(/[\\/:*?"<>|]/g,"_")}.png`;link.href=outputCanvas.toDataURL("image/png");link.click();
});
document.getElementById("copyImageBtn").addEventListener("click",async()=>{
  if(!chatInput.value.trim())return alert("먼저 채팅 내용을 입력해주세요.");
  const outputCanvas=await createExportCanvas();if(!outputCanvas)return;
  if(!navigator.clipboard||typeof ClipboardItem==="undefined")return alert("이 브라우저에서는 이미지 복사를 지원하지 않습니다.");
  outputCanvas.toBlob(async blob=>{try{await navigator.clipboard.write([new ClipboardItem({"image/png":blob})]);alert("이미지가 클립보드에 복사되었습니다.");}catch(error){alert("이미지를 클립보드에 복사하지 못했습니다.");}},"image/png");
});
document.getElementById("themeBtn").addEventListener("click",()=>{document.body.classList.toggle("dark");localStorage.setItem("chatArchiveTheme",document.body.classList.contains("dark")?"dark":"light")});
chatInput.addEventListener("input",()=>{charCount.textContent=`${chatInput.value.length.toLocaleString()}자`;resizeChatInput()});
sourceInput.addEventListener("input",renderDocument);
imageSizeSelect.addEventListener("change",updateImagePreviewSize);
bodyFontSizeSelect.addEventListener("change",updateBodyFontSize);
bodyFontFamilySelect.addEventListener("change",updateBodyTypography);
bodyTextColorInput.addEventListener("input",updateBodyTypography);
backgroundColorInput.addEventListener("input",updateDocumentBackground);
document.querySelectorAll(".color-swatch").forEach(swatch=>swatch.addEventListener("click",()=>{backgroundColorInput.value=swatch.dataset.color;updateDocumentBackground()}));
document.querySelectorAll(".alignment-btn").forEach(button=>button.addEventListener("click",()=>updateAlignment(button)));
backgroundImageInput.addEventListener("change",()=>{const[file]=backgroundImageInput.files;if(!file)return;const reader=new FileReader();reader.addEventListener("load",()=>{backgroundImageData=reader.result;updateDocumentBackground()});reader.readAsDataURL(file)});
backgroundOpacityInput.addEventListener("input",updateDocumentBackground);
backgroundDisplaySelect.addEventListener("change",updateDocumentBackground);
if(localStorage.getItem("chatArchiveTheme")==="dark")document.body.classList.add("dark");
updateImagePreviewSize();
updateBodyFontSize();
updateBodyTypography();
updateAlignment(document.querySelector('[data-align-type="horizontal"].active'));
updateAlignment(document.querySelector('[data-align-type="vertical"].active'));
updateDocumentBackground();
resizeChatInput();
