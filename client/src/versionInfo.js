//Version : MAJOR.MINOR.BUGFIX
const version = '0.92.1';
const note = `
As of 09082023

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
