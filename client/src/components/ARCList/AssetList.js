import React, { useEffect, useState } from 'react';
import {
    ChevronRight,
    ExpandMore,
    ViewInAr as ModelIcon,
    Videocam as VideoIcon,
    Image as ImageIcon,
    Mic as AudioIcon,
    PictureAsPdf as PDFIcon,
    InsertDriveFileOutlined as FileIcon,
} from '@mui/icons-material';
import { TreeItem, TreeView } from '@mui/lab';
import Axios from 'axios';

import { useHistory, useParams } from 'react-router';
import { checkTokenExpire } from '../../utils/auth';
import Notification from '../Common/ETC/Notification';
import styles from './ARCList.module.css';

const types = [
    { name: 'Model' },
    { name: 'Video' },
    { name: 'Image' },
    { name: 'Audio' },
    { name: 'PDF' },
];

function AssetList() {
    const [data, setData] = useState([]);
    const history = useHistory();
    const { id } = useParams();
    const [notification, setNotification] = useState({
        open: false,
        message: null,
        type: null,
    });

    useEffect(() => {
        fetchData(id);
    }, [id]);

    const renderFilteredData = type => {
        return data
            .filter(asset => asset.type === type.toLowerCase())
            .map(({ id, title, description }) => (
                <TreeItem
                    key={id}
                    nodeId={id}
                    icon={<FileIcon />}
                    label={
                        <span
                            className={styles.HistoryItemText}
                            title="Double click to go to detail"
                            onDoubleClick={() => history.push(`/resource/view/${id}`)}
                        >
                            {title} - {description || 'No description'}
                        </span>
                    }
                />
            ));
    };

    const getTypesCount = type => {
        return data.filter(asset => asset.type === type.toLowerCase()).length;
    };

    const fetchData = async guide_id => {
        const request = await Axios.get(
            `/api/arc_asset_list?guide_id=${guide_id}`,
            await checkTokenExpire(),
        );
        const { is_success, arc_asset_list } = request.data;
        if (is_success) {
            setData(arc_asset_list);
            console.log(arc_asset_list);
        } else {
            setNotification({
                open: true,
                message: 'Unexpected error - There was an error while fetching the asset list',
                type: 'error',
            });
        }
    };

    const renderIcon = iconName => {
        switch (iconName) {
            case 'Model':
                return <ModelIcon />;
            case 'Video':
                return <VideoIcon />;
            case 'Image':
                return <ImageIcon />;
            case 'Audio':
                return <AudioIcon />;
            case 'PDF':
                return <PDFIcon />;
        }
    };

    const handleNotificationClose = () => {
        setNotification({ ...notification, open: false });
    };

    return (
        <div className={styles.AssetListContainer}>
            <TreeView defaultCollapseIcon={<ExpandMore />} defaultExpandIcon={<ChevronRight />}>
                {types.map(({ name }) => (
                    <TreeItem
                        key={name}
                        nodeId={name}
                        sx={{ marginBottom: '0.5rem' }}
                        icon={renderIcon(name)}
                        label={`${name} (${getTypesCount(name)})`}
                    >
                        {renderFilteredData(name)}
                    </TreeItem>
                ))}
            </TreeView>
            <Notification
                visible={notification.open}
                type={notification.type}
                message={notification.message}
                onClose={handleNotificationClose}
            />
        </div>
    );
}

export default AssetList;
