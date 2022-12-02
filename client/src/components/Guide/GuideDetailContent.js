/* eslint-disable */
import React from 'react';
import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useHistory } from 'react-router';
import { resetGuideData } from '../../actions';
import ButtonBaseFrame from '../Common/Button/BaseFrame';
import DeleteGuideModal from '../Modals/DeleteGuideModal';
import styles from './Style/Guide.module.css';

const GuideDetailContent = props => {
    const guide = useSelector(state => state.guide.data);
    const privacy_level = useSelector(state => state.privacy_level.privacy_level);
    const current_user = useSelector(state => state.current_user);
    const buttons = useSelector(state => state.current_user.data.menu.buttons);
    const [privacyLevel, setPrivacyLevel] = useState({});
    const history = useHistory();
    const dispatch = useDispatch();
    const [isDeleteModal, setIsDeleteModal] = useState(false);

    useEffect(() => {
        let tempObject = {};
        privacy_level.map(element => {
            tempObject[element.level.toLowerCase()] = element.id;
        });
        setPrivacyLevel(tempObject);
    }, [privacy_level]);

    const getPrivacyLevel = level => {
        if (level === privacyLevel.public) {
            return <span>PUBLIC</span>;
        } else if (level === privacyLevel.company) {
            return <span>COMPANY</span>;
        } else if (level === privacyLevel.private) {
            return <span>PRIVATE</span>;
        } else {
            return <span>GROUP</span>;
        }
    };

    const handleOnOk = () => {
        setIsDeleteModal(!isDeleteModal);
        dispatch(resetGuideData());
    };
    const handleOnCancel = () => {
        setIsDeleteModal(!isDeleteModal);
    };

    const handleViewClick = () => {
        history.push(`/guide/view/${guide.id}`);
    };

    const showDeleteModal = () => {
        setIsDeleteModal(!isDeleteModal);
    };

    const renderButtons = () => {
        return (
            <div className={styles.DetailButtonBox}>
                <ButtonBaseFrame
                    baseColor={'#3FA9FF'}
                    fontColor={'#fff'}
                    title="View"
                    width={'100%'}
                    height={'40px'}
                    onClick={handleViewClick}
                />
                <ButtonBaseFrame
                    baseColor={'#FF4d4f'}
                    fontColor={'#fff'}
                    title="Delete"
                    width={'100%'}
                    height={'40px'}
                    isDisabled={
                        buttons.find(({ feature_id }) => feature_id === 3003) ||
                        current_user.data.id === guide.creator_id
                            ? false
                            : true
                    }
                    onClick={showDeleteModal}
                />
            </div>
        );
    };

    return (
        <div className={styles.DetailContainer}>
            <div className={styles.DetailInfo}>
                <span>
                    <strong>Title: </strong>
                    {guide.title}
                </span>

                <span>
                    <strong>Description: </strong>
                    {guide.description || 'N/A'}
                </span>
                <span>
                    <strong>Steps: </strong>
                    {guide.step_count || 0}
                </span>
                <span>
                    <strong>Type: </strong>
                    {guide.type}
                </span>
                <span>
                    <strong>Privacy Level: </strong>
                    {getPrivacyLevel(guide.privacy_level)}
                </span>
                <span>
                    <strong>Creator: </strong>
                    {guide.first_name} {guide.last_name}
                </span>
                <span>
                    <strong>Version: </strong>
                    {guide.version || 'N/A'}
                </span>
                <span>
                    <strong>Time Created: </strong>
                    {guide.time_created}
                </span>
                <span>
                    <strong>Time Updated: </strong>
                    {guide.time_updated}
                </span>
                <span>
                    <strong>Downloads: </strong>
                    {guide.download_count || 0}
                </span>
            </div>
            {renderButtons()}
            <DeleteGuideModal visible={isDeleteModal} onOk={handleOnOk} onCancel={handleOnCancel} />
        </div>
    );
};

export default GuideDetailContent;
