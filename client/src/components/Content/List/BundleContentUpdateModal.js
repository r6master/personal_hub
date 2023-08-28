import * as React from 'react';
import { DragDropContext, Draggable, Droppable } from "react-beautiful-dnd";
import BaseFrameModal from './ModalFrame';
import { TextareaAutosize } from '@mui/material';
import DragIndicatorIcon from '@mui/icons-material/DragIndicator';
import Plus from '../../Common/Icon/Plus';
import Camera from '../../Common/Icon/Camera';
import FilledCrossCircle from '../../Common/Icon/FilledCrossCircle';
import CrossSmall from '../../Common/Icon/CrossSmall';
import BaseSelectBox from '../../Common/SelectBox/BaseFrameV2';
import ChevronRight from '../../Common/Icon/ChevronRight';
import ContentSearch from './ContentSearch';
import { useSelector } from 'react-redux';
import { formatDiskSize } from '../../../utils/numberFormatter';
import ContentIcon from '../../Common/ETC/ContentIcon';
import { convertResizeThumbnail } from '../../../utils/convertResizeThumbnail';
import TreeCheckBox from '../../Common/ETC/TreeCheckBox';
import StyledTooltipItem from '../../Common/ETC/StyledTooltipItem';
import ButtonFrame from './ButtonFrame';
import { checkTokenExpire } from '../../../utils/auth';
import axios from 'axios';

const THUMBNAIL_WIDTH = 640;
const THUMBNAIL_HEIGHT = 360;

