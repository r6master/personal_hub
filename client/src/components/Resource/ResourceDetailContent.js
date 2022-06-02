import { CameraAlt, Delete } from '@mui/icons-material';
import { IconButton } from '@mui/material';
import React from 'react';
import { Document, Page } from 'react-pdf';

const ResourceDetailContent = props => {
    const { data } = props;
    console.log(data);
    const renderThumbnailBox = () => {
        return (
            <>
                {/* {data.thumbnail_url !== undefined && (
                    <div className="ThumbnailContainer">
                        <div className="ThumbnailBox">
                            <img
                                alt="item-thumbnail"
                                src={thumbnail_url === null ? '/icon/image.png' : thumbnail_url}
                            />
                        </div>
                        {isModifying && (
                            <div className="ThumbnailButtons">
                                <label htmlFor="icon-button-file">
                                    <input
                                        type="file"
                                        accept="image/*"
                                        id="icon-button-file"
                                        style={{ display: 'none' }}
                                        onChange={handleThumbnailChange}
                                    />
                                    <IconButton aria-label="upload picture" component="span">
                                        <CameraAlt sx={{ color: 'blue' }} />
                                    </IconButton>
                                </label>
                                <IconButton component="span" onClick={handleThumbnailDelete}>
                                    <Delete sx={{ color: 'red' }} />
                                </IconButton>
                            </div>
                        )}
                    </div>
                )} */}
                {data.type === 'pdf' && (
                    <div className="renderThumbnailContainer">
                        <div className="ThumbnailBox">
                            <Document file={`${data.url}`} width={200} height={300}>
                                <Page key={`page_1`} pageNumber={1} width={200} height={300} />
                            </Document>
                        </div>
                    </div>
                )}
            </>
        );
    };

    return <>{renderThumbnailBox()}</>;
};

export default ResourceDetailContent;
