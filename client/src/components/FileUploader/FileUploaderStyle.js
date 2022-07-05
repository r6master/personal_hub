export const UploaderStyle = {
    margin: '0.5rem 0',
    '& legend': { display: 'none' },
    '& fieldset': { top: '0', height: '100%' },
    display: 'flex',
    flexDirection: 'row',
};

export const UploaderSelectStyle = {
    width: '11rem',
    height: '2rem',
    '& .Mui-disabled': {
        backgroundColor: '#F5F5F5',
        padding: 'unset',
    },
};

export const UploaderMenuListStyle = {
    PaperProps: {
        sx: {
            color: 'black',
            '& .MuiMenuItem-root': {
                display: 'flex',
                flexDirection: 'column',
                padding: '.7rem, 1.25rem',
            },
        },
    },
};
