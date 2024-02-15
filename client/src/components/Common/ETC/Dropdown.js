import React, { useState, useRef } from 'react';
import '../Common.css';

const Dropdown = ({ parentButton, options, onOptionClick, isOpen, handleClose, width }) => {
    const dropdownRef = useRef();

    React.useEffect(() => {
        // 바탕화면 클릭 종료
        if (isOpen) {
            document.addEventListener('click', onClick);
        }

        return () => document.removeEventListener('click', onClick);
    }, [isOpen]);

    const onClick = event => {
        // Dropdown 영역 외부를 클릭했는지 확인
        if (
            dropdownRef.current &&
            !dropdownRef.current.contains(event.target) &&
            event.target !== parentButton
        ) {
            handleClose();
        }
    };

    const handleOptionClick = option => {
        onOptionClick(option);
        handleClose();
    };

    const getDropdownWidth = () => {
        const maxWidth = 200; // 최대 너비 제한 (선택사항)
        return Math.min(width ?? 140, maxWidth) + 'px'; // 전달된 너비와 최대 너비 중 작은 값 사용
    };

    return (
        <div ref={dropdownRef}>
            {parentButton}
            <div
                className="Dropdown"
                style={{
                    position: 'absolute',
                    top: '80px', // 조정 필요시 변경 가능
                    width: getDropdownWidth(),
                    backgroundColor: 'white',
                    boxShadow: '0 0 5px rgba(0, 0, 0, 0.2)',
                    borderRadius: '4px',
                    zIndex: 9999,
                    cursor: 'pointer',
                }}
            >
                {isOpen && (
                    <ul>
                        {options.map(option => (
                            <li key={option.value} onClick={() => handleOptionClick(option)}>
                                {option.label}
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
};

export default Dropdown;
