import React from 'react';
function Refresh(props) {
    const { color, size } = props;

    return (
        <svg
            width={size || '18'}
            height={size || '18'}
            viewBox="0 0 18 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M1 1.33337V5.33337H5M17 14.6667V10.6667H13M15.6667 5.33337C14.9872 3.99483 13.8329 2.88734 12.3778 2.17778C10.9227 1.46822 9.24561 1.19502 7.59919 1.39936C5.95277 1.60369 4.42623 2.27448 3.24958 3.31066L1 5.09152M2.33333 10.6667C3.01284 12.0053 4.1671 13.1127 5.62219 13.8223C7.07729 14.5319 8.75439 14.8051 10.4008 14.6007C12.0472 14.3964 13.5738 13.7256 14.7504 12.6894L17 10.9086"
                stroke={color || '#838D99'}
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
            />
        </svg>
    );
}

export default Refresh;
