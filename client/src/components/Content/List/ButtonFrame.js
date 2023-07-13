import React from 'react';
import '../Style/Contents.css'

function ButtonFrame(props) {
    const {disabled, onClick, text, height, width} = props
  
    return (
        // <div className="ContentsSearchButton">
        <button
            className="baseButton Label_L3"
            style={{height: height ? height : '48px' , width : width ? width : '164px'}}
            disabled={disabled}
            onClick={onClick}
        >
            {text}
        </button>
    // </div>
    );
}

export default ButtonFrame;