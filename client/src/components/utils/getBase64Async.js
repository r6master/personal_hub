// parameter로 넘어온 파일을 base64 string 으로 변경해주는 로직

export const getBase64Async = file =>
  new Promise((resolve, reject) => {
    if (file) {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = err => reject(err);
    }

    return false;
  });
