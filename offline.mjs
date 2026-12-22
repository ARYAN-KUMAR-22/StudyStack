import {readFile,writeFile} from 'node:fs/promises'
const read=name=>readFile('frontend/'+name,'utf8')
let html=await read('index.html')
const styles=await read('styles.css')
html=html.replace('<link rel="stylesheet" href="/styles.css">',()=>'<style>'+styles+'</style>')
for(const name of ['model','courses','app','osi','notebook','account']){
 let js=await read(name+'.js')
 if(name==='osi')js=js.replace('/osi-cover.png','data:image/png;base64,'+(await readFile('frontend/osi-cover.png')).toString('base64'))
 if(name==='account'){
   js=js.slice(0,js.lastIndexOf('enter().catch('))+'\ndemo()\n'
   js=js.replace('session=false;subjects=[];lessons=[];auth()', "info('Offline workspace','Open Start-StudyStack.cmd to sign in. Your offline notes stay in this browser.')")
 }
 if(name==='app')js=js.replaceAll('Log out','Offline mode')
 html=html.replace('<script src="/'+name+'.js"></script>',()=>'<script>\n'+js+'\n</script>')
}
await writeFile('StudyStack-Offline.html',html)
