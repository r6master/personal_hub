import * as React from 'react';
import { createContent, updateContent, getContentGroups } from '../../../actions/db';
import { DragDropContext, Draggable, Droppable } from 'react-beautiful-dnd';
import ContentSearch from './ContentSearch';
import { Button } from '@mui/material';
import { TextareaAutosize } from '@mui/material';
import ContentRow from './ContentRow';
import Plus from '../../Common/Icon/Plus';
import ModalPopup from '../../Common/Modal/ModalPopup';
import UserAvatar from '../../Common/ETC/UserAvatar';
import ContentIcon from '../../Common/ETC/ContentIcon';
import CrossSmall from '../../Common/Icon/CrossSmall';
import EmptyImage from '../../Common/Icon/EmptyImage.svg';
import DragIndicatorIcon from '@mui/icons-material/DragIndicator';
import ChevronRight from '../../Common/Icon/ChevronRight';
import { createTreeNodes } from '../../../utils/createTreeNodes';
import BaseSelectBox from '../../Common/SelectBox/BaseFrameV2';
import TreeCheckBox from '../../Common/ETC/TreeCheckBox';
import { contentValidation } from './ContentHelper';
import { makePrivacyLevelItems } from '../../../utils/filter';
import { formatDiskSize } from '../../../utils/numberFormatter';
import { formatLocaleTimeFromTimezone } from '../../../utils/formatTime';
import * as commonTypes from '../typeNew';
import '../../../zinnoSPACE.css';
import './ContentCommon.css';

