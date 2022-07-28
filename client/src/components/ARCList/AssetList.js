import axios from 'axios';
import React, { useState, useEffect } from 'react';
import { useParams, useHistory } from 'react-router-dom';
import { notification, Tree, Icon } from 'antd';
import { checkTokenExpire } from '../../utils/auth';
import styles from './ARCList.module.css';

const { TreeNode } = Tree;

const types = [
    { icon: 'block', name: 'Model' },
    { icon: 'video-camera', name: 'Video' },
    { icon: 'picture', name: 'Image' },
    { icon: 'audio', name: 'Audio' },
    { icon: 'file-pdf', name: 'PDF' },
];

const AssetList = () => {
    const [data, setData] = useState([]);
    const history = useHistory();
    const { id } = useParams();

    const renderFilteredData = type => {
        return data
            .filter(asset => asset.type === type.toLowerCase())
            .map(({ id, title, description }) => (
                <TreeNode
                    key={id}
                    icon={<Icon type="file" />}
                    title={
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

    // parameter 로 넘어온 type을 가진 asset이 몇개인지 출력해주는 로직
    const getTypesCount = type => {
        return data.filter(asset => asset.type === type.toLowerCase()).length;
    };

    const fetchData = async guide_id => {
        const request = await axios.get(
            `/api/arc_asset_list?guide_id=${guide_id}`,
            await checkTokenExpire(),
        );
        const { is_success, arc_asset_list } = request.data;
        if (is_success) {
            setData(arc_asset_list);
            console.log(arc_asset_list);
        } else {
            notification.error({
                message: 'Unexpected error',
                description: 'There was an error while fetching the asset list',
            });
        }
    };

    useEffect(() => {
        fetchData(id);
    }, [id]);

    return (
        <div className={styles.AssetListContainer}>
            <Tree showIcon selectable={false}>
                {types.map(({ name, icon }) => (
                    <TreeNode
                        key={name}
                        title={`${name} (${getTypesCount(name)})`}
                        icon={<Icon type={icon} className={styles.FolderIcon} />}
                    >
                        {renderFilteredData(name)}
                    </TreeNode>
                ))}
            </Tree>
        </div>
    );
};

export default AssetList;
