//Version : MAJOR.MINOR.BUGFIX

const version = '3.8.1';
const note = `
As of 12142023

Enhancements / Features
-permission 중복입력가능 안되도록 수정
`
export const getVersion = () => {
    return version;
}

export const getNote = () => {
    return note;
}