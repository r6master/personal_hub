export const findWindowContentIndex = (windowContents, targetContentId) => {
    const windowContentIndex = Object.keys(windowContents).findIndex(contentIndex=>{
         return windowContents[contentIndex] === targetContentId
      }) 
      return windowContentIndex
  }