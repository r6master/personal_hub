//Version : MAJOR.MINOR.BUGFIX
const version = '0.9.5.2';
const note = `
As of 03242023

Enhancements / Features
-applied UX/UI 1.5
-added note
-added note thumbnail expand

Bug fixes
-fixed note bug
-fixed tool bar error
`
export const getVersion = () => {
    return version;
}

export const getNote = () => {
    return note;
}