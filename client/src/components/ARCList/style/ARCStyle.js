export const formControlStyle = {
    margin: '0.5rem 0',
    '& legend': { display: 'none' },
    '& fieldset': { top: '0', height: '100%' },
};

export const selectStyle = {
    '& .Mui-disabled': {
        backgroundColor: '#F5F5F5',
    },
};

export const menuPropsStyle = {
    PaperProps: {
        sx: {
            '& .MuiMenuItem-root': {
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
            },
        },
    },
};
