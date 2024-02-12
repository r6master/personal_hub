import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { getLocalTime } from '../../../utils/getLocalTime';
import UserAvatar from '../../Common/ETC/UserAvatar';
import { updateContent, updateBundleContent, deleteContent, deleteBundleContent } from '../../../actions/db';
import { formatDiskSize } from '../../../utils/numberFormatter';
import MoreOptionDropDown from '../../Common/ETC/MoreOptionDropDown';
import * as types from '../typeNew';
import TableLayout from '../../Common/ETC/TableLayoutNew';
import ConfirmMessage from '../../Common/Modal/ConfirmMessageV2';
import useDisplay from '../../../utils/CustomHooks/useDisplay';
import { extractRequiredTableColumns, applyCustomTableColumns, findCustomSetting, extractStyleFromColumnSettings } from '../../../utils/custom'

function ContentListTable(props) {
    const {
        contents,
        onRowClick,
        selectedRow,
        onRefresh,
        pageParam,
        handleChangePage,
        customSettings,
    } = props;

    const {display} = useDisplay()
    const currentUser = useSelector(state => state.current_user);
    const [columns, setColumns] = useState([]);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [selecteContent, setSelectedContent] = useState('');

    useEffect(() => {
        //현재 화면에서 가용한 컬럼 구성
        const totalColumns = types.COLUMNS_CONTENT;

        let defaultColumnNames;
        if(display === 'mobile') {
            defaultColumnNames = types.COLUMNS_CONTENT_DEFAULT_MOBILE;
        } else {
            defaultColumnNames = types.COLUMNS_CONTENT_DEFAULT;
        }

        //필요한 컬럼 목록 구성
        let usingColumnNames;
        if(customSettings) {
            // 커스텀 컬럼 구성
            const tableCustomSettings = findCustomSetting(customSettings, 'content', 'table');

            usingColumnNames = applyCustomTableColumns(
                totalColumns.map(column=>column.name), 
                defaultColumnNames, 
                tableCustomSettings.filter(column=>column.is_use === true).map(column=>column.field_name),
                tableCustomSettings.filter(column=>column.is_use === false).map(column=>column.field_name));
        } else {
            usingColumnNames = extractRequiredTableColumns(totalColumns.map(column=>column.name), defaultColumnNames);
        }
        
        //컬럼 목록을 바탕으로 컬럼 구성
        const displayColumns = totalColumns.filter(column => usingColumnNames.indexOf(column.name) !== -1);

        setColumns(displayColumns);
    }, []);

    const handleDetailClick = data => {
        onRowClick(data);
    };

    const handleDeleteClick = data => {
        setSelectedContent(data);
        setIsDeleteModalOpen(true);
    };

    const handleDeleteModalClose = () => {
        setIsDeleteModalOpen(false);
    }

    const handleRowClick = (data) => {
        onRowClick(data);
    };

    const handleDelete = async data => {
        const {success, message} = await deleteContent(data.id);

        if (success) {
            onRefresh();
        } else {
            console.log(message);
        }
        setIsDeleteModalOpen(false);
    };

    const renderTableColumn = (column, data) => {
        switch (column.name) {
            case 'owner':
                return (
                    <UserAvatar
                        user={{
                            first_name: data.first_name,
                            last_name: data.last_name,
                            profile_url: data.profile_url,
                        }}
                        size={40}
                    />
                );
            case 'time_created':
                return (
                    <span>
                        {getLocalTime(data.time_created).daysAgo}
                    </span>
                );
            case 'size':
                let size = formatDiskSize(data['size'], 1);
                return (
                    <div className="ContentSize isOverFlow">
                        <p className="TextEllipsis Body1">{data['size'] ? size : '-'}</p>
                    </div>
                );
            case 'more_option':
                return (
                    <MoreOptionDropDown
                        onMoreOptionClick={() => onRowClick(data)}
                        childNodes={renderMoreOption(data)}
                    />
                );
            default:
                return (
                <span title={data[column.name]}>
                    {data[column.name]}
                </span>
                );
        }
    }

    const renderRow = (columns, data) => {
        const row = columns.map(column => {
            return (
                <div
                    key={column.name + data.id}
                    className="CommonTableCell"
                    style={extractStyleFromColumnSettings(column)}
                >
                    {renderTableColumn(column, data)}
                </div>
            );
        });
        return row;
    };

    const renderHeader = columns => {
        return (
            columns.map(column => {
                return (
                <div
                    key={column.label}
                    style={extractStyleFromColumnSettings(column)}
                >
                    <label className="Body_14pt">{column.label}</label>
                </div>
                );
            })
        );
    }

    const renderMoreOption = data => {
        let result = [];
        result.push({
            title: <span className="Body1">Detail</span>,
            onClick: () => handleDetailClick(data),
        });
        if (
            currentUser.data.is_system_admin ||
            currentUser.data.is_company_admin ||
            data.creator_id === currentUser.data.id
        ) {
            result.push({
                title: <span className="Body1 DeleteBtn">Delete</span>,
                onClick: () => handleDeleteClick(data),
            });
        }
        return result;
    };

    return (
        <>
            <TableLayout
                columns={columns}
                selectedRow={selectedRow}
                pageParam={pageParam}
                handleChangePage={handleChangePage}
                dataSet={contents}
                onRowClick={handleRowClick}
                renderHeader={renderHeader}
                renderRow={renderRow}
                emptyMessage={'There is no content yet. Please add content.'}
            />
            <ConfirmMessage isOpen={isDeleteModalOpen} onClose={handleDeleteModalClose}
                title="Delete" message="Would you like to delete the content?"
                onCancel={handleDeleteModalClose} onConfirm={() => handleDelete(selecteContent)}
                confirmButtonText="Delete"
            />
        </>
    );
}

export default ContentListTable;