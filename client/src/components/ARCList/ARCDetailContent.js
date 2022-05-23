import React from 'react';
import { useState } from 'react';
import './style/ARC.css';
import ButtonBaseFrame from '../Common/Button/BaseFrame';
import DeleteGuideModal from '../Modals/DeleteGuideModal';
import { resetGuideData } from '../../actions';
import { useEffect } from 'react';

const ARCDetailContent = props => {
    const { data } = props;

    const initialValues = {
        title: data.title,
        description: data.description,
        privacy_level: data.privacy_level,
    };

    const [isModifying, setIsModifying] = useState(false);
    const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);
    const [values, setValues] = useState(initialValues);

    useEffect(() => {
        console.log(values);
    }, [values]);

    const handleInputChange = event => {
        const { id, value } = event.target;
        setValues({
            ...values,
            [id]: value,
        });
    };

    const onClickDelete = () => {
        setIsDeleteModalVisible(!isDeleteModalVisible);
    };

    const handleOnOk = () => {
        setIsDeleteModalVisible(!isDeleteModalVisible);
        resetGuideData();
    };

    const renderGuideDetail = data => {
        return (
            <>
                <form>
                    <div className="DetailInput">
                        <label className="H8" htmlFor="title">
                            Title:
                        </label>
                        <input
                            type="text"
                            id="title"
                            value={values.title}
                            disabled={!isModifying}
                            onChange={handleInputChange}
                        />
                    </div>
                    <div className="DetailInput">
                        <label className="H8" htmlFor="description">
                            Description:
                        </label>
                        <input
                            type="text"
                            id="description"
                            value={values.description}
                            disabled={!isModifying}
                            onChange={handleInputChange}
                        />
                    </div>
                    <div className="DetailInput">
                        <label className="H8" htmlFor="privacy_level">
                            Privacy Level:
                        </label>
                        <input
                            type="text"
                            id="privacy_level"
                            value={values.privacy_level}
                            disabled={!isModifying}
                            onChange={handleInputChange}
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
                <>
                    {isModifying ? (
                        <ButtonBaseFrame
                            baseColor={'#3FA9FF'}
                            title="Save"
                            width={'100%'}
                            height={'40px'}
                        />
                    ) : (
                        <ButtonBaseFrame
                            baseColor={'#3FA9FF'}
                            fontColor={'#fff'}
                            title="Edit"
                            width={'100%'}
                            height={'40px'}
                            onClick={() => setIsModifying(!isModifying)}
                        />
                    )}
                </>
                <>
                    {isModifying ? (
                        <ButtonBaseFrame title="Cancel" width={'100%'} height={'40px'} />
                    ) : (
                        <ButtonBaseFrame
                            baseColor={'#FF4d4f'}
                            fontColor={'#fff'}
                            title="Delete"
                            width={'100%'}
                            height={'40px'}
                            onClick={onClickDelete}
                        />
                    )}
                </>
            </div>
        );
    };

    return (
        <div>
            {renderGuideDetail(data)}
            {renderButtons()}
            <DeleteGuideModal
                visible={isDeleteModalVisible}
                onOk={handleOnOk}
                // onCancel={}
            />
        </div>
    );
};

export default ARCDetailContent;
