export function assertNoHorizontalOverflow(documentWidth,viewportWidth){
  if(!Number.isFinite(documentWidth)||!Number.isFinite(viewportWidth)||documentWidth>viewportWidth){
    throw new Error('horizontal overflow: document '+documentWidth+'px exceeds viewport '+viewportWidth+'px')
  }
  return true
}
