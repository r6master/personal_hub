import React from 'react';

import '../Style/Common.css';

const DetailCardContainer = props => {
    const { title, children } = props;

    return (
        <article className="DetailContainer">
            <header className="H6 DetailHeader">
                <span>{title}</span>
            </header>
            <div className="DetailBody">
                {children.props.data?.id ? (
                    <>{children}</>
                ) : (
                    <span className="Body14">Select a row for detail</span>
                )}
            </div>
        </article>
    );
};

export default DetailCardContainer;
