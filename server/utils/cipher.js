const crypto = require("crypto");
const CryptoJS = require("crypto-js");
const logger = require("../utils/logger")("cipher.js");

const agoraPrivateKey = process.env.RSA_AGORA_PRIVATE_KEY_512.replace(/\\n/g, '\n');
const agoraPublicKey = process.env.RSA_AGORA_PUBLIC_KEY_512.replace(/\\n/g, '\n');
const aesSecretKey = process.env.AES_SECRET_KEY;


//RSA
const encodeRSA = (plainText, key) => {
    try {
        const buffer = Buffer.from(plainText);
        const encrypted = crypto.publicEncrypt(key, buffer);
        return encrypted.toString('hex');
    } catch (error) {
        logger.error(error.message);
        return null;
    }
};

const decodeRSA = (cipherText, key) => {
    try {
        const buffer = Buffer.from(cipherText, 'hex');
        const decrypted = crypto.privateDecrypt(key, buffer);
        return decrypted.toString('utf8');
    } catch (error) {
        logger.error(error.message);
        return null;
    }
};

exports.encodeAgoraRsa = (plainText) => {
    return encodeRSA(plainText, agoraPrivateKey);
}

exports.decodeAgoraRsa = (cipherText) => {
    return decodeRSA(cipherText, agoraPublicKey);
}

//AES
exports.encodeAES = (data) => {
    try {
        let encrypted = CryptoJS.AES.encrypt(JSON.stringify(data), aesSecretKey).toString();
        return encrypted;
    } catch (error) {
        logger.error(error.message);
        return null;
    }

};

exports.decodeAES = (data) => {
    try {
        let bytes = CryptoJS.AES.decrypt(data, aesSecretKey);
        let decrypted = JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
        return decrypted;
    } catch (error) {
        logger.error(error.message);
        return null;
    }
};