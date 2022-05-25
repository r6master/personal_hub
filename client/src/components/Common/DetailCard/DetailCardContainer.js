import React from 'react';
import '../Style/Common.css';

const DetailCardContainer = props => {
    const { title, children, imgSrc, data } = props;

    return (
        <article className="DetailContainer">
            <header className="H6 DetailHeader">
                <span>{title}</span>
            </header>
            <div className="DetailBody">
                {!data.data.id ? (
                    <span className="Body14">Select a row for detail</span>
                ) : (
                    <>
                        {/* <div className="ThumbnailBox">
                            {imgSrc !== undefined && (
                                <img
                                    src={imgSrc !== null ? imgSrc : '/icon/image.png'}
                                    alt="DetailThumbnail"
                                />
                            )}
                        </div> */}
                        {children}
                    </>
                )}
            </div>
        </article>
    );
};

export default DetailCardContainer;
