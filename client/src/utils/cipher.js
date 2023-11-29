import CryptoJS from 'crypto-js';

const secretKey = process.env.REACT_APP_AES_SECRETKEY;

//암호화
export const encrypt = val => {
    let text = val.toString();

    const data = {
        id: text,
    };

    const encrypted = CryptoJS.AES.encrypt(JSON.stringify(data), secretKey);

    let result = encrypted.toString();

    return encodeURIComponent(result);
};

//복호화
export const decrypt = (encrypted) => {
    try {
        let bytes = CryptoJS.AES.decrypt(encrypted, secretKey);
        let decrypted = JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
        return decrypted;
    } catch (error) {
        console.log(error);
        return null;
    }
};
