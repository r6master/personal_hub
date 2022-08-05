import { Tab, Tabs } from '@mui/material';
import React, { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getLocalTime } from '../../utils/getLocalTime';
import styles from './Style/Resource.module.css';
import './Style/Resource.css';
import CommentList from './CommentList';
import axios from 'axios';
import { checkTokenExpire } from '../../utils/auth';
import {
    resetRelatedArc,
    resetResource,
    resetResourceCommentsList,
    setResource,
} from '../../actions';
import { useHistory, useParams } from 'react-router';
import { Document, Page, pdfjs } from 'react-pdf';
import RelatedARC from './RelatedARC';
import Notification from '../Common/ETC/Notification';
pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.js`;

function ResourceView(props) {
    const dispatch = useDispatch();
    const history = useHistory();
    const { id, type } = useParams();
    const resource = useSelector(state => state.resources.resource);
    const privacy_level = useSelector(state => state.privacy_level);
    const comment_count = useSelector(state => state.resource_comments.total_count);

    const [selectedTab, setSelectedTab] = useState('comments');
    const [pdf, setPdf] = useState(null);
    const [numPages, setNumPages] = useState(null);
    const [notification, setNotification] = useState({
        open: false,
        message: null,
        type: null,
    });

    const resourceAccessibility = useCallback(
        async resource_id => {
            const request = await axios.get(
                `/api/resource_accessiblity?id=${resource_id}`,
                await checkTokenExpire(),
            );
            const { is_success, is_accessible } = request.data;
            if (is_success) {
                if (!is_accessible) {
                    history.push(`/resource/list`);
                    setNotification({
                        open: true,
                        message: 'Unable to connect - You do not have access rights.',
                        type: 'warning',
                    });
                }
            } else {
                setNotification({
                    open: true,
                    message:
                        'Unexpected error - There was an error while fetching the Resource data.',
                    type: 'error',
                });
            }
        },
        [history],
    );

    const resourcePdf = useCallback(async () => {
        const request = await axios.get(`/api/resource_pdf?id=${id}`, await checkTokenExpire());
        const { is_success, pdf } = request.data;
        if (is_success) {
            setPdf(pdf);
        } else {
            setNotification({
                open: true,
                message: 'Unexpected error - There was an error while fetching the Resource data.',
                type: 'error',
            });
        }
    }, [history]);

    useEffect(async () => {
        const request = await axios.get(`/api/resource?id=${id}`, await checkTokenExpire());
        const { is_success, result } = request.data;
        if (is_success) {
            dispatch(setResource(result));
        }
        resourceAccessibility(id);

        if (type === 'pdf') {
            resourcePdf();
        }
    }, [id, dispatch, resourceAccessibility, resourcePdf]);

    useEffect(() => {
        return () => {
            dispatch(resetResource());
            dispatch(resetResourceCommentsList());
            dispatch(resetRelatedArc());
        };
    }, [dispatch]);

    const handleImageError = e => {
        e.target.onerror = null;
        e.target.src = '/icon/image.png';
        e.target.className = styles.IconImage;
    };

    function onDocumentLoadSuccess({ numPages }) {
        setNumPages(numPages);
    }

    const renderFileSize = size => {
        const sizeInMb = (parseInt(size) / (1024 * 1024)).toFixed(2);
        const sizeInKb = (parseInt(size) / 1024).toFixed(2);
        if (size) {
            return (
                <span>
                    <strong>Size: </strong>
                    <span>{sizeInKb > 1024 ? `${sizeInMb} MB` : `${sizeInKb} KB`}</span>
                </span>
            );
        } else {
            return (
                <span>
                    <strong>Size: </strong> N/A
                </span>
            );
        }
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
        const { fullDate } = getLocalTime(resource.time_updated);
        return (
            <span>
                <strong>Time Updated:</strong>
                {fullDate}
            </span>
        );
    };

    const handleTabChange = (e, newValue) => {
        setSelectedTab(newValue);
    };

    const handleNotificationClose = () => {
        setNotification({ ...notification, open: false });
    };

    return (
        <div className="ResourceContainer">
            <div className="resource-col-1 ResourceViewContainer">
                {resource.type !== 'pdf' ? (
                    resource.type !== 'image' ? (
                        <img
                            className={styles.Thumbnail}
                            src={`${resource.thumbnail_url}`}
                            alt="thumbnail"
                            width={500}
                            onError={handleImageError}
                        />
                    ) : (
                        <img
                            className={styles.Thumbnail}
                            src={`${resource.url}`}
                            alt="thumbnail"
                            width={500}
                            onError={handleImageError}
                        />
                    )
                ) : (
                    <div className={styles.pdfFrame}>
                        <Document file={`${resource.url}`} onLoadSuccess={onDocumentLoadSuccess}>
                            {Array.from(new Array(numPages), (el, index) => (
                                <Page key={`page_${index + 1}`} pageNumber={index + 1} />
                            ))}
                        </Document>
                    </div>
                )}
                <div className="ResourceDetails">
                    <span>
                        <strong>Title:</strong>
                        {resource.title}
                    </span>
                    <span>
                        <strong>Description:</strong>
                        {resource.description}
                    </span>
                    <span>
                        <strong>Type:</strong>
                        {resource.type}
                    </span>
                    {renderPrivacyLevel(resource.privacy_level)}
                    <span>
                        <strong>Creator:</strong>
                        {`${resource.first_name} ${resource.last_name}`}
                    </span>
                    {renderFileSize(resource.size)}
                    {renderTimeUpdated()}
                    <span>
                        <strong>Downloads:</strong>
                        {resource.download_count}
                    </span>
                    <span>
                        <strong>Likes:</strong>
                        {resource.like_count}
                    </span>
                    <span>
                        <strong>Comments:</strong>
                        {resource.comment_count || 0}
                    </span>
                </div>
            </div>
            <div className="resource-col-2 ResourceViewContainer">
                <Tabs value={selectedTab} onChange={handleTabChange}>
                    <Tab label={`Comments (${comment_count || 0})`} value="comments" />
                    <Tab label="Related ARC" value="relatedArc" />
                </Tabs>
                {selectedTab === 'comments' && <CommentList />}
                {selectedTab === 'relatedArc' && <RelatedARC />}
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

export default ResourceView;
