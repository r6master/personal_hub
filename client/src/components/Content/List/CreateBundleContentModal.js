import * as React from 'react';
import { DragDropContext, Draggable, Droppable } from "react-beautiful-dnd";
import BaseFrameModal from './ModalFrame';
import { TextareaAutosize, Checkbox, FormControlLabel } from '@mui/material';
import DragIndicatorIcon from '@mui/icons-material/DragIndicator';
import Plus from '../../Common/Icon/Plus';
import ChevronLeftSmall from '../../Common/Icon/ChevronLeftSmall';
import ChevronRightSmall from '../../Common/Icon/ChevronRightSmall';
import ChevronDownSmall from '../../Common/Icon/ChevronDownSmall';
import TreeCheck from '../../Common/Icon/TreeCheck';
import TreeHalfCheck from '../../Common/Icon/TreeHalfCheck';
import TreeUnCheck from '../../Common/Icon/TreeUncheck';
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
import { TreeView } from '@mui/lab';
import CustomTreeItem from '../../Common/ETC/CustomTreeItem';
import StyledTooltipItem from '../../Common/ETC/StyledTooltipItem';
import ButtonFrame from './ButtonFrame';
import { checkTokenExpire } from '../../../utils/auth';
import axios from 'axios';

const CHILD_NODE_IS_INDETERMINATE = true;
const CHILD_OF_TARGET_NODE = true;

const THUMBNAIL_WIDTH = 640;
const THUMBNAIL_HEIGHT = 360;

