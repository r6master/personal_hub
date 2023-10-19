//Version : MAJOR.MINOR.BUGFIX
const version = '0.95.1';
const note = `
As of 10182023

Enhancements / Features
-음성메모 기능 추가
-헤더 디자인 변경
-웹 캠 기능 추가
-privacy level 기능 추가
`
export const getVersion = () => {
    return version;
}

export const getNote = () => {
    return note;
}
