import { Tab } from '@mui/material';
import { Tabs } from '@mui/material';
import React from 'react';
import { useState } from 'react';
import StepContainer from '../StepContainer';
import GuideSummary from './GuideSummary';
import axios from 'axios';
import { authorizeRequest } from '../../utils/token';
import { useHistory, useParams } from 'react-router';
import Notification from '../Common/ETC/Notification';
import { useEffect } from 'react';

const GuideViews = props => {
    const history = useHistory();
    let { id: guide_id } = useParams();

    const [tabValue, setTabValue] = useState('summary');
    const [isFetching, setIsFetching] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [guideNotFound, setGuideNotFound] = useState(false);

    const [notification, setNotification] = useState({
        open: false,
        message: null,
        type: null,
    });

    useEffect(() => {
        console.log(guide_id);
    }, []);

    const handleTabChange = (e, newValue) => {
        setTabValue(newValue);
    };

    const handleNotificationClose = () => {
        setNotification({ ...notification, open: false });
    };

    const guideAccessibility = async guideId => {
        const request = await axios.get(
            `/api/guide_accessiblity?id=${guideId}`,
            authorizeRequest(),
        );
        const { is_success, is_accessible } = request.data;
        if (is_success) {
            if (!is_accessible) {
                history.push(`/guide/list`);
                setNotification({
                    open: true,
                    message: 'Unable to connect - You do not have access rights.',
                    type: 'warning',
                });
            }
        } else {
            setNotification({
                open: true,
                message: 'Unexpected error - There was an error while fetching the Guide data',
                type: 'error',
            });
        }
    };

    return (
        <div>
            <Tabs value={tabValue} onChange={handleTabChange}>
                <Tab label="summary" value="summary" />
                <Tab label="steps & Tasks" value="steps" />
            </Tabs>
            {tabValue === 'summary' && <GuideSummary />}
            {tabValue === 'steps' && (
                <StepContainer
                    useDragHandle
                    distance={2}
                    // isReport={this.props.isReport}
                    lockAxis="y"
                    // onSortEnd={this.onSortEnd}
                />
            )}
            <Notification
                visible={notification.open}
                type={notification.type}
                message={notification.message}
                onClose={handleNotificationClose}
            />
        </div>
    );
};

export default GuideViews;
