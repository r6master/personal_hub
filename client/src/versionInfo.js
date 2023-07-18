//Version : MAJOR.MINOR.BUGFIX
const version = '0.9.92';
const note = `
As of 07182023

Enhancements / Features
-관리자 기능 버그 픽스
-컨텐트 목록 순서 변경
-아고라 품질관련 개선
`
export const getVersion = () => {
    return version;
}

export const getNote = () => {
    return note;
}