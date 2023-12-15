import React from 'react';
import LLMIcon from '../../Common/Icon/LLM.svg';

const DigitalExpertIcon = ({handleDigitalExpertOpen}) => {
    const llmStyle = {
        position: 'fixed',
        bottom: '20px',
        right: '20px',
        zIndex: '9999',
        width: '48px',
        height: '48px',
        borderRadius: '50%',
        border: '1px solid #d3d3d3',
        backgroundImage: `url(${LLMIcon})`,
        backgroundSize: 'contain',
        backgroundColor: 'transparent',
        boxShadow: '0px 0px 10px rgba(0, 0, 0, 0.3)',
        cursor: 'pointer',
        display: 'block',
    };

    return (
        <button
            style={llmStyle}
            onClick={handleDigitalExpertOpen}
        ></button>
    );
};

export default DigitalExpertIcon;