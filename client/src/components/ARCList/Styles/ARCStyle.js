export const formControlStyle = {
    margin: '0.5rem 0',
    '& legend': { display: 'none' },
    '& fieldset': { top: '0', height: '100%' },
    display: 'flex',
    flexDirection: 'row',
};

export const selectStyle = {
    width: '100%',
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

export const guideGroupButtonStyle = {
    width: '2.5rem',
    borderRadius: '50%',
};

export const InputDisplayNone = {
    display: 'none',
};

export const StackImage = {
    alignItems: 'center',
};

export const DeleteButton = {
    color: 'red',
};
