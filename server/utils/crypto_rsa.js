const crypto = require("crypto");
var CryptoJS = require("crypto-js");
const privateKey = process.env.RSA_PRIVATE_KEY.replace(/\\n/g, '\n');
const publicKey = process.env.RSA_PUBLIC_KEY.replace(/\\n/g, '\n');

const encodeRSA = (text) => {
    const buffer = Buffer.from(text);
    const encrypted = crypto.publicEncrypt(publicKey, buffer);
    return encrypted.toString("hex");
}

const decodeRSA = (text) => {
    const buffer = Buffer.from(text, "hex");
    const decrypted = crypto.privateDecrypt(privateKey, buffer);
    return decrypted.toString("utf8");
}

exports.encodeAES = (data) => {
    let secretKey = encodeRSA(process.env.SECRET_KEY);
    return CryptoJS.AES.encrypt(JSON.stringify(data), secretKey).toString();
}

exports.decodeRSA = (data) => {
    let secretKey = decodeRSA(process.env.SECRET_KEY);
    return CryptoJS.AES.decrypt(data, secretKey);
}

