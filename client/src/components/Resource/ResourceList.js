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
import Notification from '../Common/ETC/Notification';
import { checkTokenExpire } from '../../utils/auth';
import axios from 'axios';
import AssignGroupModal from '../Modals/AssignGroupModal';
import './Style/Resource.css';
import styles from './Style/Resource.module.css';
import CreateBundleContentModal from '../Content/List/CreateBundleContetnModal';

const ResourceList = props => {
    const { onSetIsAddModalStatus, onSearchContents } = props;

    // const abortControllerRef = React.useRef();
    // const [progress, setProgress] = useState(0);
    // const [estimatedTime, setEstimatedTime] = useState(0);
    // const [isUploading, setIsUploading] = useState(false);
    const resource = useSelector(state => state.resources.resource);
    const [groupPrivacyLevel, setGroupPrivacyLevel] = React.useState('');
    const privacy_level = useSelector(state => state.privacy_level.privacy_level);
    const dispatch = useDispatch();
    const history = useHistory();
    const resource_group = useSelector(state => state.resource_group);
    const [isCreateBundleModal, setIsCreateBundleModal] = React.useState(false);
    const [isGroupModalVisible, setIsGroupModalVisible] = React.useState(false);
    const [isLoading, setIsLoading] = React.useState(false);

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

    // const handlePageLoad = () => {
    //     setIsLoading(prev => !prev);
    // };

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

    // GROUP Assignment related functions //
    const handleGroupModalOpen = () => {
        onSetIsAddModalStatus();
        setIsGroupModalVisible(true);
    };

    const handleGroupModalCancel = () => {
        onSetIsAddModalStatus();
        setIsGroupModalVisible(false);
    };

    const handleGroupChange = () => { };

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

    // const onCancelUpload = () => {
    //     abortControllerRef.current.cancel('Request canceld by the user');
    //     setIsUploading(false);
    //     setProgress(0);
    //     setEstimatedTime(0);
    // };

    return (
        <>
            <ContentTable
                onRowClick={handleResourceItemClick}
                onRowDoubleClick={handleDoubleClick}
                onSearchContents={onSearchContents}
                onNotificationOpen={handleNotificationOpen}
            />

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
