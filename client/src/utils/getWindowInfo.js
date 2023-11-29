export const findWindowContentIndex = (windowContents, targetContentId) => {
    if(!windowContents)return
    const windowContentIndex = Object.keys(windowContents).findIndex(contentIndex=>{
         return windowContents[contentIndex] === targetContentId
      }) 
      return windowContentIndex
  }