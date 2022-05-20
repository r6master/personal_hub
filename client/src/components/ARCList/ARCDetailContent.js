import React from 'react';
import { useState } from 'react';
import './style/ARC.css';
import ButtonBaseFrame from '../Common/Button/BaseFrame';

const ARCDetailContent = props => {
    const { data } = props;

    const [isModifying, setIsModifying] = useState(false);

    const renderGuideDetail = data => {
        return (
            <>
                <form>
                    <div className="DetailInput">
                        <label className="H8" htmlFor="title">
                            Title:
                        </label>
                        <input type="text" id="title" value={data.title} disabled={!isModifying} />
                    </div>
                    <div className="DetailInput">
                        <label className="H8" htmlFor="description">
                            Description:
                        </label>
                        <input
                            type="text"
                            id="description"
                            value={data.description}
                            disabled={!isModifying}
                        />
                    </div>
                    <div className="DetailInput">
                        <label className="H8" htmlFor="privacy_level">
                            Privacy Level:
                        </label>
                        <input
                            type="text"
                            id="privacy_level"
                            value={data.privacy_level}
                            disabled={!isModifying}
                        />
                    </div>
                </form>
                <div className="DetailInfo">
                    <span>
                        <strong>Type: </strong>
                        {data.type}
                    </span>
                    <span>
                        <strong>Creator: </strong>
                        {`${data.first_name} ${data.last_name}`}
                    </span>
                    <span>
                        <strong>Steps: </strong>
                        {data.step_count || 0}
                    </span>
                    <span>
                        <strong>Time Created: </strong>
                        {data.time_created}
                    </span>
                    <span>
                        <strong>Time Updated: </strong>
                        {data.time_updated}
                    </span>
                    <span>
                        <strong>Downloads: </strong>
                        {data.download_count || 0}
                    </span>
                    <span>
                        <strong>Likes: </strong>
                        {data.like_count || 0}
                    </span>
                    <span>
                        <strong>Comments: </strong>
                        {data.comment_count || 0}
                    </span>
                </div>
            </>
        );
    };

    const renderButtons = () => {
        return (
            <div>
                {isModifying ? (
                    <ButtonBaseFrame baseColor={'#3FA9FF'} title="Save" width={'100%'} />
                ) : (
                    <ButtonBaseFrame baseColor={'#3FA9FF'} title="Edit" width={'100%'} />
                )}
            </div>
        );
    };

    return (
        <div>
            {renderGuideDetail(data)}
            {renderButtons()}
        </div>
    );
};

export default ARCDetailContent;
