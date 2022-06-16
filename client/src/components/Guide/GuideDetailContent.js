import React from 'react';
import { useSelector } from 'react-redux';
import styles from './Style/Guide.module.css';

const GuideDetailContent = props => {
    const guide = useSelector(state => state.guide.data);
    const privacy_level = useSelector(state => state.privacy_level);

    const getPrivacyLevel = privacyLevel => {
        if (privacyLevel === privacy_level.public) {
            return <span>PUBLIC</span>;
        } else if (privacyLevel === privacy_level.company) {
            return <span>COMPANY</span>;
        } else if (privacyLevel === privacy_level.private) {
            return <span>PRIVATE</span>;
        } else {
            return <span>GROUP</span>;
        }
    };

    return (
        <>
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
        </>
    );
};

export default GuideDetailContent;
