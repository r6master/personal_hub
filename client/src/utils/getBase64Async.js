// parameter로 넘어온 파일을 base64 string 으로 변경해주는 로직
export const getBase64Async = (file, onProgress) =>
    new Promise((resolve, reject) => {
        if (file) {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = e => {
                resolve(e.target.result);
            };
            reader.onerror = err => {
                if (process.env.REACT_APP_START_TYPE === 'development'){
                    console.log(err);
                }
            };
            if (onProgress) {
                reader.onprogress = onProgress;
            }
        }
        return false;
    });
