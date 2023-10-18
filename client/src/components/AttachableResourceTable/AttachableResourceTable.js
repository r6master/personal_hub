import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import MaterialTable, { MTableToolbar } from 'material-table';
import { Empty, Tabs, Typography } from 'antd';
import { fetchAttachableResourcesList, resetAttachableResourcesList } from '../../actions';
import styles from './AttachableResourceTable.module.css';

const { TabPane } = Tabs;
const { Title } = Typography;
const TABPANE = [
    { tab: 'Model', key: 'model' },
    { tab: 'Video', key: 'video' },
    { tab: 'Image', key: 'image' },
    { tab: 'Audio', key: 'audio' },
    { tab: 'PDF', key: 'pdf' },
];
const tableStyles = {
    header: { backgroundColor: '#1890ff', color: '#ffffff' },
    table: { marginBottom: '1em', boxShadow: 'none' },
    hiddenHeader: { display: 'none ' },
};
const TABLE_OPTIONS = {
    debounceInterval: 500,
    draggable: false,
    emptyRowsWhenPaging: false,
    headerStyle: tableStyles.header,
    maxBodyHeight: '40vh',
    minBodyHeight: '40vh',
    pageSize: 10,
    pageSizeOptions: [5, 10, 25],
    paginationType: 'normal',
    selectedRow: null,
    search: true,
    selection: true,
    selectionProps: { color: 'primary' },
    showTitle: false,
};
const COLUMNS = [
    {
        title: 'TITLE',
        field: 'title',
        cellStyle: {
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            maxWidth: 100,
        },
    },
    {
        title: 'DESCRIPTION',
        field: 'description',
        cellStyle: {
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            maxWidth: 100,
        },
        searchable: false,
    },
    {
        title: 'CREATOR',
        field: 'first_name',
        cellStyle: {
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            maxWidth: 100,
        },
        searchable: false,
    },
    {
        title: 'SIZE',
        field: 'size',
        render: ({ size }) => {
            const sizeInMb = (parseInt(size) / (1024 * 1024)).toFixed(2);
            const sizeInKb = (parseInt(size) / 1024).toFixed(2);
            if (size) {
                return <span>{sizeInKb > 1024 ? `${sizeInMb} MB` : `${sizeInKb} KB`}</span>;
            } else {
                return <span>N/A</span>;
            }
        },
        cellStyle: { whiteSpace: 'nowrap' },
        searchable: false,
    },
    {
        title: 'TYPE',
        field: 'type',
        searchable: false,
    },
];

const AttachableResourceTable = ({ onSelect, selectedResources }) => {
    const dispatch = useDispatch();
    const [activeTab, setActiveTab] = useState('model');
    const current_user = useSelector(state => state.current_user.data);
    const guide_privacy_level = useSelector(state => state.guide.data.privacy_level);
    const privacy_level = useSelector(state => state.privacy_level.privacy_level);
    const [privacyLevel, setPrivacyLevel] = useState({});
    const attachable_resources = useSelector(state => state.attachable_resources);
    const tableLocalization = {
        body: {
            emptyDataSourceMessage: attachable_resources.data.length === 0 && (
                <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
            ),
        },
        toolbar: {
            nRowsSelected: '',
        },
    };
    const tableComponents = {
        Toolbar: props => (
            <div className={styles.ToolbarContainer}>
                <Title level={4}>{selectedResources.length} resource(s) selected</Title>
                <MTableToolbar {...props} />
            </div>
        ),
    };
    const tableData = attachable_resources.data.map(resource => {
        const duplicate = selectedResources.find(({ id }) => resource.id === id);
        return {
            ...resource,
            tableData: {
                ...resource.tableData,
                checked: duplicate ? true : false,
            },
        };
    });

    const handleTabChange = value => setActiveTab(value);

    useEffect(() => {
        let tempObject = {};
        for (let i = 0; i < privacy_level.length; i++) {
            const element = privacy_level[i];
            tempObject[element.level.toLowerCase()] = element.id;
        }

        setPrivacyLevel(tempObject);
    }, [privacy_level]);

    useEffect(() => {
        function getPrivacyLevel() {
            if (guide_privacy_level === privacyLevel.public) {
                return 'PUBLIC';
            } else if (guide_privacy_level === privacyLevel.company) {
                return 'COMPANY';
            } else if (guide_privacy_level === privacyLevel.private) {
                return 'PRIVATE';
            } else {
                return 'GROUP';
            }
        }

        async function fetchList() {
            await dispatch(
                fetchAttachableResourcesList(
                    JSON.stringify({
                        company_id: current_user.company_id,
                        guide_privacy_level: getPrivacyLevel(),
                        group_id:
                            current_user.group_roles.length > 0
                                ? current_user.group_roles.map(({ group_id }) => group_id)
                                : null,
                        type: activeTab,
                    }),
                ),
            );
        }

        fetchList();

        return () => dispatch(resetAttachableResourcesList());
    }, [dispatch, current_user, guide_privacy_level, activeTab]);

    return (
        <div>
            <Tabs activeKey={activeTab} animated={false} type="card" onChange={handleTabChange}>
                {TABPANE.map(({ tab, key }) => (
                    <TabPane tab={tab} key={key} />
                ))}
            </Tabs>
            <MaterialTable
                columns={COLUMNS}
                components={tableComponents}
                data={tableData}
                options={TABLE_OPTIONS}
                style={tableStyles.table}
                onSelectionChange={rows => onSelect(rows, activeTab)}
                localization={tableLocalization}
            />
        </div>
    );
};

export default AttachableResourceTable;
