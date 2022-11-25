export const devLogger = (message)=>{
    if (process.env.REACT_APP_START_TYPE === 'development'){
        console.log(message);
    }
}