const CreateBundleContentModal = props => {
    const { isOpen, onClose, privacyLevelItemList, onConfirm, updateID } = props;
    const groupsTreeData = useSelector(state => state.groups.tree_data);
    const [isUploadBundleDisabled, setIsUploadBundleDisabled] = React.useState(true);
    const [values, setValues] = React.useState({
        sub_contents: {},
        title: '',
        description: '',
        privacy_level: null,
        thumbnail: null,
        is_edit_thumbnail: false,
        is_edit_sub_content: false,
    });
    const [thumbnailSrc, setThumbnailSrc] = React.useState('');
    const thumbnailRef = React.useRef(null);

    const [isRenderGroupTree, setIsRenderGroupTree] = React.useState(false);
    const [checked, setChecked] = React.useState([]);
    const [indeterminateCheckBox, setIndeterminateCheckBox] = React.useState({});
    const [expanded, setExpanded] = React.useState([]);

    const [isAddContentMode, setIsAddContentMode] = React.useState(false);

    const [editContent, setEditContent] = React.useState({});
    const [isEditSave, setIsEditSave] = React.useState(false);

    const [isUpdateInitialize, setIsUpdateInitialize] = React.useState(false);
    const [errorMessage, setErrorMessage] = React.useState('');
    const [updateValues, setUpdateValues] = React.useState(null);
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
                });
                setThumbnailSrc(result.thumbnail_url);
                setUpdateValues(result);
            }
        }
    }, [updateID])

    const initModal = () => {
        let list = privacyLevelItemList.find(level => level.name === 'company');
        setValues({
            sub_contents: {},
            title: '',
            description: '',
            thumbnail: null,
            privacy_level: list,
        });
        setThumbnailSrc('');
        setIsAddContentMode(false);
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
                    setIsUploadBundleDisabled(false);
                } else {
                    setIsUploadBundleDisabled(true);
                    setIsUpdateInitialize(true);
                }
            }
            if (values && (values.is_edit_sub_content == true || values.is_edit_thumbnail == true)) {
                setIsUploadBundleDisabled(false);
            }
        } else {
            if (title && privacy_level && sub_contents && Object.keys(sub_contents).length > 0) {
                setIsUploadBundleDisabled(false);
            } else {
                setIsUploadBundleDisabled(true);
            }
        }
    }, [values]);

    React.useEffect(() => {
        if (values.privacy_level && values.privacy_level.name === 'group') {
            if (groupsTreeData[0]) {
                handleCheckboxState(groupsTreeData[0]);
            }
            return setIsRenderGroupTree(true);
        }
        setChecked({});
        setIndeterminateCheckBox({});
        setIsRenderGroupTree(false);
    }, [values.privacy_level]);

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
                setValues({ ...values, thumbnail: data.url, is_edit_thumbnail: true });
            },
        );
        event.target.value = '';
    };

    const handleThumbnailDelete = () => {
        setThumbnailSrc('');
        setValues({
            ...values,
            thumbnail: null,
            is_edit_thumbnail: true,
        });
    };

    const renderThumbnailBox = (
        <>
            <label className="Body2" htmlFor="thumbnail">
                Thumbnail(Optional)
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

    /// Tree menu related functions ///
    const handleCheckboxState = node => {
        setExpanded(prevExpanded => [...prevExpanded, node.key]);
        setChecked(prevChecked => {
            return { ...prevChecked, [node.key]: false };
        });
        if (node.children.length !== 0) {
            node.children.forEach(childNode => {
                handleCheckboxState(childNode);
            });
        }
    };

    const handleTreeItemToggle = nodeIds => {
        setExpanded(nodeIds);
    };

    const parentToChildWLogic = (event, nodeData, targetNodeId, isChildOfTarget) => {
        if (nodeData.key === targetNodeId || isChildOfTarget) {
            setChecked(prevChecked => {
                return { ...prevChecked, [nodeData.key]: event.target.checked };
            });

            setIndeterminateCheckBox(prev => {
                return { ...prev, [nodeData.key]: false };
            });

            // to check all the children
            nodeData.children.forEach(childNode => {
                parentToChildWLogic(event, childNode, null, CHILD_OF_TARGET_NODE);
            });
        }

        if (nodeData.key !== targetNodeId) {
            nodeData.children.forEach(childNode => {
                parentToChildWLogic(event, childNode, targetNodeId);
            });
        }
    };

    const childToParentCheckBoxLogic = parentId => {
        if (!parentId) return;
        // 모든 children checkbox에 따른 parent checkbox의 변화
        const childrenNodes = document.querySelectorAll(`.parent-id-${parentId} input`);
        const childrenNodesArray = [...childrenNodes];
        const parentNode = document.querySelector(`[data-nodeid=${parentId}]`);

        if (childrenNodesArray.every(node => node.checked === true)) {
            setChecked(prev => {
                return { ...prev, [parentId]: true };
            });
            parentNode.childNodes[0].checked = true;

            childToParentCheckBoxLogic(parentNode.dataset.parent);
        }
        if (childrenNodesArray.every(node => node.checked === false)) {
            setChecked(prev => {
                return { ...prev, [parentId]: false };
            });
            parentNode.childNodes[0].checked = false;
            childToParentCheckBoxLogic(parentNode.dataset.parent);
        }
    };

    const checkIndeterminateCheckBox = (parentId, isChildIndeterminate) => {
        if (!parentId) return;

        const childrenNodes = document.querySelectorAll(`.parent-id-${parentId} input`);
        const parentNode = document.querySelector(`[data-nodeid=${parentId}]`);
        const childrenNodesArray = [...childrenNodes];
        const childrenNodesCheckStatus = childrenNodesArray.map(childNode => {
            return childNode.checked;
        });

        if (new Set(childrenNodesCheckStatus).size == 2) {
            setIndeterminateCheckBox(prev => {
                return { ...prev, [parentId]: true };
            });
            checkIndeterminateCheckBox(parentNode.dataset.parent, CHILD_NODE_IS_INDETERMINATE);
        } else if (isChildIndeterminate) {
            setIndeterminateCheckBox(prev => {
                return { ...prev, [parentId]: true };
            });
            checkIndeterminateCheckBox(parentNode.dataset.parent, true);
        } else {
            setIndeterminateCheckBox(prev => {
                return { ...prev, [parentId]: false };
            });
            checkIndeterminateCheckBox(parentNode.dataset.parent);
        }
    };

    const handleTreeChange = (node, parentId) => e => {
        let groups = checked;
        setChecked(prev => {
            return { ...prev, [node.key]: e.target.checked };
        });
        console.log(groups);
        childToParentCheckBoxLogic(parentId);
        parentToChildWLogic(e, node, e.target.id);
        checkIndeterminateCheckBox(parentId);
    };
    /// End Tree menu related functions ///

    const treeClasses = {
        root: 'GroupTreeViewRoot',
        iconContainer: 'GroupTreeViewIcon',
        label: 'GroupTreeViewLabel',
    };

    const renderTree = (nodes, parentId) => {
        return (
            <CustomTreeItem
                key={nodes.key}
                nodeId={nodes.key}
                classes={treeClasses}
                label={
                    <FormControlLabel
                        label={<span className="InputText NodeTitle">{nodes.title}</span>}
                        className="GroupTreeFormLabel"
                        control={
                            <Checkbox
                                size="small"
                                id={`${nodes.key}`}
                                checked={checked[nodes.key]}
                                data-parent={parentId}
                                data-nodeid={nodes.key}
                                indeterminate={indeterminateCheckBox[nodes.key]}
                                className={parentId ? `parent-id-${parentId}` : null}
                                onChange={handleTreeChange(nodes, parentId)}
                                checkedIcon={<TreeCheck size={16} />}
                                icon={<TreeUnCheck size={16} />}
                                indeterminateIcon={<TreeHalfCheck size={16} />}
                            />
                        }
                    />
                }
            >
                {nodes.children.length !== 0
                    ? nodes.children.map(child => renderTree(child, nodes.key))
                    : null}
            </CustomTreeItem>
        );
    };

    const renderGroupTree = (
        <>
            <div className="GroupTreeBox BoxStyle">
                <TreeView
                    expanded={expanded}
                    defaultCollapseIcon={<ChevronDownSmall size={16} />}
                    defaultExpandIcon={<ChevronRightSmall size={16} />}
                    onNodeToggle={handleTreeItemToggle}
                    className="GroupTreeView"
                >
                    {isRenderGroupTree ? renderTree(groupsTreeData[0]) : null}
                </TreeView>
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
                                        <label className="Body2 Title" htmlFor="description">
                                            Description(Optional)
                                        </label>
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
                                        />
                                        <span className="Caption1 WordCount">{`${
                                            editContent.description
                                                ? editContent.description.length
                                                : 0
                                        } / 150`}</span>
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
                <span className="Body2 Title">Content</span>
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
                    Name
                </label>
                <input
                    type="text"
                    id="title"
                    name="title"
                    className="InputText TextInput"
                    value={values.title}
                    onChange={handleChangeInput('title')}
                />
            </div>
            <div className="BoxFrame">
                <label className="Body2 Title" htmlFor="description">
                    Description(Optional)
                </label>
                <TextareaAutosize
                    className="InputText TextInput"
                    style={{ resize: 'none' }}
                    maxLength={150}
                    id="description"
                    name="description"
                    minRows={1}
                    onChange={handleChangeInput('description')}
                    value={values.description}
                />
                <span className="Caption1 WordCount">{`${values.description.length} / 150`}</span>
            </div>
            <div className="BoxFrame">
                <label className="Body2 Title">Privacy Level</label>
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
                {isRenderGroupTree ? renderGroupTree : null}
            </div>
            <div className="BoxFrame">{renderThumbnailBox}</div>
        </div>
    );

    const handleCreateBundleContent = () => {
        let groups = [];
        for (let key of Object.keys(checked)) {
            if (key !== null && checked[key]) groups.push(key);
        }

        onConfirm({ ...values, groups });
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
        <ButtonFrame
            onClick={handleCreateBundleContent}
            text={'Upload'}
            disabled={isUploadBundleDisabled}
        />
    );

    return (
        <>
            <BaseFrameModal
                title={'Create Bundle'}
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

export default CreateBundleContentModal;
