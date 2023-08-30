//Version : MAJOR.MINOR.BUGFIX
const version = '0.10.01';
const note = `
As of 08302023

Enhancements / Features
-컨텐트 업로드 로직 개선
-컨텐트 업데이트 기능 추가
`
export const getVersion = () => {
    return version;
}

export const getNote = () => {
    return note;
}