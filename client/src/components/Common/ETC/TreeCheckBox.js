import * as React from 'react';
import '../Style/Common.css';
import PropTypes from 'prop-types';
import { styled } from '@mui/material/styles';
import TreeView from '@mui/lab/TreeView';
import TreeItem, { treeItemClasses } from '@mui/lab/TreeItem';
import ChevronDownSmallIcon from '../Icon/ChevronDownSmall';
import ChevronRightSmallIcon from '../Icon/ChevronRightSmall';
import EmptyCheckBoxIcon from '../Icon/EmptyCheckBox';
import CheckBoxIcon from '../Icon/CheckBox';
import IndeterminateStatesCheckBoxIcon from '../Icon/IndeterminateStatesCheckBox';

const StyledTreeItemRoot = styled(TreeItem)(({ theme }) => ({
    color: theme.palette.text.secondary,
    [`& .${treeItemClasses.content}`]: {
        color: theme.palette.text.secondary,
        marginBottom: '8px',
        fontWeight: theme.typography.fontWeightMedium,
        '&:hover': {
            backgroundColor: `transparent`,
        },
        '&.Mui-focused, &.Mui-selected, &.Mui-selected.Mui-focused': {
            backgroundColor: `transparent`,
        },
        [`& .${treeItemClasses.label}`]: {
            fontWeight: 'inherit',
            color: 'inherit',
        },
    },
    [`& .${treeItemClasses.group}`]: {
        marginLeft: 7,
        [`& .${treeItemClasses.content}`]: {
            paddingLeft: theme.spacing(2),
        },
    },
}));

function StyledTreeItem(props) {
    const {
        title,
        id,
        parentId,
        isCheck,
        isIndeterminate,
        onClickCheckBox,
        isCheckSiblingMode,
        isDisabled,
        ...other
    } = props;

    let result = [];
    if (isCheck) {
        result.push(<CheckBoxIcon size={20}  key={id} />);
    } else if (isIndeterminate) {
        result.push(<IndeterminateStatesCheckBoxIcon size={18}  key={id} />);
    } else {
        result.push(
            <EmptyCheckBoxIcon
                size={16}
                color={isCheckSiblingMode && isDisabled ? '#B2B2B2' : '#3E7BFA'}
                key={id}
            />,
        );
    }

    return (
        <StyledTreeItemRoot
            label={
                <div className="TreeCheckBoxItemContainer">
                    <button
                        className="CheckBox"
                        onClick={
                            isCheckSiblingMode && isDisabled
                                ? null
                                : e => onClickCheckBox(e, id, parentId)
                        }
                    >
                        {result}
                    </button>
                    <label
                        className={
                            isCheckSiblingMode && isDisabled ? 'InputText Disabled' : 'InputText'
                        }
                    >
                        {title}
                    </label>
                </div>
            }
            {...other}
        ></StyledTreeItemRoot>
    );
}

StyledTreeItem.propTypes = {
    bgColor: PropTypes.string,
    color: PropTypes.string,
    labelInfo: PropTypes.string,
};

