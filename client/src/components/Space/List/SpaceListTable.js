import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { quitSpace } from '../../../actions/db';
import MoreOptionDropDown from '../../Common/ETC/MoreOptionDropDown';
import * as types from '../type';
import Table from '../../Common/ETC/Table';
import SpaceInfo from '../../Common/Info/SpaceInfo';
import ModalConfirm from '../../Common/Modal/Confirm';
import useDisplay from '../../../utils/CustomHooks/useDisplay';
import {
    extractRequiredTableColumns,
    applyCustomTableColumns,
    findCustomSetting,
} from '../../../utils/custom';

function SpaceListTable(props) {
    const {
        spaces,
        onRowClick,
        onUpdateClick,
        onDeleteClick,
        selectedSpace,
        onRefresh,
        pageParam,
        handleChangePage,
        customSettings,
    } = props;

    const { display } = useDisplay();
    const currentUser = useSelector(state => state.current_user);
    const [columns, setColumns] = useState([]);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

    useEffect(() => {
        //현재 화면에서 가용한 컬럼 구성
        const totalColumns = types.COLUMNS_SPACE;

        let defaultColumnNames;
        if (display === 'mobile') {
            defaultColumnNames = types.COLUMNS_SPACE_DEFAULT_MOBILE;
        } else {
            defaultColumnNames = types.COLUMNS_SPACE_DEFAULT;
        }

        //필요한 컬럼 목록 구성
        let usingColumnNames;
        if (customSettings) {
            // 커스텀 컬럼 구성
            const tableCustomSettings = findCustomSetting(customSettings, 'space', 'table');

            usingColumnNames = applyCustomTableColumns(
                totalColumns.map(column => column.name),
                defaultColumnNames,
                tableCustomSettings
                    .filter(column => column.is_use === true)
                    .map(column => column.field_name),
                tableCustomSettings
                    .filter(column => column.is_use === false)
                    .map(column => column.field_name),
            );
        } else {
            usingColumnNames = extractRequiredTableColumns(
                totalColumns.map(column => column.name),
                defaultColumnNames,
            );
        }

        //컬럼 목록을 바탕으로 컬럼 구성
        const displayColumns = totalColumns.filter(
            column => usingColumnNames.indexOf(column.name) !== -1,
        );

        setColumns(displayColumns);
    }, [display]);

    const handleDeleteClick = data => {
        onDeleteClick(data);
        setIsDeleteModalOpen(true);
    };

    const handleDeleteModalClose = () => {
        setIsDeleteModalOpen(false);
    };

    const handleDelete = async data => {
        const { success, message } = await quitSpace(data.id);

        if (success) {
            onRefresh();
        } else {
            console.log(message);
        }
        setIsDeleteModalOpen(false);
    };

    const MakeRows = () => {
        const rows = spaces.map(space => {
            return {
                dom: (
                    <>
                        <SpaceInfo space={space} optionalColumns={columns} />
                        <MoreOptionDropDown
                            onMoreOptionClick={() => {}}
                            childNodes={rowOptions(space)}
                        />
                    </>
                ),
                data: space,
            };
        });
        return rows;
    };

    const rowOptions = data => {
        let result = [];
        result.push({
            title: <span className="OptionTitle">Detail</span>,
            onClick: () => onRowClick(data),
        });
        if (
            currentUser.data.is_system_admin ||
            currentUser.data.is_company_admin ||
            data.creator_id === currentUser.data.id
        ) {
            result.push({
                title: <span className="OptionTitle">Update</span>,
                onClick: () => onUpdateClick(data),
            });
            result.push({
                title: <span className="OptionTitleRed">Delete</span>,
                onClick: () => handleDeleteClick(data),
            });
        }
        return result;
    };

    return (
        <>
            <Table
                columns={columns}
                rows={MakeRows()}
                onRowClick={onRowClick}
                selectedRow={selectedSpace}
                pageParam={pageParam}
                onChangePage={handleChangePage}
            />
            <ModalConfirm
                isOpen={isDeleteModalOpen}
                onClose={handleDeleteModalClose}
                title="Delete"
                message="Would you like to delete the space?"
                type="delete"
                onCancel={handleDeleteModalClose}
                onConfirm={() => handleDelete(selectedSpace)}
                confirmButtonText="Delete"
            />
        </>
    );
}

export default SpaceListTable;
