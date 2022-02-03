import React from 'react';

function Smartphone(props) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            fill="none"
            viewBox="0 0 24 24"
        >
            <path
                fill={props.color}
                d="M12 17.25a.75.75 0 000 1.5v-1.5zm.01 1.5a.75.75 0 000-1.5v1.5zm-.01 0h.01v-1.5H12v1.5zm-4-15h8v-1.5H8v1.5zM17.25 5v14h1.5V5h-1.5zM16 20.25H8v1.5h8v-1.5zM6.75 19V5h-1.5v14h1.5zM8 20.25c-.69 0-1.25-.56-1.25-1.25h-1.5A2.75 2.75 0 008 21.75v-1.5zM17.25 19c0 .69-.56 1.25-1.25 1.25v1.5A2.75 2.75 0 0018.75 19h-1.5zM16 3.75c.69 0 1.25.56 1.25 1.25h1.5A2.75 2.75 0 0016 2.25v1.5zm-8-1.5A2.75 2.75 0 005.25 5h1.5c0-.69.56-1.25 1.25-1.25v-1.5z"
            />
        </svg>
    );
}

export default Smartphone;