export default function GmailTreeView(props) {
    const { data, isCheckSiblingMode, onChange, checkedGroup } = props;
    const [values, setChecked] = React.useState({});

    // 기존에 체크해야하는 항목이 있다면 
    React.useEffect(() => {
        if (checkedGroup === undefined ) return;

        let result = {};

        if(checkedGroup?.length === 0){
            result = {
                ['NULL'] : {isCheck: false}
            }
            setChecked({...values, ...result})
            return
        }
        let searchList = getTreeList(data, 0);
        for (let id of checkedGroup) {
            let checkCount 
            result = {
                ...result,
                [id] : { ...result[id], isCheck: true }
            }
            const parentList = getParentList(searchList, id);
            // 자식들이 체크되긴 했지만 모두 체크되어있지 않으면 부모는 isIndeterminate 아이콘을 출력해야하므로 checkCount 계산
            // console.log('parent list :',parentList)
            if (parentList) {
               
                for (let i of parentList) {
                    const child = i?.children.find(child => {
                        return(child.key === id)              
                    })

   
                    checkCount = (result[i.key] &&(result[i.key].checkCount )) ? result[i.key].checkCount : 0;
                    // if(checkCount || checkCount === 0){
                    //     console.log(result[i.key].checkCount)
                    // }

                    if(child && checkCount === 0 && result[child.key]?.isCheck){
                        checkCount = 1
                    }


                    if(result[i.key] && (result[i.key].checkCount || result[i.key].checkCount === 0) ){
                        // if(i.key === "NULL"){
                         
                            if(child && result[child.key]?.isCheck){
                                checkCount = result[i.key].checkCount + 1
                            }
                            // result[i.key].children.find(child => {
                            //     if(child.key === id){
                            //         checkCount = result[i.key].checkCount + 1
                            //         return true
                            //     } 
                            // })
                        // } else checkCount = result[i.key].checkCount + 1
                        
                    } 

                    checkCount = checkCount > i.children.length ? i.children.length : checkCount;

                    // let checkCount = (result[i.key] && result[i.key].checkCount) ? result[i.key].checkCount + 1 : 1;
                    
                    let isIndeterminate = false;
                    let isParentCheck = false;
                    if ( checkCount !== i.children.length) {
                        if(i.key=== 'c9c90dc2-3743-4887-8508-2cc047f7f7ac'){
                            console.log('Indeterminate check count :', checkCount)
                        }
                        isIndeterminate = true;
                    }
                    if ( checkCount == i.children.length) {
                        if(i.key=== 'c9c90dc2-3743-4887-8508-2cc047f7f7ac'){
                            console.log('ALL check count :', checkCount)
                        }
                        isParentCheck = true;
                    }
                    result = {
                        ...result,
                        [i.key] : {
                            ...i,
                            checkCount : checkCount,
                            isIndeterminate : isIndeterminate,
                            isCheck: isParentCheck
                        }
                    }
                }
            }
        }
        console.log(result,'===')
        setChecked({...values, ...result})
    }, [data, checkedGroup]);

    const handleClickCheckBox = (e, id) => {
        if (e) e.stopPropagation();
        let result = values;
        let isCheck = true;
        console.log({id})
        if (values[id] && values[id].isCheck) {
            isCheck = false;
        }

        let searchList = getTreeList(data, 0);
        const parentList = getParentList(searchList, id);
        const childList = getChildList(searchList, id);
        if (parentList) {
            for (let i of parentList) {
                let checkCount =
                    values[i.key] && values[i.key].checkCount ? values[i.key].checkCount : 0;

                if (!isCheck && checkCount === 0) {
                    delete result[i.key];
                    continue;
                }

                let isIndeterminate = false;
                let isParentCheck = false;
                if (values[id] && values[id].isCheck) {
                    isCheck = false;
                    checkCount = checkCount - 1;
                } else {
                    checkCount = checkCount + 1;
                }

                if (checkCount !== 0 && checkCount !== i.children.length) {
                    isIndeterminate = true;
                }

                if (checkCount !== 0 && checkCount === i.children.length) {
                    isParentCheck = true;
                }

                result = {
                    ...result,
                    [i.key]: {
                        ...i,
                        checkCount: checkCount,
                        isIndeterminate,
                        isCheck: isParentCheck,
                    },
                };
            }
        }

        if (childList) {
            for (let i of childList) {
                if (!isCheck) {
                    delete result[i.key];
                    continue;
                }

                result = {
                    ...result,
                    [i.key]: {
                        isCheck: isCheck,
                    },
                };
            }
        }

        if (isCheck) {
            result = {
                ...result,
                [id]: { isCheck: isCheck },
            };
        } else {
            delete result[id];
        }

        let item = [];
        for (let key of Object.keys(result)) {
            if (result[key].isCheck == false) continue;
            item.push(key);
        }
        onChange(item);

        setChecked(prev => {
            return {
                ...result,
            };
        });
    };

    const getTreeList = (list, i) => {
        let result = [];
        for (let item of list) {
            result.push({ ...item, nodeNum: i });
            if (item.children && item.children.length > 0) {
                let childList = getTreeList(item.children, i + 1);
                for (let listItem of childList) {
                    result.push({ ...listItem });
                }
            }
        }
        return result;
    };

    const getParentList = (list, findId) => {
        let result = [];
        for (let item of list) {
            let childItem = item.children.find(element => element.key === findId);
            if (childItem) {
                result.push(item);
                if (item.nodeNum === 0) return result;
                let data = getParentList(list, item.key);
                result = [...result, ...data];
                return result;
            }
        }
    };

    const getChildList = (list, findId) => {
        let result = [];
        let childItem = list.find(element => element.key === findId);
        if (childItem) {
            for (let item of childItem.children) {
                result.push(item);
                if (childItem.children && childItem.children.length > 0) {
                    let data = getChildList(list, item.key);
                    if (data) result = [...result, ...data];
                }
            }
        }
        return result;
    };

    const renderTreeNodes = (data, parentId) =>
        data.map(item => {
            let isCheck = values[item.key] ? values[item.key].isCheck : false;
            let isIndeterminate = values[item.key] ? values[item.key].isIndeterminate : false;
            let isParentCheck = values[parentId] ? true : false;

            if (item.children) {
                return (
                    <StyledTreeItem
                        nodeId={item.key}
                        {...item}
                        onClickCheckBox={handleClickCheckBox}
                        id={item.key}
                        parentId={parentId}
                        isCheck={isCheck}
                        isIndeterminate={isIndeterminate}
                        isCheckSiblingMode={isCheckSiblingMode}
                        isDisabled={
                            Object.keys(values).length > 0 && !isParentCheck && !values[item.key]
                                ? true
                                : false
                        }
                    >
                        {renderTreeNodes(item.children, item.key)}
                    </StyledTreeItem>
                );
            }
            return (
                <StyledTreeItem
                    nodeId={item.key}
                    {...item}
                    id={item.key}
                    parentId={parentId}
                    isCheckSiblingMode={isCheckSiblingMode}
                    onClickCheckBox={handleClickCheckBox}
                />
            );
        });

    return (
        <TreeView
            aria-label="gmail"
            defaultCollapseIcon={<ChevronDownSmallIcon size={16} />}
            defaultExpandIcon={<ChevronRightSmallIcon size={16} />}
            defaultEndIcon={<div style={{ width: 16 }} />}
            sx={{ height: '100%', width: '100%', flexGrow: 1, overflowY: 'auto' }}
            
        >
            {data && renderTreeNodes(data)}
        </TreeView>
    );
}
