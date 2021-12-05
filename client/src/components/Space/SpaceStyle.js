import { alpha, styled } from '@mui/material/styles';
import { InputBase, ButtonBase } from '@mui/material';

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
export const SaveButtonStyle = {
    width: '100%',
};
export const CancelButtonStyle = {
    width: '100%',
    border: '1px solid #A6A6A6',
    color: '#8C8C8C',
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
    'background-color': 'rgba(0, 0, 0, 0)',
};

export const images = [
    {
        url: '/static/images/buttons/breakfast.jpg',
        title: 'Breakfast',
        width: '40%',
    },
    {
        url: '/static/images/buttons/burgers.jpg',
        title: 'Burgers',
        width: '30%',
    },
    {
        url: '/static/images/buttons/camera.jpg',
        title: 'Camera',
        width: '30%',
    },
];

export const ImageButton = styled(ButtonBase)(({ theme }) => ({
    position: 'relative',
    height: 200,
    [theme.breakpoints.down('sm')]: {
        width: '100% !important', // Overrides inline-style
        height: 100,
    },
    '&:hover, &.Mui-focusVisible': {
        zIndex: 1,
        '& .MuiImageBackdrop-root': {
            opacity: 0.15,
        },
        '& .MuiImageMarked-root': {
            opacity: 0,
        },
        '& .MuiTypography-root': {
            border: '4px solid currentColor',
        },
    },
}));

export const ImageSrc = styled('span')({
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    backgroundSize: 'cover',
    backgroundPosition: 'center 40%',
});

export const Image = styled('span')(({ theme }) => ({
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: theme.palette.common.white,
}));

export const ImageBackdrop = styled('span')(({ theme }) => ({
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    backgroundColor: theme.palette.common.black,
    opacity: 0.4,
    transition: theme.transitions.create('opacity'),
}));

export const ImageMarked = styled('span')(({ theme }) => ({
    height: 3,
    width: 18,
    backgroundColor: theme.palette.common.white,
    position: 'absolute',
    bottom: -2,
    left: 'calc(50% - 9px)',
    transition: theme.transitions.create('opacity'),
}));
