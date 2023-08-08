//Version : MAJOR.MINOR.BUGFIX
const version = '0.9.94';
const note = `
As of 08082023

Enhancements / Features
-계층적 그룹에서 상하위 그룹 모두 할당시 버그 픽스
`
export const getVersion = () => {
    return version;
}

export const getNote = () => {
    return note;
}