
const crypto = require("crypto");
const privateKey = process.env.QR_PRIVATE_KEY.replace(/\\n/g, '\n');
const publicKey = process.env.QR_PUBLIC_KEY.replace(/\\n/g, '\n');

exports.encodeRSA = (text) => {
    const buffer = Buffer.from(text);
    const encrypted = crypto.publicEncrypt(publicKey, buffer);
    return encrypted.toString("hex");
}

exports.decodeRSA = (text) => {
    const buffer = Buffer.from(text, "hex");
    const decrypted = crypto.privateDecrypt(privateKey, buffer);
    return decrypted.toString("utf8");
}