import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useHistory } from 'react-router';
import {
    setResource,
    resetResource,
    setUsers,
    changeResourceGroup,
    fetchResourceGroup,
    resetResourceGroup,
} from '../../actions';
import ContentTable from '../Content/List/ContentTable';
import PageLoading from '../Common/ETC/PageLoading';
import AddResourceModalTemp from './AddResourceModal';
import Notification from '../Common/ETC/Notification';
import { checkTokenExpire } from '../../utils/auth';
import DetailCardContainer from '../Common/Card/DetailCardContainer';
import ResourceDetailContent from './ResourceDetailContent';
import axios from 'axios';
import AssignGroupModal from '../Modals/AssignGroupModal';
import './Style/Resource.css';
import styles from './Style/Resource.module.css';
import CreateBundleContentModal from '../Content/List/CreateBundleContetnModal';

const ResourceList = props => {
    const { isAddModal, onSetIsAddModalStatus, onSearchContents } = props;

    const abortControllerRef = React.useRef();
    const dispatch = useDispatch();
    const history = useHistory();
    const privacy_level = useSelector(state => state.privacy_level.privacy_level);
    const [groupPrivacyLevel, setGroupPrivacyLevel] = React.useState('');
    const resource_group = useSelector(state => state.resource_group);
    const resource = useSelector(state => state.resources.resource);
    const [isCreateBundleModal, setIsCreateBundleModal] = React.useState(false);
    const [isGroupModalVisible, setIsGroupModalVisible] = React.useState(false);
    const [isLoading, setIsLoading] = React.useState(false);
    const [progress, setProgress] = useState(0);
    const [estimatedTime, setEstimatedTime] = useState(0);
    const [isUploading, setIsUploading] = useState(false);
    // Table related states
    const [selectedRow, setSelectedRow] = useState('');

    const [notification, setNotification] = useState({
        open: false,
        message: null,
        type: null,
    });

    // React.useEffect(() => {
    //     return () => {
    //         dispatch(resetResource());
    //         if (abortControllerRef.current) {
    //             abortControllerRef.current.cancel();
    //         }
    //     };
    // }, []);

    React.useEffect(() => {
        if (privacy_level && privacy_level.length > 0)
            setGroupPrivacyLevel(
                privacy_level.find(element => element.level.toLowerCase() === 'group').id,
            );
    }, [privacy_level]);

    const handlePageLoad = () => {
        setIsLoading(prev => !prev);
    };

    const fetchContentAccess = async (contentType, contentID) => {
        const request = await axios.get(
            `/api/contents_additional_access?type=${contentType}&content_id=${contentID}`,
            await checkTokenExpire(),
        );
        const { is_success, result } = request.data;
        if (is_success) {
            dispatch(setUsers(result.users));
        }
    };

    // GROUP Asssignment related functions //
    const handleGroupModalOpen = () => {
        onSetIsAddModalStatus();
        setIsGroupModalVisible(true);
    };

    const handleGroupModalCancel = () => {
        onSetIsAddModalStatus();
        setIsGroupModalVisible(false);
    };

    const handleGroupChange = () => {};

    const handleGroupPath = () => {
        let path = '';

        resource_group.data.forEach(async group => {
            const request = await axios.get(
                `/api/group_hierarchy?group_id=${group}`,
                await checkTokenExpire(),
            );

            path = `${request.data.path} \n ${path}`;
        });
    };

    const handleNotificationClose = () => {
        setNotification({ ...notification, open: false });
    };

    const handleNotificationOpen = notification => {
        setNotification(notification);
    };

    const handleResourceItemClick = async (e, data) => {
        if (selectedRow === data.id) return;
        const request = await axios.get(`/api/resource?id=${data.id}`, await checkTokenExpire());
        const { is_success, result } = request.data;
        if (is_success) {
            dispatch(setResource(result));
        }
        fetchContentAccess(data.type, data.id);
        setSelectedRow(data.id);
    };

    const handleDoubleClick = async (id, type) => {
        if (type === 'bundle') {
            const { headers } = await checkTokenExpire();
            const request = await axios.get('/api/bundle_resource', {
                params: {
                    id: id,
                },
                headers,
            });

            const { is_success, result } = request.data;

            if (is_success) {
                dispatch(setResource(result));
            }

            setIsCreateBundleModal(!isCreateBundleModal);
        } else {
            history.push(`/resource/view/id=${id}&type=${type}`);
        }
    };

    const handleAddResource = async values => {
        try {
            let request;
            let axiosConfig = await checkTokenExpire();
            if (values.privacy_level === groupPrivacyLevel && resource_group.data.length === 0) {
                setNotification({
                    open: true,
                    message: 'You must select at least one group for this resource',
                    type: 'warning',
                });
                return;
            }
            // axiosConfig.signal = abortControllerRef.current.signal;

            request = await axios.post(
                '/api/resource',
                {
                    company_id: values.company_id,
                    description: values.description,
                    privacy_level: values.privacy_level,
                    size: values.size,
                    title: values.title,
                    type: values.type,
                    updator_id: values.updator_id,
                    chapters: values.chapters,
                },
                await checkTokenExpire(),
            );

            const { is_success, result } = request.data;
            if (!is_success) {
                setNotification({
                    open: true,
                    message: 'Resource could not be added',
                    type: 'error',
                });
                return;
            }
            setIsUploading(true);

            let formData = new FormData();
            formData.append('file', values.blob);
            formData.append('thumbnailFile', values.thumbnail_file);
            formData.append('id', result);
            formData.append('type', values.type);

            if (axiosConfig) {
                let timestamp = null;
                abortControllerRef.current = axios.CancelToken.source();

                axiosConfig.cancelToken = abortControllerRef.current.token;
                axiosConfig.onUploadProgress = progressEvent => {
                    timestamp = !timestamp ? Date.now() : timestamp;
                    const timeElapsed = Date.now() - timestamp;
                    const uploadSpeed = (progressEvent.loaded / (timeElapsed / 1000)).toFixed(2);
                    setEstimatedTime(
                        ((progressEvent.total - progressEvent.loaded) / uploadSpeed).toFixed(),
                    );
                    setProgress(Math.round((progressEvent.loaded * 100) / progressEvent.total));
                };
            }

            request = await axios.post('/api/uploadfile', formData, axiosConfig);

            const upload_is_success = request.data.is_success;

            if (!upload_is_success) {
                setNotification({
                    open: true,
                    message: 'Resource could not be added',
                    type: 'error',
                });
                setIsUploading(false);
                return;
            } else {
                onSearchContents();
            }
            setIsUploading(false);
            if (values.privacy_level === groupPrivacyLevel) {
                await axios.post(
                    '/api/resource_group_info',
                    {
                        resource_id: request.data.id,
                        groups: resource_group.data,
                    },
                    await checkTokenExpire(),
                );
            }
            dispatch(resetResource());
            handleResourceItemClick(null, { id: result });
            setSelectedRow('');
            setNotification({
                open: true,
                message: 'Resource has been added',
                type: 'success',
            });

            setProgress(0);
            onSetIsAddModalStatus();
        } catch (e) {
            setNotification({
                open: true,
                message: e.message,
                type: 'error',
            });
            setIsUploading(false);
        }
    };

    const onCancelUpload = () => {
        abortControllerRef.current.cancel('Request canceld by the user');
        setIsUploading(false);
        setProgress(0);
        setEstimatedTime(0);
    };

    return (
        <>
            <ContentTable
                onRowClick={handleResourceItemClick}
                onRowDoubleClick={handleDoubleClick}
            />
            {/* <div className={styles.DetailCardHeight}>
                <DetailCardContainer title={'Detail'} isContent={resource.id ? true : false}>
                    <ResourceDetailContent
                        onResourceItemClick={handleResourceItemClick}
                        onNotificationOpen={handleNotificationOpen}
                    />
                </DetailCardContainer>
            </div> */}
            {/* <AddResourceModalTemp
                isOpen={isAddModal}
                onLoad={handlePageLoad}
                onAddResource={handleAddResource}
                onClose={onSetIsAddModalStatus}
                onGroupModalOpen={handleGroupModalOpen}
                estimatedTime={estimatedTime}
                uploadProgress={progress}
                isUploading={isUploading}
                onCancelUpload={onCancelUpload}
            /> */}
            <AssignGroupModal
                visible={isGroupModalVisible}
                onCancel={handleGroupModalCancel}
                onGroupChange={handleGroupChange}
                handleGroupPath={handleGroupPath}
                item={resource_group.data}
                onFetchGroup={fetchResourceGroup}
                onResetGroup={resetResourceGroup}
                onChangeGroup={changeResourceGroup}
                modalType="asset"
            />
            <CreateBundleContentModal
                isOpen={isCreateBundleModal}
                onClose={() => setIsCreateBundleModal(!isCreateBundleModal)}
                onNotificationOpen={handleNotificationOpen}
                onSearchContents={onSearchContents}
                isEditMode={true}
            />
            <Notification
                visible={notification.open}
                type={notification.type}
                message={notification.message}
                onClose={handleNotificationClose}
            />
            {isLoading && <PageLoading />}
        </>
    );
};

export default ResourceList;
