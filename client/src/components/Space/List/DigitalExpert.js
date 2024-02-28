import React from 'react';
import LLM from '../../Common/Icon/LLM';

const DigitalExpert = (props) => {
    const { handleDigitalExpertOpen, isDisplay } = props;
    const llmStyle = {
        position: 'fixed',
        bottom: '20px',
        right: '20px',
        zIndex: '100',
        width: '48px',
        height: '48px',
        borderRadius: '50%',
        border: '1px solid #d3d3d3',
        backgroundSize: 'contain',
        backgroundColor: 'transparent',
        boxShadow: '0px 0px 10px rgba(0, 0, 0, 0.3)',
        cursor: 'pointer',
        display: 'block',
        background: 'white',
    };

    return (
        isDisplay ? (
            <button style={llmStyle}
            onClick={handleDigitalExpertOpen}
        >
            <LLM />
        </button>
        ) : null
    );
};

export default DigitalExpert;