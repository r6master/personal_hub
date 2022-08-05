import React from 'react';
import '../Style/Common.css';

const DetailCardContainer = props => {
    const { title, children, isContent } = props;

    return (
        <article className="DetailContainer">
            <header className="Title3 DetailHeader">
                <span>{title}</span>
            </header>
            <div className="DetailBody">
                {isContent ? (
                    <>{children}</>
                ) : (
                    <span className="DropdownButtonText">Select a row for detail</span>
                )}
            </div>
        </article>
    );
};

export default DetailCardContainer;