const BundleDetail = props => {
    const {
        content,
        userPrivacyLevels,
        userAssignedGroups,
        isOpen,
        isOwner,
        handleClose,
        setIsRefresh,
    } = props;

    const [isCreateNew, setIsCreateNew] = React.useState(false);
    const [isEditMode, setIsEditMode] = React.useState(false);
    const [editSubContent, setEditSubContent] = React.useState(null);
    const [isOpenSelectContent, setIsOpenSelectContent] = React.useState(false);
    const [privacyLevels, setPrivacyLevels] = React.useState([]);
    const [privacyLevel, setPrivacyLevel] = React.useState();
    const [message, setMessage] = React.useState(null);
    const [groupsTreeData, setGroupsTreeData] = React.useState([]);
    const [selectedGroups, setSelectedGroups] = React.useState([]);
    const [originalGroups, setOriginalGroups] = React.useState([]);
    const [isDragging, setIsDragging] = React.useState(false);

    //컨텐트 정보를 수정하기 위한 로컬 변수화
    const [tmpContent, setTmpContent] = React.useState(content);

    React.useEffect(() => {
        if (!userPrivacyLevels) return;

        //privacy level 콤보 데이터 생성
        const { levels, defaultLevel } = makePrivacyLevelItems(userPrivacyLevels);
        setPrivacyLevels(levels);
        let currentLevel;

        //신규 스페이스 생성모드인지 체크
        if (isOwner && !tmpContent.id) {
            setIsCreateNew(true);
            setIsEditMode(true);

            currentLevel = defaultLevel;

            //디폴트 privacy level 설정
            setTmpContent({
                ...tmpContent,
                privacy_level: currentLevel.name,
            });
        } else {
            const result = levels.filter(
                level => level.name === content.privacy_level.toLowerCase(),
            );
            if (result.length > 0) {
                currentLevel = result[0];
            }
        }
        setPrivacyLevel(currentLevel);
    }, []);

    React.useEffect(() => {
        //수정모드에서 GROUP privacy level일 경우 표시
        if (!isEditMode || tmpContent.privacy_level?.toUpperCase() !== 'GROUP') return;

        if (userAssignedGroups.length > 0 && groupsTreeData.length === 0) {
            const result = createTreeNodes(userAssignedGroups, null);
            setGroupsTreeData(result);
        }

        async function fetchGroupData() {
            //선택된 그룹 목록 가져오기
            const result = await getContentGroups(tmpContent.id);
            if (result.success) {
                setSelectedGroups(result.groupIDs);
                setOriginalGroups(result.groupIDs);
            }
        }
        fetchGroupData();
    }, [isEditMode, tmpContent.privacy_level]);

    const handleEditMode = () => {
        //캔슬모드이면 데이터 되돌리기
        if (isEditMode) {
            setTmpContent(content);

            setMessage(null);
        }

        //수정모드 토글
        setIsEditMode(!isEditMode);
    };

    const handleChangeSelectTreeItem = groupIds => {
        let result = [];
        for (let value of groupIds) {
            let data = userAssignedGroups.find(element => element.id === value);
            if (data) result.push(value);
        }
        setSelectedGroups(result);
    };

    const handleSave = async () => {
        //필수요소 점검
        const { isVaild, validMessage } = contentValidation({
            ...tmpContent,
            groups: selectedGroups,
        });

        if (isVaild) {
            //변경값이 있는지 점검
            if (
                JSON.stringify({ ...content, groups: originalGroups }) ===
                JSON.stringify({ ...tmpContent, groups: selectedGroups })
            ) {
                setMessage('No changes to save.');
                return;
            }

            //상태 원래대로
            setMessage(null);
            let request;

            if (isCreateNew) {
                //신규 생성
                request = await createContent({ ...tmpContent, groups: selectedGroups });
            } else {
                //저장
                request = await updateContent({ ...tmpContent, groups: selectedGroups });
            }

            if (request.success) {
                //새로고침 활성화
                setIsRefresh(true);

                //팝업 종료
                handleClose();
            } else {
                //에러메시지 표시
                setMessage(request.message);
            }
        } else {
            setMessage(validMessage);
        }
    };

    const handleChangeTitle = event => {
        setTmpContent({
            ...tmpContent,
            title: event.target.value,
        });
    };

    const handleChangeDesc = event => {
        setTmpContent({
            ...tmpContent,
            description: event.target.value,
        });
    };

    const handleChangePrivacyLevel = event => {
        const selectedLevel = privacyLevels.filter(
            level => level.name === event.name.toLowerCase(),
        );
        if (selectedLevel.length > 0) {
            //디스플레이용 그룹 변경
            setPrivacyLevel(selectedLevel[0]);

            //상태값 변경
            setTmpContent({
                ...tmpContent,
                privacy_level: selectedLevel[0].name,
            });
        }
    };

    const handleChangeContentType = event => {
        setTmpContent({
            ...tmpContent,
            type: event.type,
        });
    };

    // const handleOnDragEnd = result => {
    //     const { destination, source } = result;

    //     // 드래그가 시작된 위치와 끝난 위치가 다를 경우에만 순서 변경
    //     if (!destination || destination.index === source.index) {
    //         return;
    //     }

    //     // 새로운 sub_resources 순서 계산
    //     const newSubResources = Array.from(tmpContent.sub_resource);
    //     const [removedItem] = newSubResources.splice(source.index, 1);
    //     newSubResources.splice(destination.index, 0, removedItem);

    //     // 순서 변경된 sub_resources 업데이트
    //     setTmpContent({
    //         ...tmpContent,
    //         sub_resource: newSubResources,
    //     });
    // };

    const handleRemoveSubContent = id => {
        const newSubResource = tmpContent.sub_resource.filter(resource => resource.id !== id);
        setTmpContent({
            ...tmpContent,
            sub_resource: newSubResource,
        });
    };

    const handleUpdateDescription = event => {
        setEditSubContent({
            ...editSubContent,
            description: event.target.value,
        });
    };

    const handleApplyUpdatedDescription = () => {
        const idx = tmpContent.sub_resource.findIndex(
            resource => resource.id === editSubContent.id,
        );
        const newSubResource = [...tmpContent.sub_resource];
        newSubResource[idx] = editSubContent;
        setTmpContent({
            ...tmpContent,
            sub_resource: newSubResource,
        });
        setEditSubContent(null);
    };

    const handleAddContent = value => {
        let idx = -1;
        for (let key of Object.keys(tmpContent.sub_resource)) {
            if (tmpContent.sub_resource[key].id === value.id) {
                idx = key;
                break;
            }
        }

        if (idx === -1) {
            const newSubResource = [...tmpContent.sub_resource, value];
            setTmpContent({
                ...tmpContent,
                sub_resource: newSubResource,
            });
        }

        setIsOpenSelectContent(false);
    };

    const handleOnDragStart = () => {
        setIsDragging(true);
    };

    const handleOnDragEnd = result => {
        const { destination, source } = result;

        // 드래그가 시작된 위치와 끝난 위치가 다를 경우에만 순서 변경
        if (!destination || destination.index === source.index) {
            return;
        }

        // 새로운 sub_resources 순서 계산
        const newSubResources = Array.from(tmpContent.sub_resource);
        const [removedItem] = newSubResources.splice(source.index, 1);
        newSubResources.splice(destination.index, 0, removedItem);

        // 순서 변경된 sub_resources 업데이트
        setTmpContent({
            ...tmpContent,
            sub_resource: newSubResources,
        });

        setIsDragging(false);
    };

    const renderSubContents = (resource, idx) => {
        return (
            <Draggable key={resource.id} draggableId={resource.id} index={idx}>
                {(provided, snapshot) => {
                    return (
                        <div className='DraggableContent'
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            ref={provided.innerRef}
                            style={{
                                ...provided.draggableProps.style,
                                background: isDragging ? 'lightgray' : 'white',
                            }}
                        >
                            <div
                                className='SubContentRow'
                                key={resource.id}
                                onClick={() => {
                                    if (!editSubContent) {
                                        setEditSubContent(resource);
                                    } else {
                                        setEditSubContent(null);
                                    }
                                }}
                            >
                                <div {...provided.dragHandleProps} className="DragIcon">
                                    <DragIndicatorIcon size={24}/>
                                </div>
                                <div className={editSubContent ? 'ContentOn' : 'ContentOff'}>
                                    <ChevronRight size={24} />
                                </div>
                                <ContentRow
                                    key={resource.id}
                                    content={resource}
                                    onClick={null}
                                    onDoubleClick={null}
                                    selectContent={null}
                                />
                                <div onClick={() => handleRemoveSubContent(resource.id)}>
                                    <CrossSmall size={24} width={1.2} color={'#B2B2B2'} />
                                </div>
                            </div>
                            {editSubContent && (
                                <div className="Extended">
                                    <div className='AlignBothEnd'>
                                        <label className="Text" htmlFor="description">
                                            Description
                                        </label>
                                        <span className="TextGrey">{`${
                                            editSubContent.description
                                                ? editSubContent.description.length
                                                : 0
                                        } / 150`}</span>
                                    </div>
                                    <TextareaAutosize
                                        className="AutoResizeTextBox"
                                        maxLength={150}
                                        id="description"
                                        name="description"
                                        minRows={1}
                                        onChange={e => handleUpdateDescription(e)}
                                        value={editSubContent.description}
                                        placeholder="Please enter description"
                                    />

                                    <div className="ExtendedActionBox">
                                        <button
                                            className="SmallButton White"
                                            onClick={() => setEditSubContent(null)}
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            className="SmallButton Blue"
                                            disabled={!editSubContent.description?.length}
                                            onClick={() => handleApplyUpdatedDescription()}
                                        >
                                            Save
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                }}
            </Draggable>
        );
    };

    const renderBody = (
        <div className="DetailBody">
            <div className="SubContentsBlock">
                <div className="AlignBothEnd">
                    <label className="TextBoldDark">Contents (*)</label>
                    <label>Total : {Object.keys(tmpContent.sub_resource)?.length ?? 0}</label>
                </div>

                <button className="MediumButton White" onClick={() => setIsOpenSelectContent(true)}>
                    <Plus size={16} color={'#3E7BFA'} />
                    Add Content
                </button>

                {Object.keys(tmpContent.sub_resource)?.length > 0 && (
                    <DragDropContext onDragStart={handleOnDragStart} onDragEnd={handleOnDragEnd}>
                        <Droppable droppableId="droppable">
                            {(provided, snapshot) => (
                                <div
                                    {...provided.droppableProps}
                                    ref={provided.innerRef}
                                    style={{
                                        background: isDragging ? 'gray' : 'white',
                                        padding: '4px 0px 4px 0px',
                                    }}
                                >
                                    {tmpContent.sub_resource.map((resource, index) =>
                                        renderSubContents(resource, index),
                                    )}
                                    {provided.placeholder}
                                </div>
                            )}
                        </Droppable>
                    </DragDropContext>
                )}
            </div>
            <div className="TextBlock">
                <input
                    disabled={!isEditMode}
                    onChange={handleChangeTitle}
                    value={tmpContent.title}
                    placeholder="Title (*)"
                ></input>
                <input
                    className="Description"
                    disabled={!isEditMode}
                    onChange={handleChangeDesc}
                    value={tmpContent.description}
                    placeholder="Description"
                ></input>
            </div>
            <div className="PrivacyLevelBlock">
                <div>
                    <div>
                        <label className="TextBoldDark">Privacy Level</label>
                        <BaseSelectBox
                            disabled={!isEditMode}
                            title="Privacy level"
                            item={privacyLevels}
                            onChange={handleChangePrivacyLevel}
                            value={privacyLevel}
                            isHideAll={true}
                        />
                    </div>
                    {isEditMode ? (
                        <div className="PrivacyLevelEditBlock">
                            <label>{privacyLevel?.description}</label>
                            {isEditMode && tmpContent.privacy_level?.toUpperCase() === 'GROUP' ? (
                                <div className="GroupBlock">
                                    <div className="TreeConatiner">
                                        <TreeCheckBox
                                            data={groupsTreeData}
                                            onChange={handleChangeSelectTreeItem}
                                            isCheckSiblingMode={true}
                                            checkedGroup={selectedGroups}
                                        />
                                    </div>
                                </div>
                            ) : null}
                        </div>
                    ) : null}
                </div>
            </div>
            <div className="EtcBlock">
                <div>
                    <label className="TextBoldDark">Created</label>
                    <label>{formatLocaleTimeFromTimezone(tmpContent.time_created, 'n/a')}</label>
                </div>
                <div>
                    <label className="TextBoldDark">Last Modified</label>
                    <label>
                        {formatLocaleTimeFromTimezone(tmpContent.time_updated, 'not updated yet')}
                    </label>
                </div>
            </div>
            <div className="UserBlock">
                <div>
                    <label className="TextBoldDark">Owner</label>
                    <UserAvatar
                        user={{
                            first_name: tmpContent.first_name,
                            last_name: tmpContent.last_name,
                            thumbnail_url: tmpContent.thumbnail_url,
                        }}
                        size={40}
                    />
                </div>
            </div>
            <div className="ThumbnailBlock">
                <label className="TextBoldDark">Thumbnail</label>
                <img
                    src={
                        tmpContent.thumbnail
                            ? URL.createObjectURL(tmpContent.thumbnail)
                            : EmptyImage
                    }
                    alt="Thumbnail"
                    className="Thumbnail HalfWidth"
                />
            </div>
        </div>
    );

    const renderFooter = (
        <div className="DetailFooter">
            {isOwner && !isCreateNew ? (
                <button className="colorOutlinedButton" onClick={handleEditMode}>
                    Edit
                </button>
            ) : null}
            {isEditMode ? (
                <button className="colorFilledButton" onClick={handleSave}>
                    {isCreateNew ? 'Create' : 'Save'}
                </button>
            ) : null}
        </div>
    );

    const renderContentSelectBody = (
        <ContentSearch privacyLevelItemList={privacyLevels} onDoubleClick={handleAddContent} />
    );

    const renderContentSelectFooter = (
        <div className="DetailFooter">
            <button className="colorFilledButton" onClick={handleAddContent}>
                Add Content
            </button>
        </div>
    );

    return (
        <>
            <ModalPopup
                isOpen={isOpen}
                title={
                    isCreateNew
                        ? 'Create Content'
                        : isEditMode
                        ? 'Edit Content'
                        : 'Content Information'
                }
                body={renderBody}
                footer={renderFooter}
                message={message}
                handleClose={handleClose}
            />
            <ModalPopup
                isOpen={isOpenSelectContent}
                title={'Select Content'}
                body={renderContentSelectBody}
                footer={renderContentSelectFooter}
                message={message}
                handleClose={handleClose}
            />
        </>
    );
};

export default BundleDetail;
