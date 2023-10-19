import * as ColorTypes from './ColorType';
import { createTheme, styled } from '@mui/material/styles';
// import { createTheme, experimental_sx as sx, styled } from '@mui/material/styles';
import React from 'react';
import Tooltip, { tooltipClasses } from '@mui/material/Tooltip';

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
    marginLeft: '0px',
    width: width,
    height: height,
    fontSize: fontSize,
    textTransform: 'none',
    marginRight: '0px',
    borderRadius: '8px',
    border: `1px solid ${BGColor}`,
    background: `${BGColor}`,
    color: `${fontColor}`,
});

export const BaseButtonOutLineButtonStyle = (borderColor, width, height, fontSize) => ({
    marginLeft: '0px',
    width: width,
    height: height,
    fontSize: fontSize,
    textTransform: 'none',
    marginRight: '0px',
    borderRadius: '8px',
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
        width: '50px',
        height: '50px',
        background: BGColor,
        color: iconColor,
        padding: '4px',
    };
};

export const InputDisplayNone = {
    display: 'none',
};

export const MessageStyle = {
    color: 'rgba(0, 0, 0, 0.65)',
    margin: '1rem',
    textAlign: 'center',
};

export const MessageTitleStyle = {
    'margin-bottom': '0.5em',
    color: 'rgba(0, 0, 0, 0.85)',
    'font-weight': '600',
    fontSize: '20px',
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
    borderRadius: '0.5rem',
    background: BGColor,
});

export const InviteButtonStyle = (BGColor, borderColor) => ({
    width: '2rem',
    height: '2rem',
    background: BGColor,
    border: `0.063rem solid ${borderColor}`,
    boxSizing: 'border-box',
    borderRadius: '0.25rem',
    padding: '0.313rem',
});

export const FilterButtonStyle = {
    width: '50%',
    height: '100%',
    background: ColorTypes.WHITE,
    border: `0.063rem solid ${ColorTypes.WHITE}`,
    boxSizing: 'border-box',
    borderRadius: '0.25rem',
    padding: '0rem',
};

// export const baseButtonTheme = createTheme({
//     components: {
//         MuiButton: {
//             styleOverrides: {
//                 startIcon: sx({
//                     mr: 0.5,
//                     ml: '-2px',
//                 }),
//             },
//         },
//     },
// });

export const crossButtonStyle = {
    width: '50%',
    height: '100%',
    background: ColorTypes.WHITE,
    border: `0.063rem solid ${ColorTypes.WHITE}`,
    boxSizing: 'border-box',
    borderRadius: '0.25rem',
    padding: '0rem',
};

export const soundButtonStyle = BGColor => ({
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    height: '45px',
    width: '80px',
    background: BGColor,
    borderRadius: '20px',
    padding: '0',
});

export const arrowUpButtonStyle = (width, height) => ({
    width: width,
    height: height,
    border: 'none',
    backgroundColor: 'transparent',
    padding: '0',
});

export const addUserButtonStyle = (BGColor, borderColor) => ({
    display: 'flex',
    'flex-direction': 'column',
    padding: '0rem',
    width: '40px',
    height: '40px',
    color: borderColor,
    background: BGColor,
    border: `1px solid ${borderColor}`,
    boxSizing: 'border-box',
    borderRadius: '40px',
});

export const controlButtonStyle = BGColor => ({
    background: BGColor,
    borderRadius: '20px',
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: ' 0px',
    width: '56px',
    height: '56px',
});

export const chevronRightButtonStyle = BGColor => ({
    background: BGColor,
    boxShadow: '0px 0px 13px rgba(0, 0, 0, 0.13)',
    borderRadius: '8px',
});

export const ToolBarButtonStyle = BGColor =>
    createTheme({
        components: {
            MuiIconButton: {
                styleOverrides: {
                    root: {
                        // background: BGColor,
                        width: '32px',
                        height: '32px',
                        padding: '0px',
                        borderRadius: '4px',
                        '&:hover': {
                            background: 'rgba(255, 255, 255, 0.2)',
                            width: '32px',
                            height: '32px',
                            padding: '0px',
                            borderRadius: '4px',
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
                        borderRadius: '4px',
                        '&:hover': {
                            background: 'rgba(255, 255, 255, 0.2)',
                            width: '32px',
                            height: '32px',
                            padding: '0px',
                            borderRadius: '4px',
                        },
                    },
                },
            },
        },
    });

export const BaseButtonBorderNoneButtonStyle = color => ({
    backgroundColor: 'transparent',
    border: 'none',
    boxShadow: 'none',
    color: color,
    textTransform: 'none',
});

export const PlayButtonStyle = backgroundColor => ({
    width: '3rem',
    height: '3rem',
    // background: backgroundColor === null ? '#FFFFFF' : backgroundColor,
    borderRadius: '8px 0px 0px 8px',
});

export const BaseCardStyle = isActive => [
    {
        '&:hover': {
            boxShadow: 'rgba(0, 0, 0, 0.35) 0px 5px 15px',
        },
    },
    { width: 250, height: 'auto' },
    isActive && {
        border: '1px solid #1890ff',
    },
];

export const StyledToolTip = styled(({ className, ...props }) => (
    <Tooltip {...props} arrow classes={{ popper: className }} disableFocusListener disableTouchListener/>
))(() => ({
    [`& .${tooltipClasses.arrow}`]: {
        color: '#2D3E60',
        width: '16px',
        height: '9px',
    },
    [`& .${tooltipClasses.tooltip}`]: {
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'flex-start',
        padding: '7px 8px 8px',
        gap: '8px',
        borderRadius: '2px',

        backgroundColor: '#2D3E60',
        color: '#ffffff',
        filter: 'drop-shadow(0px 4px 80px rgba(0, 0, 0, 0.1))',
        fontFamily: 'Noto Sans',
        fontStyle: 'normal',
        fontWeight: '500',
        fontSize: '12px',
        lineHeight: '16px',
        textAlign: 'center',
        whiteSpace: 'pre-line',
        wordWrap: 'break-word',
        wordBreak: 'break-all',
    },
}));
