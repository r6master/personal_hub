import {
    alpha,
    styled
} from '@mui/material/styles';
import {
    InputBase
} from '@mui/material';

export const linkCopyStyle = {
    textTransform: 'lowercase',
    color: 'rgba(0, 0, 0, 0.85)',
    'font-size': '0.75rem',
    padding: 0,
};

export const DetailCardHeaderTypographyPropsStyle = {
    fontSize: 16,
    'font-weight': '500',
    color: 'rgba(0, 0, 0, 0.85)',
};

export const EditButtonStyle = {
    width: '100%',
};
export const DeleteButtonStyle = {
    width: '100%',
    'background-color': '#ff4d4f',
};
export const ActionDetailCardStyle = {
    display: 'flex',
    'flex-direction': 'column',
    height: '100%',
};

export const AvatarGroupStyle = {
    flex: 'left',
};

export const contentStyle = {
    "background-color": "rgba(0, 0, 0, 0)",
};

export const BootstrapInput = styled(InputBase)(({
    theme
}) => ({
    'label + &': {
        marginTop: theme.spacing(2),
    },
    '& .MuiInputBase-input': {
        borderRadius: 4,
        position: 'relative',
        backgroundColor: theme.palette.mode === 'light' ? '#fcfcfb' : '#2b2b2b',
        border: '1px solid #ced4da',
        fontSize: 16,
        width: 'auto',
        padding: '10px 12px',
        'margin-bottom': 10,
        transition: theme.transitions.create(['border-color', 'background-color', 'box-shadow']),
        // Use the system font instead of the default Roboto font.
        fontFamily: [
            '-apple-system',
            'BlinkMacSystemFont',
            '"Segoe UI"',
            'Roboto',
            '"Helvetica Neue"',
            'Arial',
            'sans-serif',
            '"Apple Color Emoji"',
            '"Segoe UI Emoji"',
            '"Segoe UI Symbol"',
        ].join(','),
        '&:focus': {
            boxShadow: `${alpha(theme.palette.primary.main, 0.25)} 0 0 0 0.2rem`,
            borderColor: theme.palette.primary.main,
        },
    },
}));