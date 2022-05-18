import * as ColorTypes from './ColorType';
import { createTheme, experimental_sx as sx } from '@mui/material/styles';

export const grayOutLineButtonStyle = {
    border: '1px solid rgb(166, 166, 166)',
    color: 'rgb(140, 140, 140)',
};
export const grayContainButtonStyle = {
    border: '1px solid rgb(166, 166, 166)',
    background: 'rgb(166, 166, 166)',
    color: '#FFFFFF',
};

export const redOutLineButtonStyle = {
    border: '1px solid #ff4d4f',
    color: '#ff4d4f',
};

export const redContainButtonStyle = {
    border: '1px solid #ff4d4f',
    background: '#ff4d4f',
    color: '#FFFFFF',
};

export const blueOutLineButtonStyle = {
    border: '1px solid rgb(25, 118, 210, 0.5)',
    color: '#1976d2',
};

export const blueContainButtonStyle = {
    border: '1px solid #40a9ff',
    background: '#40a9ff',
    color: '#FFFFFF',
};

export const BaseButtonContainButtonStyle = (BGColor, fontColor, width, height, fontSize) => ({
    'margin-left': '0px',
    width: width,
    height: height,
    'font-size': fontSize,
    'text-transform': 'none',
    'margin-right': '0px',
    'border-radius': '8px',
    border: `1px solid ${BGColor}`,
    background: `${BGColor}`,
    color: `${fontColor}`,
});

export const BaseButtonOutLineButtonStyle = (borderColor, width, height, fontSize) => ({
    'margin-left': '0px',
    width: width,
    height: height,
    'font-size': fontSize,
    'text-transform': 'none',
    'margin-right': '0px',
    'border-radius': '8px',
    border: `1px solid ${borderColor}`,
    color: `${borderColor}`,
});

export const logoBlueOutLineButtonStyle = {
    border: `1px solid ${ColorTypes.MAINBLUE}`,
    color: '#3E7BFA',
};

export const logoBlueContainButtonStyle = {
    border: '1px solid #3E7BFA',
    background: '#3E7BFA',
    color: '#FFFFFF',
};

export const whiteOutLineButtonStyle = {
    border: '1px solid rgb(25, 118, 210, 0.5)',
    color: '#FFFFFF',
};

export const whiteContainButtonStyle = {
    border: '1px solid #FFFFFF',
    background: '#FFFFFF',
    color: '#28293D',
};

export const BGIconImageButtonStyle = (BGColor, iconColor) => {
    return {
        background: BGColor,
        color: iconColor,
    };
};

export const InputDisplayNone = {
    display: 'none',
};

export const MessageStyle = {
    color: 'rgba(0, 0, 0, 0.65)',
};

export const MessageTitleStyle = {
    'margin-bottom': '0.5em',
    color: 'rgba(0, 0, 0, 0.85)',
    'font-weight': '600',
    'font-size': '20px',
    'line-height': '1.4',
    'text-align': 'center',
};

export const CompanyListStyle = {
    width: '300px',
    'margin-top': '10px',
    'margin-bottom': '10px',
};

export const SendButtonStyle = (size, BGColor) => ({
    width: size,
    height: size,
    'border-radius': '0.5rem',
    background: BGColor,
});

export const DetailSearchButtonStyle = {
    background: ColorTypes.DARKGRAY,
    color: ColorTypes.WHITE,
    width: '20px',
    height: '20px',
    background: '#C4C4C4',
    'border-radius': '4px',
    padding: '0px',
};

export const InviteButtonStyle = (BGColor, borderColor) => ({
    width: '2rem',
    height: '2rem',
    background: BGColor,
    border: `0.063rem solid ${borderColor}`,
    'box-sizing': 'border-box',
    'border-radius': '0.25rem',
    padding: '0.313rem',
});

export const FilterButtonStyle = {
    width: '50%',
    height: '100%',
    background: ColorTypes.WHITE,
    border: `0.063rem solid ${ColorTypes.WHITE}`,
    'box-sizing': 'border-box',
    'border-radius': '0.25rem',
    padding: '0rem',
};

export const baseButtonTheme = createTheme({
    components: {
        MuiButton: {
            styleOverrides: {
                startIcon: sx({
                    mr: 0.5,
                    ml: '-2px',
                }),
            },
        },
    },
});

export const crossButtonStyle = {
    width: '50%',
    height: '100%',
    background: ColorTypes.WHITE,
    border: `0.063rem solid ${ColorTypes.WHITE}`,
    'box-sizing': 'border-box',
    'border-radius': '0.25rem',
    padding: '0rem',
};

export const soundButtonStyle = borderColor => ({
    border: `1px solid ${borderColor}`,
    'box-sizing': 'border-box',
    'border-radius': '8px',
});

export const arrowUpButtonStyle = (width, height) => ({
    width: width,
    height: height,
    border: 'none',
    'background-color': 'transparent',
    padding: '0',
});

export const addUserButtonStyle = (BGColor, borderColor) => ({
    background: BGColor,
    border: `1px solid ${borderColor}`,
    'box-sizing': 'border-box',
    'border-radius': '40px',
});

export const chatButtonStyle = BGColor => ({
    background: BGColor,
    'box-shadow': '0px 0px 13px rgba(0, 0, 0, 0.13)',
    'border-radius': '8px 0px 0px 8px',
});

export const chevronRightButtonStyle = BGColor => ({
    background: BGColor,
    'box-shadow': '0px 0px 13px rgba(0, 0, 0, 0.13)',
    'border-radius': '8px',
});

export const ToolBarButtonStyle = BGColor =>
    createTheme({
        components: {
            MuiIconButton: {
                styleOverrides: {
                    root: {
                        background: BGColor,
                        width: '32px',
                        height: '32px',
                        padding: '0px',
                        'border-radius': '4px',
                        '&:hover': {
                            background: 'rgba(255, 255, 255, 0.2)',
                            width: '32px',
                            height: '32px',
                            padding: '0px',
                            'border-radius': '4px',
                        },
                    },
                },
            },
        },
    });

export const ToolBarButtonActivateStyle = () =>
    createTheme({
        components: {
            MuiIconButton: {
                styleOverrides: {
                    root: {
                        background: 'rgba(255, 255, 255, 0.2)',
                        width: '32px',
                        height: '32px',
                        padding: '0px',
                        'border-radius': '4px',
                        '&:hover': {
                            background: 'rgba(255, 255, 255, 0.2)',
                            width: '32px',
                            height: '32px',
                            padding: '0px',
                            'border-radius': '4px',
                        },
                    },
                },
            },
        },
    });

export const BaseButtonBorderNoneButtonStyle = color => ({
    'background-color': 'transparent',
    border: 'none',
    'box-shadow': 'none',
    color: color,
    'text-transform': 'none',
});

export const PlayButtonStyle = () => ({
    width: '3rem',
    height: '3rem',
    background: '#FFFFFF',
    'border-radius': '8px 0px 0px 0px',
});

export const SearchBoxStyle = width => ({
    width: width,
    marginBottom: '.5rem',
    paddingLeft: '1rem',
});

export const BaseCardStyle = isActive => [
    {
        '&:hover': {
            boxShadow: 'rgba(0, 0, 0, 0.35) 0px 5px 15px',
        },
    },
    { maxWidth: 450 },
    isActive && {
        border: '1px solid #1890ff',
    },
];
