const crypto = require("crypto");
const CryptoJS = require("crypto-js");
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

const secretKey = process.env.SECRET_KEY;

exports.encodeAES = (data) => {
    let encrypted = CryptoJS.AES.encrypt(JSON.stringify(data), secretKey).toString();
    return encrypted;
}

exports.decodeAES = (data) => {
    let bytes = CryptoJS.AES.decrypt(data, secretKey);
    let decrypted = JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
    return decrypted;
}