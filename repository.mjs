// Se escribe una sola ruta, con datos públicos seleccionados en el servidor.
const destination = 'auto-artes/catalogo.json'
function stopSync(status,message) {
  throw Object.assign(new Error(message), {status, syncError:true})
}
function serializePublic(data,site) {
  const picture = path => /^\/media\/[a-f0-9-]{36}$/.test(path) ? new URL(path,site).href : undefined
  const exported = {
    format:'auto-artes.catalogo.v1',
    portal:new URL('/',site).href,
    categories:Object.fromEntries(Object.entries(data.categories).filter(([,v])=>typeof v==='string')),
    products:data.products.map(({sku,category,name,cents,unit,description,photo,sample}) =>
      ({sku,category,name,cents,unit,description,photo:picture(photo),sample:!!sample})),
    works:data.works.map(({name,photo})=>({name,photo:picture(photo)})),
    quotes:data.quotes.map(({author,text})=>({author,text}))
  }
  const bytes=new TextEncoder().encode(JSON.stringify(exported,null,2)+'\n')
  if(bytes.length>950000) stopSync(413,'El catálogo excede el límite de sincronización de 950 kB.')
  let raw=''
  for(let i=0;i<bytes.length;i+=16000)raw+=String.fromCharCode(...bytes.subarray(i,i+16000))
  return btoa(raw)
}

export async function publishRepository({repo,token,origin,site,data,state,transport=fetch}) {
  if(!repo || !token)stopSync(409,'Guarda un repositorio y un token para continuar.')
  if(!origin || !origin.startsWith('https://') || new URL(origin).origin!==origin)stopSync(409,'Configura el origen HTTPS del conector en el servidor.')
  if(!/^[a-z0-9][a-z0-9-]{0,38}\/[a-z0-9._-]{1,100}$/i.test(repo)||['.','..'].includes(repo.split('/')[1]))stopSync(400,'Repositorio inválido.')
  const base=origin+'/repos/'+repo
  const headers={'User-Agent':'Auto-Artes-Nexus-Hub',Authorization:'Bearer '+token,Accept:'application/json','Content-Type':'application/json'}
  const signal=AbortSignal.timeout(9000)
  async function send(suffix='',payload=null,optional=false) {
    try {
      const result=await transport(base+suffix,{method:payload?'PUT':'GET',headers,body:payload?JSON.stringify(payload):undefined,signal,redirect:'error',cache:'no-store'})
      if(optional&&result.status===404)return null
      if([401,403,404].includes(result.status))stopSync(409,'Revisa el repositorio y los permisos de lectura y escritura del token.')
      if([409,422].includes(result.status))stopSync(409,'La rama está protegida, vacía o cambió el archivo. Revisa el destino.')
      if(!result.ok)stopSync(502,'El servicio no completó la sincronización. Vuelve a intentarlo.')
      return await result.json()
    } catch (error) {
      if(error.syncError)throw error
      stopSync(502,'No se pudo confirmar la sincronización. Vuelve a intentarlo.')
    }
  }
  const metadata=await send()
  const branch=metadata?.default_branch
  if(typeof branch!=='string'||!branch||metadata?.full_name?.toLowerCase()!==repo.toLowerCase())stopSync(409,'Verifica el nombre y la rama del repositorio.')
  if(state?.branch&&state.branch!==branch)stopSync(409,'La rama predeterminada cambió. Revisa la configuración del repositorio.')
  const endpoint='/contents/'+destination
  const content=serializePublic(data,site)
  const file=await send(endpoint+'?ref='+encodeURIComponent(branch),null,true)
  const validSha=s=>typeof s==='string'&&/^[a-f0-9]{40,64}$/i.test(s)
  if(file&&(file.type!=='file'||!validSha(file.sha)))stopSync(409,'El destino no es un archivo de catálogo válido.')
  const saved=sha=>({repo,branch,sha,enabled:true,at:new Date().toISOString(),error:''})
  if(file&&typeof file.content==='string'&&file.content.replace(/\s/g,'')===content)return saved(file.sha)
  if((file?.sha||'')!==(state?.sha||''))stopSync(409,'Hay otra versión en auto-artes/catalogo.json. Se conservó sin sobrescribirla. Revisa el archivo o usa un repositorio nuevo.')
  const result=await send(endpoint,{message:'Actualizar catálogo público de Auto Artes',branch,content,...(file?{sha:file.sha}:{})})
  if(!validSha(result?.content?.sha))stopSync(502,'No se pudo confirmar la versión guardada. Vuelve a intentarlo.')
  return saved(result.content.sha)
}

export function syncSummary(state,repo) {
  const current=repo&&state?.repo===repo ? state : {}
  return {enabled:!!current.enabled,branch:current.branch||'',at:current.at||null,error:current.error||'',path:destination}
}

// Un fallo remoto nunca revierte una edición ya guardada en el portal.
export async function runSync({repo,token,origin,site,data,state,save,mode}) {
  const previous=state?.repo===repo?state:{repo,enabled:false}
  if(mode==='auto'&&!previous.enabled)return syncSummary(previous,repo)
  if(mode==='pause'){
    const next={...previous,enabled:false,error:''}
    await save(next)
    return syncSummary(next,repo)
  }
  if(!['auto','enable','retry'].includes(mode))stopSync(400,'Acción de sincronización inválida.')
  if(mode==='retry'&&!previous.enabled)stopSync(409,'Activa primero la sincronización.')
  let next
  try {
    next=await publishRepository({repo,token,origin,site,data,state:previous})
  } catch(error) {
    const message=error.syncError?error.message:'No se pudo conectar al repositorio.'
    if(!previous.enabled)stopSync(error.status||502,message)
    next={...previous,error:message}
  }
  await save(next)
  return syncSummary(next,repo)
}
