//Version : MAJOR.MINOR.BUGFIX
const version = '0.91.2 ';
const note = `
As of 09012023

Enhancements / Features
-초대받은 사용자 회원가입시 이메일 임의변경 방지
-그룹설정 버그 픽스
`
export const getVersion = () => {
    return version;
}

export const getNote = () => {
    return note;
}