const BundleContentUpdateModal = props => {
    const { isOpen, onClose, privacyLevelItemList, onConfirm, updateID } = props;
    const [groupsTreeData, setGroupsTreeData] = React.useState([]);
    const currentUser = useSelector(state => state.current_user.data);
    const [isUpdateBundleDisabled, setIsUpdateBundleDisabled] = React.useState(false);
    const [values, setValues] = React.useState({
        sub_contents: {},
        title: '',
        description: '',
        privacy_level: null,
        thumbnail_file: null,
        is_edit_thumbnail: false,
        is_edit_sub_content: false,
        is_empty_group: true,
    });
    const [thumbnailSrc, setThumbnailSrc] = React.useState('');
    const thumbnailRef = React.useRef(null);
    const groupPrivacyLevel = useSelector(state =>
        state.privacy_level.privacy_level.find(item => item.level === 'GROUP'),
    );

    const [isAddContentMode, setIsAddContentMode] = React.useState(false);

    const [editContent, setEditContent] = React.useState({});
    const [isEditSave, setIsEditSave] = React.useState(false);

    const [isUpdateInitialize, setIsUpdateInitialize] = React.useState(false);
    const [errorMessage, setErrorMessage] = React.useState('');
    const [checkedGroupID, setCheckedGroupID] = React.useState([]);
    const viewportNode = document.getElementsByClassName('ContentsModalFrame')[0]; // drag and drop parent container 에서 transform 사용하는 곳

    React.useEffect(async () => {
        if (updateID) {
            const { headers } = await checkTokenExpire();
            const request = await axios.get('/api/bundle_resource', { params: { id: updateID }, headers });
            let { is_success, result } = request.data;
            if (is_success) {
                let privacyLevelItem = privacyLevelItemList.find(el => el.type == result.privacy_level);
                setValues({
                    ...values,
                    ...result,
                    sub_contents: {...result.sub_resource},
                    privacy_level : privacyLevelItem,
                    is_empty_group : result.attributes ? false : true,
                });
                setThumbnailSrc(result.thumbnail_url);
                if (currentUser && currentUser.assigned_groups.length > 0) {
                    let group = createTreeNodes(currentUser.assigned_groups, null);
                    setGroupsTreeData(group);
                    // tree에 체크하기 위해, 현재 content 의 그룹들의 key 값을 중복 없이 checkedList 에 모두 추가
                    if (result.attributes) {
                        let checkedList = new Set();
                        for (let i = 0; i < result.attributes.length; i++) {
                            let element = result.attributes[i].split('|');
                            let target = group;
                            for (let el of element) {
                                let idx = target.findIndex(g => g.title == el);
                                checkedList.add(target[idx].key);
                                target = target[idx].children;
                            }
                        }
                        setCheckedGroupID([...checkedList]);
                    }
                    
                }
            }
        }
    }, [updateID])

    const initModal = () => {
        let list = privacyLevelItemList.find(level => level.name === 'company');
        setValues({
            sub_contents: {},
            title: '',
            description: '',
            thumbnail_file: null,
            privacy_level: list,
        });
        setThumbnailSrc('');
        setIsAddContentMode(false);
        if (currentUser && currentUser.assigned_groups.length > 0) {
            let result = createTreeNodes(currentUser.assigned_groups, null);
            setGroupsTreeData(result);
        }
    };

    const handleChangeSelectTreeItem = (groupIds) =>{
        let result = [];
        for(let value of groupIds){
            let data = currentUser.assigned_groups.find(element=>element.id === value);
            if(data) result.push(value);
        }
        setValues({
            ...values,
            groups: result,
            is_empty_group : result.length === 0 ? true : false,
        })
    }

    const createTreeNodes = (data, parent_id) => {
        if (data == null) {
            return;
        }

        let parentGroup = data.filter(element => element.parent_id === parent_id);
        let result = [];
        for (let element of parentGroup) {
            result.push({
                title: element.name,
                key: element.id,
                children: createTreeNodes(data, element.id),
            });
        }
        return result;
    };

    

    React.useEffect(() => {
        if (isOpen && !updateID) {
            initModal();
        }
    }, [isOpen]);

    const handleBundleClose = () => {
        initModal();
        onClose();
    };

    const handleAddClose = () => {
        setIsAddContentMode(false);
    };

    React.useEffect(() => {
        const { title, privacy_level, sub_contents } = values;
        if (updateID) {
            if (privacy_level && title && sub_contents && Object.keys(sub_contents).length > 0) {
                if (isUpdateInitialize) {
                    setIsUpdateBundleDisabled(false);
                } else {
                    setIsUpdateBundleDisabled(true);
                    setIsUpdateInitialize(true);
                }
            }
            if (values && (values.is_edit_sub_content == true || values.is_edit_thumbnail == true)) {
                setIsUpdateBundleDisabled(false);
            }
        }
    }, [values]);

    const handleChangeInput = prop => async event => {
        let val = event.target.value;
        if (prop === 'description') {
            if (val.length > 150) {
                val = val.slice(0, 150);
            }
        }
        setValues({
            ...values,
            [prop]: val,
        });
    };

    const handleChangePrivacyLevel = prop => {
        setValues({
            ...values,
            privacy_level: prop,
        });
    };

    const handleThumbnailUploadClick = () => {
        if (!thumbnailRef.current) return;
        thumbnailRef.current.click();
    };

    const handleChangeThumbnail = async event => {
        await convertResizeThumbnail(event.target.files[0], THUMBNAIL_WIDTH, THUMBNAIL_HEIGHT).then(
            async data => {
                setThumbnailSrc(data.url);
                setValues({ ...values, thumbnail_file: data.url, is_edit_thumbnail: true });
            },
        );
        event.target.value = '';
    };

    const handleThumbnailDelete = () => {
        setThumbnailSrc('');
        setValues({
            ...values,
            thumbnail_file: null,
            is_edit_thumbnail: true,
        });
    };

    const renderThumbnailBox = (
        <>
            <label className="Body2" htmlFor="thumbnail">
                Thumbnail
            </label>
            <div className="ThumbnailBox">
                {thumbnailSrc ? (
                    <div className="ThumbnailImg">
                        <img alt="bundle-thumbnail" src={thumbnailSrc} />
                        <div className="DeleteThumbnailButton" onClick={handleThumbnailDelete}>
                            <FilledCrossCircle size={16} />
                        </div>
                    </div>
                ) : (
                    <span className="ThumbnailButton" onClick={handleThumbnailUploadClick}>
                        <input
                            ref={thumbnailRef}
                            accept={'.png, .jpg'}
                            type="file"
                            onChange={handleChangeThumbnail}
                            style={{ display: 'none' }}
                        />
                        <Camera />
                    </span>
                )}
            </div>
        </>
    );



    const renderGroupTree = (
        <>
            <div className="GroupTreeBox BoxStyle">
                <TreeCheckBox data={groupsTreeData} onChange={handleChangeSelectTreeItem} checkedGroup={checkedGroupID} />
            </div>
            <span className="Caption1 GroupPrivacyText">
                Anyone in this group can find and view
            </span>
        </>
    );

    const handleRemoveSelectContent = index => {
        const subContents = values.sub_contents;
        delete subContents[index];
        setValues({
            ...values,
            sub_contents: subContents,
            is_edit_sub_content: true,
        });
    };

    const handleChangeSelectContent = (e, content) => {
        let val = e.target.value;
        if (val.length > 150) {
            val = val.slice(0, 150);
        }
        setEditContent({ ...editContent, description: val });
        if (content.description !== val) setIsEditSave(true);
        else setIsEditSave(false);
    };

    const handleSaveSelectContent = index => {
        let contents = values.sub_contents;
        let content = contents[index];
        content = {
            ...content,
            description: editContent.description,
        };
        contents[index] = content;

        setValues({
            ...values,
            sub_contents: contents,
            is_edit_sub_content : true,
        });
        setEditContent({});
        setIsEditSave(false);
    };

    const handleDragEnd = ({ source, destination }) => {
        if (!destination) return;
        const result = Object.values(values.sub_contents);

        const [targetItem] = result.splice(source.index, 1);
        result.splice(destination.index, 0, targetItem);

        setValues({...values, sub_contents: {...result}, is_edit_sub_content : true});
    };

    const renderSubContents = () => {
        let result = [];

        // 삭제하여 0, 2, 3 ... 처럼 되었을 때 dnd 순서꼬임 방지
        Object.keys(values.sub_contents).map((key, idx) => {
            result.push(
                <Draggable
                    key={values.sub_contents[key].id}
                    draggableId={values.sub_contents[key].id}
                    index={idx}
                >
                    {(provided, snapshot)=> {
                        if (snapshot.isDragging) {
                            // ContentsModalFrame 모달창이 중앙에 위치하기 위해 transform: translate(-50%, -50%); 속성을 가지고 있어 position: fixed 에 의한 위치 오차 조정
                            provided.draggableProps.style.left = provided.draggableProps.style.left - (viewportNode.offsetLeft - (viewportNode.offsetWidth/2));
                            provided.draggableProps.style.top = provided.draggableProps.style.top - (viewportNode.offsetTop - (viewportNode.offsetHeight/2));
                        }
                        // drag 영역으로 지정하고 싶은 구역에 {...provided.dragHandleProps} 추가
                        return (
                        <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            
                            className="DragItemBox"
                        >
                            <div key={values.sub_contents[key].id}>
                                <div
                                    className={"SelectContentListItem " + (snapshot.isDragging ? 'DraggingItem ' : 'DefaultItem')}
                                    onClick={() => {
                                        if (!values.sub_contents[key]) return;
                                        if (
                                            Object.keys(editContent).length > 0 &&
                                            editContent.id === values.sub_contents[key].id
                                        )
                                            setEditContent({});
                                        else
                                            setEditContent({
                                                id: values.sub_contents[key].id,
                                                description: values.sub_contents[key].description,
                                            });
                                    }}
                                >
                                    <div className="IconContainer">
                                        <div {...provided.dragHandleProps} className="DragIcon">
                                            <DragIndicatorIcon />
                                        </div>
                                        <div
                                            className={
                                                Object.keys(editContent).length > 0 &&
                                                editContent.id === values.sub_contents[key]?.id
                                                ? 'ContentOn'
                                                    : 'ContentOff'
                                            }
                                        >
                                            <ChevronRight size={24} />
                                        </div>
                                    </div>

                                    <div className="SelectContentInfo">
                                        <div className="ContentIconBox">
                                            <ContentIcon
                                                type={values.sub_contents[key].type}
                                                size={32}
                                            />
                                        </div>
                                        <div className="SelectContentTitleBox">
                                            <StyledTooltipItem
                                                value={values.sub_contents[key].title}
                                                className="Body1 SelectContentTitle"
                                            />
                                            {values.sub_contents[key].size && (
                                                <label
                                                    className="Caption1 isOverFlow TextEllipsis"
                                                    style={{ color: '#7f7f7f' }}
                                                >
                                                    {values.sub_contents[key].size &&
                                                        formatDiskSize(
                                                            values.sub_contents[key].size,
                                                            1,
                                                        )}
                                                </label>
                                            )}
                                        </div>
                                    </div>
                                    <div onClick={() => handleRemoveSelectContent(key)}>
                                        <CrossSmall size={24} width={1.2} color={'#B2B2B2'} />
                                    </div>
                                </div>
                                {editContent && editContent.id === values.sub_contents[key].id && (
                                    <div className="Extension">
                                        <div className="DescriptionTitle">
                                            <label className="Body2 Title" htmlFor="description">
                                                Description(Optional)
                                            </label>
                                            <span className="Caption1 WordCount">{`${
                                                editContent.description
                                                    ? editContent.description.length
                                                    : 0
                                            } / 150`}</span>
                                        </div>
                                        <TextareaAutosize
                                            className="InputText TextInput"
                                            style={{ resize: 'none' }}
                                            maxLength={150}
                                            id="description"
                                            name="description"
                                            minRows={1}
                                            onChange={e =>
                                                handleChangeSelectContent(
                                                    e,
                                                    values.sub_contents[key],
                                                )
                                            }
                                            value={editContent.description}
                                            placeholder='Please enter description'
                                        />
                                        
                                        <div className="ExtensionButtonContainer">
                                            <button
                                                className="ExtensionCancelBtn"
                                                onClick={() => setEditContent({})}
                                            >
                                                Cancel
                                            </button>
                                            <button
                                                className="ExtensionSaveBtn"
                                                disabled={!isEditSave}
                                                onClick={() => handleSaveSelectContent(key)}
                                            >
                                                Save
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                        )
                    }}
                </Draggable>,
            );
    })

        return result;
    };

    const renderContents = (
        <div className="CreateBundleFrame">
            <div className="AddContentBox BoxFrame">
                <div className="DescriptionTitle">
                    <label className="Body2 Title">Contents (*)</label>
                    <span className="Caption1 WordCount">Total : {Object.keys(values.sub_contents)?.length > 0 ? Object.keys(values.sub_contents).length : 0}</span>
                </div>
                {values.sub_contents && Object.keys(values.sub_contents).length > 0 && (
                    <DragDropContext onDragEnd={handleDragEnd}>
                        <Droppable droppableId="droppable-list">
                            {provided => (
                                <div
                                    className="BoxFrame"
                                    ref={provided.innerRef}
                                    {...provided.droppableProps}
                                >
                                    {renderSubContents()}
                                    {provided.placeholder}
                                </div>
                            )}
                        </Droppable>
                    </DragDropContext>
                )}
                <button
                    className="AddContentBtn ButtonText3"
                    onClick={() => setIsAddContentMode(!isAddContentMode)}
                >
                    <Plus size={16} color={'#3E7BFA'} />
                    Add Content
                </button>
            </div>
            <div className="BoxFrame">
                <label className="Body2 Title" htmlFor="title">
                    Title (*)
                </label>
                <input
                    type="text"
                    id="title"
                    name="title"
                    className="InputText TextInput"
                    value={values.title}
                    onChange={handleChangeInput('title')}
                    placeholder='Please enter title'
                />
            </div>
            <div className="BoxFrame">
                <div className="DescriptionTitle">
                    <label className="Body2 Title" htmlFor="description">
                        Description
                    </label>
                    <span className="Caption1 WordCount">{`${values.description.length} / 150`}</span>
                </div>
                <TextareaAutosize
                    className="InputText TextInput"
                    style={{ resize: 'none' }}
                    maxLength={150}
                    id="description"
                    name="description"
                    minRows={1}
                    onChange={handleChangeInput('description')}
                    value={values.description}
                    placeholder='Please enter description'
                />
            </div>
            <div className="BoxFrame">
                <label className="Body2 Title">Privacy Level (*)</label>
                <BaseSelectBox
                    title={'Privacy level'}
                    item={privacyLevelItemList}
                    value={values ? values.privacy_level : null}
                    onChange={handleChangePrivacyLevel}
                    isHideAll={true}
                />
                {values.privacy_level ? (
                    <div className="Caption1 PrivacyLevelDescription">
                        {values.privacy_level.description}
                    </div>
                ) : null}
                {values.privacy_level?.type === groupPrivacyLevel?.id ? renderGroupTree : null}
            </div>
            <div className="BoxFrame">{renderThumbnailBox}</div>
        </div>
    );

    const checkValid = () => {
        if (!Object.keys(values.sub_contents).length) {
            setErrorMessage('You must select at least one content for this bundle');
            return false;
        }
        let required = ['title', 'privacy_level'];
        for (let el of required) {
            if (!values[el]) {
                setErrorMessage(`${el} is required.`);
                return false;
            }
        }
        if (values.privacy_level.type === groupPrivacyLevel.id && ((!values.groups || values.groups?.length === 0) && values.is_empty_group == true)) {
            setErrorMessage('You must select at least one group for this bundle');
            return false;
        }
        return true;
    }

    const handleCreateBundleContent = () => {
        let isValid = checkValid();
        if (!isValid) return;
        onConfirm(values);
    };

    const handleAddContent = value => {
        let idx = -1;
        for (let key of Object.keys(values.sub_contents)) {
            if (values.sub_contents[key].id === value.id) {
                idx = key;
                break;
            }
        }

        setValues({
            ...values,
            sub_contents: {
                ...values.sub_contents,
                [idx === -1 ? Object.keys(values.sub_contents).length : idx]: value,
            },
            is_edit_sub_content: true,
        });
        setIsAddContentMode(false);
    };

    const renderAddContent = (
        <ContentSearch
            privacyLevelItemList={privacyLevelItemList}
            onDoubleClick={handleAddContent}
        />
    );

    const renderActionContent = (
        <div className="ContentUpdateActionContainer">
            <div className="ContentUpdateError">{errorMessage}</div>
            <ButtonFrame
                onClick={handleCreateBundleContent}
                text={updateID ? 'Update' : 'Create'}
                disabled={isUpdateBundleDisabled}
            />
        </div>
    );

    return (
        <>
            <BaseFrameModal
                title={updateID ? 'Update Bundle' : 'Create Bundle'}
                contents={renderContents}
                isOpen={isOpen}
                isRightClose={true}
                onClick={handleBundleClose}
                width={'43.25rem'}
                height={'50.75rem'}
                action={renderActionContent}
            />
            <BaseFrameModal
                title={'Select Content'}
                confirmButtonText={null}
                contents={renderAddContent}
                isOpen={isAddContentMode}
                isClose={false}
                isRightClose={true}
                onClick={handleAddClose}
                onConfirm={null}
                width={'43.25rem'}
                height={'50.75rem'}
                action={null}
                isDisabled={null}
            />
        </>
    );
};

export default BundleContentUpdateModal;
