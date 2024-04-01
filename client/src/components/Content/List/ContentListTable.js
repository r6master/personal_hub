import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { deleteContent, deleteBundleContent, deDeleteDocument } from '../../../actions/db';
import MoreOptionDropDown from '../../Common/ETC/MoreOptionDropDown';
import * as types from '../type';
import Table from '../../Common/ETC/Table';
import ContentInfo from '../../Common/Info/ContentInfo';
import ModalConfirm from '../../Common/Modal/Confirm';
import useDisplay from '../../../utils/CustomHooks/useDisplay';
import {
    extractRequiredTableColumns,
    applyCustomTableColumns,
    findCustomSetting,
} from '../../../utils/custom';

function ContentListTable(props) {
    const {
        contents,
        onRowClick,
        onDetailClick,
        selectedContent,
        onRefresh,
        pageParam,
        handleChangePage,
        customSettings,
    } = props;

    const { display } = useDisplay();
    const currentUser = useSelector(state => state.current_user.data);
    const [columns, setColumns] = useState([]);
    const [isDeleting, setIsDeleting] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    
    useEffect(() => {
        //현재 화면에서 가용한 컬럼 구성
        const totalColumns = types.COLUMNS_CONTENT;

        let defaultColumnNames;
        if (display === 'mobile') {
            defaultColumnNames = types.COLUMNS_CONTENT_DEFAULT_MOBILE;
        } else {
            defaultColumnNames = types.COLUMNS_CONTENT_DEFAULT;
        }

        //필요한 컬럼 목록 구성
        let usingColumnNames;
        if (customSettings) {
            // 커스텀 컬럼 구성
            const tableCustomSettings = findCustomSetting(customSettings, 'content', 'table');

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
        onRowClick(data);
        setIsDeleteModalOpen(true);
    };

    const handleDeleteModalClose = () => {
        setIsDeleteModalOpen(false);
    };

    const handleDelete = async data => {
        let success, message;
        setIsDeleting(true);

        if (data.type === 'bundle') {
            const result = await deleteBundleContent(data.id);
            success = result.success;
            message = result.message;
        } else {
            //delete meta and file
            const result = await deleteContent(data.id);
            success = result.success;
            message = result.message;

            //delete rag document
            if(data.type === 'pdf' && currentUser.digital_expert.api_address?.includes('rag')) {
                await deDeleteDocument(currentUser.digital_expert.api_address, currentUser.company_id, data.id);
            }
        }

        if (success) {
            onRefresh();
        } else {
            console.log(message);
        }
        onRowClick(null);
        setIsDeleting(false);
        setIsDeleteModalOpen(false);
    };

    const MakeRows = () => {
        const rows = contents.map(content => {
            return {
                dom: (
                    <>
                        <ContentInfo content={content} optionalColumns={columns} />
                        <MoreOptionDropDown childNodes={rowOptions(content)} />
                    </>
                ),
                data: content
            }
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
            currentUser.is_system_admin ||
            currentUser.is_company_admin ||
            data.creator_id === currentUser.id
        ) {
            result.push({
                title: <span className="OptionTitle">Update</span>,
                onClick: () => onDetailClick(data),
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
                selectedRow={selectedContent}
                pageParam={pageParam}
                onChangePage={handleChangePage}
            />
            <ModalConfirm
                isOpen={isDeleteModalOpen}
                onClose={handleDeleteModalClose}
                title="Delete"
                message="Would you like to delete the content?"
                type="delete"
                onCancel={handleDeleteModalClose}
                onConfirm={() => handleDelete(selectedContent)}
                confirmButtonText="Delete"
                isDisabled={isDeleting}
            />
        </>
    );
}

export default ContentListTable;
