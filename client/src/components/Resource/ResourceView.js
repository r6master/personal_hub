import axios from 'axios';
import { checkTokenExpire } from '../../utils/auth';
import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useHistory } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { Col, Row, Typography, notification, Menu } from 'antd';
import {
    setResource,
    resetResource,
    resetResourceCommentsList,
    resetRelatedArc,
} from '../../actions';
import { getLocalTime } from '../../utils/getLocalTime';
import styles from './Style/Resource.module.css';
import CommentList from './CommentList';
import RelatedARC from './RelatedARC';
import { Document, Page, pdfjs } from 'react-pdf';
pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.js`;

const { Text } = Typography;

const ResourceView = () => {
    const [menu, setMenu] = useState('comments');
    const { id, type } = useParams();
    const dispatch = useDispatch();
    const data = useSelector(state => state.resources.resource);
    const privacy_level = useSelector(state => state.privacy_level);
    const history = useHistory();
    const handleMenuChange = ({ key }) => setMenu(key);
    const [numPages, setNumPages] = useState(null);

    const resourceAccessibility = useCallback(
        async resource_id => {
            console.log(`HISTORY resourceAccessibility, ${history.action}`);
            const request = await axios.get(
                `/api/resource_accessiblity?id=${resource_id}`,
                await checkTokenExpire(),
            );
            const { is_success, is_accessible } = request.data;
            if (is_success) {
                if (!is_accessible) {
                    history.push(`/resource/list`);
                    notification.warning({
                        message: 'Unable to connect',
                        description: 'You do not have access rights.',
                    });
                }
            } else {
                notification.error({
                    message: 'Unexpected error',
                    description: 'There was an error while fetching the Resource data',
                });
            }
        },
        [history],
    );

    const resourcePdf = useCallback(async () => {
        console.log(`HISTORY ResourceView, ${history.action}`);
        const request = await axios.get(`/api/resource_pdf?id=${id}`, await checkTokenExpire());
        const { is_success } = request.data;
        if (is_success) {
    
        } else {
            notification.error({
                message: 'Unexpected error',
                description: 'There was an error while fetching the Resource data',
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

    function onDocumentLoadSuccess({ numPages }) {
        setNumPages(numPages);
    }

    // 원본 이미지가 없을시 디폴트 이미지 로고 출력
    const handleImageError = e => {
        e.target.onerror = null;
        e.target.src = '/icon/image.png';
        e.target.className = styles.IconImage;
    };

    const renderFileSize = size => {
        const sizeInMb = (parseInt(size) / (1024 * 1024)).toFixed(2);
        const sizeInKb = (parseInt(size) / 1024).toFixed(2);
        if (size) {
            return (
                <Typography>
                    <Text strong>Size: </Text>
                    <span>{sizeInKb > 1024 ? `${sizeInMb} MB` : `${sizeInKb} KB`}</span>
                </Typography>
            );
        } else {
            return (
                <Typography>
                    <Text strong>Size: </Text> N/A
                </Typography>
            );
        }
    };

    const renderTimeUpdated = time_updated => {
        const { fullDate } = getLocalTime(time_updated);
        return (
            <Typography>
                <Text strong>Time Updated: </Text> {fullDate}
            </Typography>
        );
    };

    const renderPrivacyLevel = id => {
        let privacyLevel;
        if (id === privacy_level.public) privacyLevel = 'Public';
        if (id === privacy_level.company) privacyLevel = 'Company';
        if (id === privacy_level.group) privacyLevel = 'Group';
        if (id === privacy_level.private) privacyLevel = 'Private';
        return (
            <Typography>
                <Text strong>Privacy Level: </Text> {privacyLevel}
            </Typography>
        );
    };

    return (
        <Row gutter={14} className={styles.ViewContainer}>
            <Col xl={12} lg={12} md={12} sm={24} xs={24}>
                {data.type !== 'pdf' ? (
                    data.type !== 'image' ? (
                        <img
                            className={styles.Thumbnail}
                            src={`${data.thumbnail_url}`}
                            alt="thumbnail"
                            width={500}
                            onError={handleImageError}
                        />
                    ) : (
                        <img
                            className={styles.Thumbnail}
                            src={`${data.url}`}
                            alt="thumbnail"
                            width={500}
                            onError={handleImageError}
                        />
                    )
                ) : (
                    <div className={styles.pdfFrame}>
                        <Document file={`${data.url}`} onLoadSuccess={onDocumentLoadSuccess}>
                            {Array.from(new Array(numPages), (el, index) => (
                                <Page key={`page_${index + 1}`} pageNumber={index + 1} />
                            ))}
                        </Document>
                    </div>
                )}
                <Typography>
                    <Text strong>Title: </Text> {data.title}
                </Typography>
                <Typography>
                    <Text strong>Description: </Text> {data.description}
                </Typography>
                <Typography>
                    <Text strong>Type: </Text> {data.type}
                </Typography>
                {renderPrivacyLevel(data.privacy_level)}
                <Typography>
                    <Text strong>Creator: </Text> {data.first_name} {data.last_name}
                </Typography>
                {renderFileSize(data.size)}
                {renderTimeUpdated(data.time_updated)}
                <Typography>
                    <Text strong>Downloads: </Text> {data.download_count}
                </Typography>
                <Typography>
                    <Text strong>Likes: </Text> {data.like_count}
                </Typography>
                <Typography>
                    <Text strong>Comments: </Text> {data.comment_count || 0}
                </Typography>
            </Col>
            <Col xl={12} lg={12} md={12} sm={24} xs={24}>
                <Menu
                    className={styles.Menu}
                    defaultSelectedKeys={['comments']}
                    mode="horizontal"
                    onClick={handleMenuChange}
                >
                    <Menu.Item key="comments">Comments ({data.comment_count || 0})</Menu.Item>
                    <Menu.Item key="arc">Related ARC</Menu.Item>
                </Menu>
                {menu === 'comments' ? <CommentList /> : <RelatedARC />}
            </Col>
        </Row>
    );
};

export default ResourceView;
