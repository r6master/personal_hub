import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { getLocalTime } from '../../../utils/getLocalTime';
import UserAvatar from '../../Common/ETC/UserAvatar';
import { quitSpace } from '../../../actions/db';
import UserAvatarGroup from '../../Common/ETC/UserAvatarGroup';
import MoreOptionDropDown from '../../Common/ETC/MoreOptionDropDown';
import * as types from '../type';
import TableLayout from '../../Common/ETC/TableLayoutNew';
import ConfirmMessage from '../../Common/Modal/ConfirmMessageV2';
import useDisplay from '../../../utils/CustomHooks/useDisplay';
import { extractRequiredTableColumns, applyCustomTableColumns, findCustomSetting, extractStyleFromColumnSettings } from '../../../utils/custom'

function SpaceListTable(props) {
    const {
        spaces,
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
    const [selectedSpace, setSelectedSpace] = useState('');

    useEffect(() => {
        //현재 화면에서 가용한 컬럼 구성
        const totalColumns = types.COLUMNS_SPACE;

        let defaultColumnNames;
        if(display === 'mobile') {
            defaultColumnNames = types.COLUMNS_SPACE_DEFAULT_MOBILE;
        } else {
            defaultColumnNames = types.COLUMNS_SPACE_DEFAULT;
        }

        //필요한 컬럼 목록 구성
        let usingColumnNames;
        if(customSettings) {
            // 커스텀 컬럼 구성
            const tableCustomSettings = findCustomSetting(customSettings, 'space', 'table');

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
    }, [display]);

    const handleDetailClick = data => {
        onRowClick(data);
    };

    const handleDeleteClick = data => {
        setSelectedSpace(data);
        setIsDeleteModalOpen(true);
    };

    const handleDeleteModalClose = () => {
        setIsDeleteModalOpen(false);
    }

    const handleRowClick = (data) => {
        onRowClick(data);
    };

    const handleDelete = async data => {
        const {success, message} = await quitSpace(data.id);

        if (success) {
            onRefresh();
        } else {
            console.log(message);
        }
        setIsDeleteModalOpen(false);
    };

    const renderTableColumn = (column, data) => {
        switch (column.name) {
            case 'creator':
                return (
                    <UserAvatar
                        user={{
                            first_name: data.creator.first_name,
                            last_name: data.creator.last_name,
                            profile_url: data.creator.profile_url,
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
            case 'users':
                return (
                    <UserAvatarGroup users={data.users} size={40} maxCnt={5} />
                );
            case 'groups':
                return (
                    <span title={data.groups?.toString()}>{data.groups?.toString()}</span>
                );
            case 'more_option':
                return (
                    <MoreOptionDropDown
                        // onMoreOptionClick={() => onRowClick(data)}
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
                dataSet={spaces}
                onRowClick={handleRowClick}
                renderHeader={renderHeader}
                renderRow={renderRow}
                emptyMessage={'There is no space yet. Please create space.'}
            />
            <ConfirmMessage isOpen={isDeleteModalOpen} onClose={handleDeleteModalClose}
                title="Delete" message="Would you like to delete the space?"
                onCancel={handleDeleteModalClose} onConfirm={() => handleDelete(selectedSpace)}
                confirmButtonText="Delete"
            />
        </>
    );
}

export default SpaceListTable;