import React, { useState, useEffect } from 'react';
import { Tab, Tabs } from '@mui/material';
import axios from 'axios';
import { useDispatch, useSelector } from 'react-redux';
import { useHistory, useParams } from 'react-router';
import { fetchGuideData, fetchGuideGroup, setGuideMode } from '../../actions';
import { getLocalTime } from '../../utils/getLocalTime';
import Notification from '../Common/ETC/Notification';
import styles from './ARCList.module.css';
import AssetLIst from './AssetList';
import CommentList from './CommentList_WIP';
// import CommentList from './CommentList';
// import HistoryList from './HistoryList';
import HistoryList from './HistoryList_WIP';
import './Styles/ARC.css';
import { checkTokenExpire } from '../../utils/auth';

function ARCView_WIP(props) {
    const params = useParams();
    const history = useHistory();

    const dispatch = useDispatch();
    const guide = useSelector(state => state.guide.data);
    const comment_count = useSelector(state => state.comments.total_count);
    const privacy_level = useSelector(state => state.privacy_level);
    const current_user = useSelector(state => state.current_user);

    const [selectedTab, setSelectedTab] = useState('comments');
    const [isFetching, setIsFetching] = useState(false);
    const [guideNotFound, setGuideNotFound] = useState(false);
    const [notification, setNotification] = useState({
        open: false,
        message: null,
        type: null,
    });

    const fetchData = async () => {
        let request;

        request = await dispatch(fetchGuideData(params.id));
        await dispatch(fetchGuideGroup(params.id));

        return request;
    };

    const arcAccessibility = async guide_id => {
        const request = await axios.get(
            `/api/guide_accessiblity?id=${guide_id}`,
            await checkTokenExpire(),
        );
        const { is_success, is_accessible } = request.data;
        if (is_success) {
            if (!is_accessible) {
                history.push(`/3da/list`);
                setNotification({
                    open: true,
                    message: 'Unable to connect - You do not have access rights',
                    type: 'warning',
                });
            }
        } else {
            setNotification({
                open: true,
                message: 'Unexpected error - There was an error while fetching the ARC data',
                type: 'error',
            });
        }
    };

    useEffect(() => {
        dispatch(setGuideMode('VIEW'));
        setIsFetching(true);

        // request = await dispatch(fetchGuideData(params.id));
        // await dispatch(fetchGuideGroup(params.id));

        const { id, guide_id } = fetchData();
        const currentGuideId = guide_id || params.id;
        const { is_system_admin, is_company_admin } = current_user.data;

        arcAccessibility(currentGuideId);

        if (is_system_admin || is_company_admin || id === currentGuideId) {
            setGuideNotFound(false);
            setIsFetching(false);
        } else {
            setGuideNotFound(true);
            setIsFetching(true);
        }
    }, []);

    const handleNotificationClose = () => {
        setNotification({ ...notification, open: false });
    };

    const handleImageError = e => {
        e.target.onerror = null;
        e.target.src = '/icon/image.png';
        e.target.className = styles.IconImage;
    };

    const renderPrivacyLevel = id => {
        let privacyLevel;
        switch (id) {
            case privacy_level.public:
                privacyLevel = 'Public';
                break;
            case privacy_level.company:
                privacyLevel = 'Company';
                break;
            case privacy_level.group:
                privacyLevel = 'Group';
                break;
            case privacy_level.private:
                privacyLevel = 'Private';
                break;
        }
        return (
            <span>
                <strong>Privacy Level:</strong>
                {privacyLevel}
            </span>
        );
    };

    const renderTimeUpdated = () => {
        const { fullDate } = getLocalTime(guide.time_updated);
        return (
            <span>
                <strong>Time Updated:</strong>
                {fullDate}
            </span>
        );
    };

    // Right Side of ArcView //
    const handleTabChange = (e, newValue) => {
        setSelectedTab(newValue);
    };

    return (
        <div className="ARCGridContainer">
            <div className="arc-col-1 ArcViewContainer">
                <img
                    className={styles.Thumbnail}
                    src={`/${guide.thumbnail_url}`}
                    alt="thumbnail"
                    width={500}
                    onError={handleImageError}
                />
                <div className="ArcDetails">
                    <span>
                        <strong>Title:</strong>
                        {guide.title}
                    </span>
                    <span>
                        <strong>Description:</strong>
                        {guide.description}
                    </span>
                    <span>
                        <strong>Type:</strong>
                        {guide.type}
                    </span>
                    {renderPrivacyLevel(guide.privacy_level)}
                    <span>
                        <strong>Creator:</strong>
                        {`${guide.first_name} ${guide.last_name}`}
                    </span>

                    {renderTimeUpdated()}
                    <span>
                        <strong>Downloads:</strong>
                        {guide.download_count}
                    </span>
                    <span>
                        <strong>Likes:</strong>
                        {guide.like_count}
                    </span>
                    <span>
                        <strong>Comments:</strong>
                        {guide.comment_count || 0}
                    </span>
                </div>
            </div>
            <div className="arc-col-2 ArcViewContainer">
                <Tabs value={selectedTab} onChange={handleTabChange}>
                    {guide.steps?.length > 0 && <Tab label="Steps & Tasks" value="steps" />}
                    <Tab label={`Comments (${comment_count || 0})`} value="comments" />
                    <Tab label="History" value="history" />
                    <Tab label="AssetList" value="assetList" />
                </Tabs>
                {selectedTab === 'comments' && <CommentList />}
                {selectedTab === 'history' && <HistoryList />}
                {selectedTab === 'assetList' && <AssetLIst />}
            </div>
            <Notification
                visible={notification.open}
                type={notification.type}
                message={notification.message}
                onClose={handleNotificationClose}
            />
        </div>
    );
}

export default ARCView_WIP;
