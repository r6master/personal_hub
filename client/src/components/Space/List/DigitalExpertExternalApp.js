import React from 'react';

// 렌더링 최적화
const compareProps = (prev, next) => {
    return(prev.src === next.src 
        && prev.isDisplay === next.isDisplay)
} 

const DigitalExpertExternalApp = ({ src, isDisplay, setIsOpenLLM }) => {
    console.log('ExternalLink src', src);
    return (
        <div style={{ 
            display: isDisplay ? 'block' : 'none', 
            position: 'absolute', 
            bottom: 0, 
            right: 0, 
            textAlign: 'right',
            backgroundColor: 'white',
            boxShadow: '0px 0px 10px rgba(0, 0, 0, 0.5)', // Add box-shadow property here
            zIndex: 9999, // Add z-index property here
            borderRadius: 10
        }}>
            <button onClick={() => setIsOpenLLM(false)}>Close</button>
            <div style={{position: 'relative'}}>
              <iframe id='zinno-space-llm' title="External Link" src={src} width="600" height="400" frameBorder="0" />
            </div>
        </div>
    );
};

export default React.memo(DigitalExpertExternalApp,compareProps);
