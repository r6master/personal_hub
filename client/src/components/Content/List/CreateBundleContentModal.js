import * as React from 'react';
import BaseFrameModal from './ModalFrame';
import { TextareaAutosize, Checkbox, FormControlLabel } from '@mui/material';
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
import { useDispatch, useSelector } from 'react-redux';
import { formatDiskSize } from '../../../utils/numberFormatter';
import ContentIcon from '../../Common/ETC/ContentIcon';
import { convertResizeThumbnail } from '../../../utils/convertResizeThumbnail';

import { TreeView } from '@mui/lab';
import CustomTreeItem from '../../Common/ETC/CustomTreeItem';
import StyledTooltipItem from '../../Common/ETC/StyledTooltipItem';
import ButtonBaseFrame from '../../Common/Button/BaseFrame';
import ButtonFrame from './ButtonFrame';

const CHILD_NODE_IS_INDETERMINATE = true;
const CHILD_OF_TARGET_NODE = true;

const THUMBNAIL_WIDTH = 640;
const THUMBNAIL_HEIGHT = 360;

const CreateBundleContentModal = props => {
    const { isOpen, onClose, privacyLevelItemList, onUploadBundle } = props;
    const dispatch = useDispatch();
    const groupsTreeData = useSelector(state => state.groups.tree_data);
    const currentUser = useSelector(state => state.current_user.data);
    const [isUploadBundleDisabled, setIsUploadBundleDisabled] = React.useState(true);
    const [values, setValues] = React.useState({
        sub_contents: [],
        title: '',
        description: '',
        privacy_level: null,
        version: 0.1,
        thumbnail: null,
        is_edit_thumbnail: false,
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

    const initModal = () => {
        let list = privacyLevelItemList.find(level => level.name === 'company');
        setValues({
            sub_contents: [],
            title: '',
            description: '',
            version: 0.1,
            thumbnail: null,
            privacy_level: list,
        });
        setThumbnailSrc('');
        setIsAddContentMode(false);
    };

    React.useEffect(() => {
        initModal();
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
        if (title && privacy_level && sub_contents && sub_contents.length > 0) {
            setIsUploadBundleDisabled(false);
        } else {
            setIsUploadBundleDisabled(true);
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

    const handleChangeVersion = prop => {
        switch (prop) {
            case 'decrease':
                setValues(prev => {
                    if (parseFloat(prev.version) - 0.1 === 0) return prev;
                    return {
                        ...values,
                        version: (parseFloat(prev.version) - 0.1).toFixed(1),
                    };
                });
                break;
            case 'increase':
                setValues(prev => {
                    return {
                        ...values,
                        version: (parseFloat(prev.version) + 0.1).toFixed(1),
                    };
                });
                break;
            default:
                return null;
        }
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
        setChecked(prev => {
            return { ...prev, [node.key]: e.target.checked };
        });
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

    const handleRemoveSelectContent = id => {
        let contentList = values.sub_contents.filter(element => element.id !== id);
        setValues({
            ...values,
            sub_contents: [...contentList],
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

    const handleSaveSelectContent = value => {
        let contents = values.sub_contents;
        const idx = contents.findIndex(el => el.id === value.id);
        let content = contents[idx];
        content = {
            ...content,
            description: editContent.description,
        };
        contents[idx] = content;
        setValues({
            ...values,
            sub_contents: contents,
        });
        setEditContent(null);
        setIsEditSave(false);
    };

    const renderContents = (
        <div className="CreateBundleFrame">
            <div className="AddContentBox BoxFrame">
                <span className="Body2 Title">Content</span>
                {values.sub_contents && values.sub_contents.length > 0 && (
                    <div className="BoxFrame">
                        {values.sub_contents.map(content => (
                            <div key={content.id}>
                                <div
                                    className="SelectContentListItem"
                                    onClick={() => {
                                        if (editContent && editContent.id === content.id)
                                            setEditContent(null);
                                        else
                                            setEditContent({
                                                id: content.id,
                                                description: content.description,
                                            });
                                    }}
                                >
                                    <div
                                        className={
                                            editContent && editContent.id === content.id
                                                ? 'ContentOn'
                                                : 'ContentOff'
                                        }
                                    >
                                        <ChevronRight size={24} />
                                    </div>
                                    <div className="SelectContentInfo">
                                        <div className="ContentIconBox">
                                            <ContentIcon type={content.type} size={32} />
                                        </div>
                                        <div className="SelectContentTitleBox">
                                            <StyledTooltipItem
                                                value={content.title}
                                                className="Body1 SelectContentTitle"
                                            />
                                            {content.size && (
                                                <label
                                                    className="Caption1 isOverFlow TextEllipsis"
                                                    style={{ color: '#7f7f7f' }}
                                                >
                                                    {content.size &&
                                                        formatDiskSize(content.size, 1)}
                                                </label>
                                            )}
                                        </div>
                                    </div>
                                    <div onClick={() => handleRemoveSelectContent(content.id)}>
                                        <CrossSmall size={24} width={1.2} color={'#B2B2B2'} />
                                    </div>
                                </div>
                                {editContent && editContent.id === content.id && (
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
                                            onChange={e => handleChangeSelectContent(e, content)}
                                            value={editContent.description}
                                        />
                                        <span className="Caption1 WordCount">{`${editContent.description ? editContent.description.length : 0} / 150`}</span>
                                        <div className="ExtensionButtonContainer">
                                            <button
                                                className="ExtensionCancelBtn"
                                                onClick={() => setEditContent(null)}
                                            >
                                                Cancel
                                            </button>
                                            <button
                                                className="ExtensionSaveBtn"
                                                disabled={!isEditSave}
                                                onClick={() => handleSaveSelectContent(content)}
                                            >
                                                Save
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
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
                    value={privacyLevelItemList ? privacyLevelItemList.find(el => el.type == values.privacy_level) : null}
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
            <div className="BoxFrame">
                <label className="Body2">Version</label>
                <div className="VersionBox BoxStyle">
                    <div className="VersionChevron" onClick={() => handleChangeVersion('decrease')}>
                        <ChevronLeftSmall size={16} />
                    </div>
                    <div className="InputText VersionText">{values.version}</div>
                    <div className="VersionChevron" onClick={() => handleChangeVersion('increase')}>
                        <ChevronRightSmall size={16} />
                    </div>
                </div>
            </div>
            <div className="BoxFrame">{renderThumbnailBox}</div>
        </div>
    );

    const handleCreateBundleContent = () => {
        onUploadBundle(values);
    };

    const handleAddContent = value => {
        let contentList = values.sub_contents.filter(element => element.id !== value.id);
        setValues({
            ...values,
            sub_contents: [...contentList, value],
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
        // width={'164px'}
        // height={'48px'}
       />
    )

    return (
        <>
            <BaseFrameModal
                title={'Create Bundle'}
                // confirmButtonText={'Upload'}
                contents={renderContents}
                isOpen={isOpen}

                isRightClose={true}
                onClick={handleBundleClose}
                // onConfirm={handleCreateBundleContent}
                width={'43.25rem'}
                height={'50.75rem'}
                action={renderActionContent}
                // isDisabled={isUploadBundleDisabled}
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
